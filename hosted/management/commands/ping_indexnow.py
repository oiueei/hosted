"""Tell Bing, Yandex, Seznam and the other IndexNow engines which pages there are.

Run by hand after a deploy that changes pages (not in the release phase, which runs
before the new version is online):

    heroku run --app <app> "python manage.py ping_indexnow"

It sends the addresses the sitemap lists, all public, and nothing about anybody.
``--dry-run`` prints them and sends nothing.
"""

from urllib.parse import urlsplit

import requests
from django.core.management.base import BaseCommand, CommandError

from core.services.link_preview import deployment_pages
from core.views.seo import sitemap_paths
from hosted.pages import site_root
from hosted.seo import indexnow_key

ENDPOINT = "https://api.indexnow.org/indexnow"
ACCEPTED = (200, 202)


class Command(BaseCommand):
    help = "Send the sitemap's addresses to IndexNow."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run", action="store_true", help="Print the addresses and send nothing."
        )

    def handle(self, *args, **options):
        key = indexnow_key()
        if not key:
            raise CommandError("INDEXNOW_KEY is not set to 32 hexadecimal characters.")
        root = site_root()
        urls = [f"{root}{path}" for path in sitemap_paths(deployment_pages())]
        if options["dry_run"]:
            for url in urls:
                self.stdout.write(url)
            self.stdout.write(f"Dry run: {len(urls)} addresses, nothing sent.")
            return
        payload = {
            "host": urlsplit(root).netloc,
            "key": key,
            "keyLocation": f"{root}/{key}.txt",
            "urlList": urls,
        }
        try:
            response = requests.post(ENDPOINT, json=payload, timeout=10)
        except requests.RequestException as error:
            raise CommandError(f"IndexNow was not reached: {error}") from error
        if response.status_code not in ACCEPTED:
            raise CommandError(f"IndexNow answered {response.status_code} and took nothing.")
        self.stdout.write(f"IndexNow answered {response.status_code}: {len(urls)} addresses sent.")
