// Full legal text for the www.oiueei.com deployment. The standalone repo ships
// the generic version; this file replaces it here. The operator's identity is
// injected from VITE_LEGAL_OPERATOR / _NIF / _ADDRESS at build time (Vite
// static replacement — see frontend/scripts/check-legal-env.mjs), so the NIF
// and postal address are never committed as source.

export default `
# Our commitment

OIUEEI runs without ads and without third-party analytics: nobody tracks you while you use it. Your data is not the product — it is never sold or shared with anyone. There are no tracking pixels in the emails and no links wrapped in trackers. This commitment is written into the project's design rules; it's the starting point, not the fine print.

# Legal notice

In compliance with Spanish Law 34/2002 (LSSI-CE), the owner of www.oiueei.com is:

**${import.meta.env.VITE_LEGAL_OPERATOR}** — Spanish tax ID (NIF) ${import.meta.env.VITE_LEGAL_NIF} — ${import.meta.env.VITE_LEGAL_ADDRESS} — contact: legal@oiueei.com.

OIUEEI is a personal project: there is no company behind it. I am its creator, maintainer and the person responsible.

# Privacy policy

**Data controller:** the owner named in the Legal notice.

**What I process, why, and on what basis:**

- **Email and name** — your account and the magic sign-in links (no passwords), plus the service's own notices. Basis: performance of the service (art. 6.1.b GDPR).
- **Optional profile** (bio, photo, language) — whatever you choose to show. Basis: performance of the service.
- **Optional demographics** (birth-year generation and postal code) — visible only to the people who run your communities, in aggregate; never public. Basis: your consent (art. 6.1.a); withdraw it by clearing the fields.
- **The content you publish** (collections, things and their photos, questions and answers, requests) — the service itself. Basis: performance of the service.
- **Technical records** (IP address in security logs and rate limits) — protecting the service from abuse. Basis: legitimate interest (art. 6.1.f).
- **First-party pseudonymised metrics** — aggregate counts to operate the service; they never leave our database and are never shared. Basis: legitimate interest.
- **Emails:** the essential ones (sign-in, invitations) are always sent; activity emails can be turned off; news emails are only sent if you turn them on (art. 6.1.a).

**What we count (numbers only):** each day, how many signed-in people used the app from a phone and how many from another device (a computer or a tablet), and how many times a collection or a thing was saved from each. We keep only those numbers — not who, and not your browser's details.

**Processors:** Heroku/Salesforce (hosting, servers in Ireland; US company), Hetzner Online GmbH (images and documents, Germany), Mailgun/Sinch (email delivery, European region), Sentry/Functional Software (error monitoring, data hosted in the European region, Germany — events are scrubbed of personal data before being sent) and Tally (the contact, feedback and access-request forms, Belgium — it only receives what you write in them, and submissions are deleted after 12 months; if you ask for access, your answers and the decision are also kept with your account). Transfers to the USA rely on the EU-US Data Privacy Framework and/or standard contractual clauses.

**Who sees what inside a group:** a request you make for a thing (a loan, a rental, a gift, a purchase, a reservation or an order) reaches whoever runs that thing — its owner and, in a group run by a team, the people who run it — with your name and your email, so they can answer you. If the group asks for it when you book, you can also leave a contact phone number: it is optional, it is stored encrypted, only those who manage that booking see it, and it is deleted the day after the booking. A studio can ask for it with every order too: there it is required, it is stored and seen the same way, and it is deleted the day after the order. The note you can leave with a reservation or an order (what it is for, how you want it) is seen by you and by whoever runs that thing, who also gets it in the request email and in the calendar they download. It is erased with the request when your account is deleted; the copies that person already has in their email or their calendar are outside OIUEEI. In a group that shares things (a car, a drone), its members see the name of whoever holds each booking of them and its stretch, and how much each person used them each month; never their email nor their note. Asking someone to give up their booking tells them your name, the stretch and your note. In a swap, a negotiation is seen only by its two sides, with their names; accepting one changes who owns each thing for good, each enters hidden for its new owner until they put it back, and the history of each thing keeps the swap. A library can also ask you for your full name, address, phone and an identity document in order to lend you something: only those who manage that loan see them, they are stored encrypted, and they are deleted when it is returned and, at the latest, 90 days after the return date. The library that asks you for these details answers for them, and OIUEEI keeps them on its behalf: to exercise your rights over them, write to the library or to legal@oiueei.com, and I will pass it on. If a library asks you to accept its terms in order to lend you something, it keeps when you accepted them and which they were. A question you ask on a thing is shown on it with your name to anyone signed in who can see the thing, unless whoever runs it hides it. Once a loan, a rental, a gift or a sale is accepted, the thing's history shows your name the same way (except for a gift or a sale marked as endless, which keeps no history). Whoever runs a group can also download its calendar, with the name on each reservation, loan or rental, and, if one of them connects their own Google Calendar to the group, that same calendar data goes to their Google account and Google keeps it under their account's terms. Your email reaches the other side only when you write to them: a message you send to a group's members, or a reminder to return something, lets whoever receives it reply to you, so they see your address. Your profile (public name, bio, about and photo) is seen by the people who share a group with you, never your email, your language or your demographic details. Whoever runs a group can have a page in it with the name of their organisation, a logo, an introduction and a contact (and, in a network, the address and hours of their pickup point): it is seen together with the group, also without an account if the group is public. A public group only shows in search engines such as Google if the people who run it turn that on. If someone invites you by email, the group keeps for a year a fingerprint of your address (not the address) so as not to invite you again; it is deleted after that year. If a member proposes inviting you, the people who run the group see your address and their note; the proposal is deleted after 60 days if nobody answers it and a year after it is answered.

**What there isn't:** advertising, third-party analytics, sale or sharing of data, automated decisions or profiling. **Cookies and local storage:** technical only. The cookies are session and security; your browser also keeps your user code and your language preference, and, only while the tab is open, the time of the last automatic reload after an update (it stops a page that will not load from reloading forever). None of it needs consent, which is why there is no banner.

**For how long:** as long as you use OIUEEI, and with a period for each kind of data — nothing is kept forever. If nobody signs in to your account for **24 months** I email you, and if you do not come back within the next **30 days** it is deleted (coming back once resets the clock); the exception is an account that owns a group other people are using, which is flagged for a person to decide rather than deleted on its own. An account created by an invitation nobody ever accepted deletes itself after **60 days**. In-app notifications and reports are kept **12 months**, the daily-activity log **26**, and the first-party analytics log stops being tied to a person at **14 months** — the "who" is erased, the fact stays in aggregate. Technical logs (with the IP address) last about a week, and the errors Sentry collects, with no personal data by then, 30 days. You can **delete your account yourself** (Edit profile → Delete account, with email confirmation): it is immediate and irreversible — your account, your collections, your things and their photos, and your requests are erased. Questions you asked on other people's things and the transfer history stay without your name ("Former member"). Backups are taken daily and rotate on their own: anything older than a week is gone, and the same goes for deleted images, which can be recovered for 7 days.

**Your rights:** access, rectification, erasure and portability you exercise directly from your profile: you can download all your data in one file whenever you like and, if you run a group, the whole group as well — that second file carries other people's data, so keep it safe. For objection or restriction write to legal@oiueei.com. You may also lodge a complaint with the Spanish Data Protection Agency (www.aepd.es).

**If you arrived through an invitation:** your email address was given to us by whoever invited you, and it is used only to send you that invitation. If you do not accept it and nobody invites you again, that pending account deletes itself after 60 days. We keep a fingerprint of your address for **12 months**, from which your email cannot be read, so that, if you do not accept the invitation, neither the person who invited you nor the founder of that group can invite you by email again, and to count how many of each account's invitations are accepted, which helps spot abuse.

**Minors:** if you are under 14, you need your guardians' permission to use OIUEEI.

**Looking for a quick answer?** The [frequently asked questions](/faq) say the same in plain language. This page is the full version, and the one that counts.

# Terms and conditions

1. **What it is.** OIUEEI is a platform for sharing things between people who know each other. It is in **beta**: it works and groups use it, but we are still polishing it and you will find rough edges.
2. **Your account.** You sign in with magic links by email; use an address you can read. You can delete your account at any time, from your profile.
3. **Price.** While OIUEEI is in testing (alpha and beta), creating collections is **free**. Later it will become paid; we will announce it here and in these terms in advance, and anyone with an account at that point will get a year free from then on.
4. **Continuity.** The tools to export your data already exist: from your profile, whenever you like, yours in one file and — if you run a group — the whole group (its things, its members, the history). If OIUEEI were ever to close, I will give at least **90 days' notice**, ample time to move it to another platform or self-host the application from GitHub (the licence allows it).
5. **Your content.** It is yours and you are responsible for it. Don't publish anything illegal, harmful or that isn't yours to publish. There is a report button, and I may remove content that breaks these rules.
6. **Between people.** Exchanges (gifts, sales, swaps, loans, rentals, bookings, orders and shared things) are agreements between the people taking part: OIUEEI is not a party to them, processes no payments and does not guarantee transactions. Anyone who sells or takes orders as a business is responsible for their tax, consumer and, if it is food, food-safety obligations. A **deposit** written on a listing is information the two people agree between themselves: OIUEEI does not charge it, hold it, move it, or guarantee that it comes back.
7. **Warranties.** The service is provided "as is", without warranties, to the extent the law allows. Nothing here limits the rights the law grants you as a consumer.
8. **Changes.** If these terms change, I will give reasonable notice.
9. **If your library asks for details in order to lend.** If you turn on, in your library, the option to ask for full contact details, you decide to ask for them and what for: you are the **controller** of that data and OIUEEI is your **processor** (art. 28 GDPR). Turning the option on is accepting this arrangement: **What and for how long:** the full name, address, phone number and identity document of whoever borrows, for as long as each loan lasts. They are deleted when the thing is returned and, at the latest, 90 days after the return date. **Only for that:** OIUEEI uses them only to show them to you in the app. It does not send them by email, and they are not in the statistics or in the group's copy. **Security:** they are stored encrypted, only whoever lends that thing sees them, and whoever maintains OIUEEI keeps them confidential. **Sub-processor:** Heroku/Salesforce, where the database and its backups are. I will say so here before changing it, and you can object by turning the option off. **Help:** I will help you answer the rights of the people who gave you their details and will tell you without delay of any breach that affects them. **When it ends:** if you turn the option off or delete the library, the details already held are deleted with each return, as above. I will give you the information you need to check that this is being met.
10. **Law and venue.** Spanish law; for any dispute, the courts of Barcelona, unless as a consumer you are entitled to the courts of your own domicile.

# The code

OIUEEI is open source software under the **EUPL-1.2**, a strong copyleft licence: you can read it, modify it and self-host it in production, including as a service. What the licence asks in return is reciprocity — run a modified OIUEEI as a network service and its source is owed to your users under the same licence; an unmodified deployment owes nothing beyond keeping the notices. The project lives on GitHub (github.com/oiueei/standalone). OIUEEI is in beta: it works and groups use it, but we are still polishing it and you will find rough edges.

---

*Last updated: 14 December 2026.*
`;
