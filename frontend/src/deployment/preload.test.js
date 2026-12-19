import process from 'node:process';
import { describe, test, expect, vi, afterEach } from 'vitest';

import { preloadFor, loadLanding, loadKindLanding, deploymentRoutes, visitorHome } from './index';

/**
 * The front pages' chunk is asked for as soon as the main script is evaluated, not when
 * React reaches the route. What is pinned: which addresses count, that a session keeps
 * `/` out of it, and that the early request and the `lazy` share one loader.
 */

// React keeps the function a `lazy` was made from in its payload.
const loaderOfLazy = (component) => component._payload._result;
const componentAt = (path) => deploymentRoutes.find((r) => r.path === path).Component;

describe('preloadFor', () => {
  test('/ without a session is the front page', () => {
    expect(preloadFor('/', false)).toBe(loadLanding);
  });

  test("/ with a session is the app's Home: nothing is asked for", () => {
    expect(preloadFor('/', true)).toBeNull();
  });

  test.each(['/es', '/ca', '/about'])('%s is the front page, with or without a session', (p) => {
    expect(preloadFor(p, false)).toBe(loadLanding);
    expect(preloadFor(p, true)).toBe(loadLanding);
  });

  test("the page of a kind of group gets its own loader, not the front page's", () => {
    expect(preloadFor('/give-away-or-sell', false)).toBe(loadKindLanding);
    expect(preloadFor('/es/para-entidades', true)).toBe(loadKindLanding);
  });

  test.each(['/login', '/demos', '/faq', '/popin', '/xyz123', '/es/demos'])(
    '%s is not a front page',
    (p) => {
      expect(preloadFor(p, false)).toBeNull();
    }
  );

  test('a trailing slash makes no difference, as on the server', () => {
    expect(preloadFor('/es/', false)).toBe(loadLanding);
    expect(preloadFor('/library-of-things/', false)).toBe(loadKindLanding);
  });

  test('every address of the two templates is covered, whatever the list grows to', () => {
    const rows = deploymentRoutes.filter(
      (r) =>
        r.Component === componentAt('/about') || r.Component === componentAt('/for-organisations')
    );
    expect(rows.length).toBeGreaterThan(10);
    for (const { path, Component } of rows) {
      expect(loaderOfLazy(Component)).toBe(preloadFor(path, true));
    }
  });
});

describe('one loader, one chunk', () => {
  test('the lazy of each front page is made from the loader the early request runs', () => {
    expect(loaderOfLazy(componentAt('/about'))).toBe(loadLanding);
    expect(loaderOfLazy(componentAt('/for-organisations'))).toBe(loadKindLanding);
    expect(loaderOfLazy(visitorHome)).toBe(loadLanding);
  });
});

describe('at the end of the module', () => {
  afterEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  async function evaluateAt(path, session) {
    vi.resetModules();
    window.history.pushState({}, '', path);
    if (session) localStorage.setItem('userCode', 'ABC123');
    const pages = { landing: vi.fn(), kind: vi.fn() };
    vi.doMock('./pages/LandingPage', () => {
      pages.landing();
      return { default: () => null };
    });
    vi.doMock('./pages/KindLandingPage', () => {
      pages.kind();
      return { default: () => null };
    });
    await import('./index');
    await new Promise((r) => setTimeout(r, 0));
    return pages;
  }

  test("the front page's chunk is requested on evaluation", async () => {
    const pages = await evaluateAt('/es', false);
    expect(pages.landing).toHaveBeenCalledTimes(1);
    expect(pages.kind).not.toHaveBeenCalled();
  });

  test("a visitor's / asks for the front page, a member's asks for nothing", async () => {
    expect((await evaluateAt('/', false)).landing).toHaveBeenCalledTimes(1);
    expect((await evaluateAt('/', true)).landing).not.toHaveBeenCalled();
  });

  test('a page that is not a front page asks for neither', async () => {
    const pages = await evaluateAt('/login', false);
    expect(pages.landing).not.toHaveBeenCalled();
    expect(pages.kind).not.toHaveBeenCalled();
  });

  test('storage that throws does not stop the module from loading', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage disabled');
    });
    const pages = await evaluateAt('/about', false);
    expect(pages.landing).toHaveBeenCalledTimes(1);
  });

  test('a failed early request is swallowed', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    vi.resetModules();
    window.history.pushState({}, '', '/es');
    vi.doMock('./pages/LandingPage', () => {
      throw new Error('network');
    });
    await import('./index');
    await new Promise((r) => setTimeout(r, 10));
    process.off('unhandledRejection', unhandled);
    expect(unhandled).not.toHaveBeenCalled();
  });
});
