/**
 * The help page's questions and answers, in English.
 *
 * Same `id`s and the same order as `es.js`, which is where the shape and the
 * rules are documented. The `id`s stay in Spanish like every other code in this
 * repo, and they are **public URLs**: `/faq#precio` reaches this answer in all
 * three languages, and a translation that renamed one would break links already
 * circulating. `faq.test.jsx` pins the parity, so a question cannot be added to
 * one language and quietly forgotten in another.
 */

export default [
  {
    id: 'que-es',
    q: 'What is OIUEEI?',
    a: "An app for sharing things among people who know each other: a family, a school, a community centre, a group of neighbours. Whoever runs the group creates a collection, lists what there is and decides who gets invited; everyone else browses, asks and books. It is not an open marketplace and it is not a social network: who comes in is always one person's decision.",
  },
  {
    id: 'biblioteca-de-cosas',
    q: 'What is a library of things?',
    a: "A collection of things a group lends to its members: drills, tents, board games, baby gear. On OIUEEI whoever runs it lists what there is, decides how long things go out for and whether there's a deposit, and every loan is logged until it comes back.",
  },
  {
    id: 'prestar-vecinos',
    q: 'How do I lend things to my friends or neighbours?',
    a: "Start a library, add what you'd like to lend and invite your friends or neighbours with a link or by email. They ask for dates, you say yes or no, and OIUEEI reminds you both the day before pick-up and return.",
  },
  {
    id: 'segunda-mano',
    q: 'Can I give a second life to things I no longer use?',
    a: "Yes: open a stall and offer what you no longer use to your friends, family or neighbours, for free or for a price. Only the people you invite can see it, so you know who it's going to, and it's handed over in person, no posting.",
  },
  {
    id: 'diferencia',
    q: 'How is it different from a second-hand app?',
    a: "It isn't an open marketplace: every group is made of people who know each other, and a real person decides who gets in. No ads, no fees, no strangers: you look at what your own people have first.",
  },
  {
    id: 'amigos-primero',
    q: 'Why share with my own people before buying?',
    a: "Because someone close to you very often has what you need and isn't using it: a drill, a tent, a car seat. Asking them is quicker, cheaper and makes things last longer.",
  },
  {
    id: 'cooperativas',
    q: 'Is it any good for a co-op or an association?',
    a: 'Yes. Co-ops, associations and other social-economy organisations use it to share resources with their members and the neighbourhood: a market or a library of things, rooms and machines to book, a van or a drone shared among members. Each group decides who gets in: just the members, or the community around them too.',
  },
  {
    id: 'compartir-coche',
    q: 'Can several people share a car or a van?',
    a: "Yes, with shared things: the group books by the day or by the hour, under each thing's own rules. If the slot's free, it's yours straight away; if it overlaps someone else's booking, you can ask them to hand it over, and it's their call.",
  },
  {
    id: 'encargos',
    q: 'Can I take orders, like a bakery?',
    a: 'Yes: in a studio, each thing is ordered for a day and a quantity, with whatever notice you set. You accept or turn down each order, and payment is sorted out outside OIUEEI.',
  },
  {
    id: 'trueque',
    q: 'How does a swap work?',
    a: 'Everyone puts their things into the swap. You ask for one, its owner picks one to three of yours, and you take turns making offers until one of you says yes. Then each thing belongs to the other person.',
  },
  {
    id: 'distinto',
    q: 'What makes OIUEEI different?',
    a: "Six ways to share in one place: give away or sell, lend or rent out, book rooms and machines, take orders, share things as a group and swap. It's built for groups that know each other, not for an open market. Bookings can be handed over between people, swaps go back and forth in turns, and several organisations can lend from one shelf. Every item can be written in three languages at once. And there are no passwords, no ads and no tracking.",
  },
  {
    id: 'precio',
    q: 'What does it cost?',
    a: `Nothing while OIUEEI is in testing. Later it will become paid: we will announce it here and in the conditions in advance, and anyone with an account at that point will get a year free from then on.`,
    link: { to: '/legal', label: 'Read the conditions' },
  },
  {
    id: 'probar',
    q: 'Do I have to register to try it?',
    a: "There is no sign-up form: you type your email at the front door and a link to get in arrives. The account it creates is **real and permanent** — whatever you do inside is yours and nobody touches it — while the example collections you land in are a shared window display that gets reset every so often. In them you meet everyone who has come in to look, so they see your public name and your profile: if you'd rather not, leave those fields empty until you have your own group. From the first minute you can create any collection: to give, sell, lend, rent or run a space people book, on your own or with your group.",
    link: { to: '/popin', label: 'Come in and look around' },
  },
  {
    id: 'sin-contrasena',
    q: 'Why is there no password?',
    a: 'Because one more password is one more password to lose, to reuse, or to have leaked. Every time you sign in you ask for a link by email, and that link expires after **24 hours**. Use an address you can genuinely read: it is the only key to the account.',
  },
  {
    id: 'terminado',
    q: 'Is it finished?',
    a: 'No. OIUEEI is in **beta**: it works and groups use it, but we are still polishing it and you will find rough edges. The legal notice and the repository say the same, and the day that changes it will change everywhere at once.',
  },
  {
    id: 'idiomas',
    q: 'Is it available in Catalan?',
    a: 'Yes. The interface and the emails are in **Catalan, Spanish and English**, and each person picks their own regardless of what everyone else picked. On top of that, whoever runs a group can write the title, the description and the tags in several languages at once, and each member reads the one that is theirs.',
  },
  {
    id: 'invitar',
    q: 'How do I invite my group?',
    a: 'From the collection, in three ways you can mix:\n\n- By **email**, one person at a time.\n- With a **shareable link** you paste wherever you already talk, and can revoke whenever you like.\n- With a **QR code** of that same link, for when you are all in the same room.\n\nAnd if it suits you, members can suggest who to invite: the decision stays yours, one by one.',
  },
  {
    id: 'reservas',
    q: 'How do bookings work?',
    a: '**Loans and rentals** come with dates: you pick a stretch of the calendar and whoever runs the thing accepts or declines. **Gifts and sales** carry no dates; you ask, and that is that. An unanswered request expires on its own after 72 hours, and a group can set in advance the lengths, or the pickup and return days, that suit it.',
  },
  {
    id: 'contacto',
    q: 'How do the person asking for a thing and the person who runs it get in touch?',
    a: "By email, and one way only. When you ask for a thing, whoever runs it gets your name and your email — the one you sign in to OIUEEI with — along with the request, so they can write to you and arrange things; they also see it under “Requests to me”. If the group asks, when you book you can also leave a phone number (it's optional), and a library may ask you, to lend you something, for your full name, your address, a phone number and an identity document. They are stored encrypted, only whoever manages that booking or lends you the thing sees them, and they are deleted: the phone, the day after the booking; the loan details, when you return it or, at the latest, 90 days after the return date; the library answers for those. Their email isn't shown to you: you'll have it when they write. OIUEEI has no chat, and payment or hand-over is up to the two of you.",
  },
  {
    id: 'sin-devolver',
    q: 'What if somebody does not bring something back?',
    a: "The app reminds both sides the day before and keeps every thing's journey, so it is always clear whose hands it is in. If the date passes, whoever lends it can “Remind them to return it”, which also extends the loan by a few days if the thing is free; when it comes back, they mark it as returned. Past that there are no fines and no automatic blocks: that is for the group to sort out, not for the software. A **deposit** can be written down along with the condition for getting it back, but it is information and nothing more — OIUEEI takes no money, holds no money, and is not part of the deal.",
  },
  {
    id: 'quien-ve',
    q: 'Who can see my things?',
    a: 'It depends on the collection they are in. A **private** collection is seen only by whoever runs it and the people invited: anyone else meets a closed door. A **public** collection can be opened by anyone holding the link, with no account and no invitation. Whoever runs it chooses which is which, can change it whenever they like, and an archived collection goes back to being visible only to them.',
  },
  {
    id: 'dinamizar',
    q: 'If you run a group',
    a: "You can invite and remove members, write to the whole group, edit the collection and bring others in to run it with you. In a group the team runs (not a community), you also see and answer the requests for all of its things. That gives you other people's data: each member's email, who asks for what and when. And if your library asks for contact details when lending, also those of whoever takes each thing, while they have it; those are not in the collection copy, and you answer for them (term 9 of the terms). The collection copy (the JSON in the menu) carries everything else: keep it somewhere safe and don't forward it. Use those emails only for the group. If you stop running it, delete the copies you have.",
  },
  {
    id: 'mis-datos',
    q: 'Can I take my data with me, or delete my account?',
    a: 'Both, whenever you like and without explaining yourself. From your profile you download a file with everything of yours, and whoever runs a collection can also download that whole collection. Deleting the account is confirmed by email and is **immediate and irreversible**: your things and your photos go with it, so download whatever you want to keep first.',
    link: { to: '/me/data', label: 'Download my data' },
  },
  {
    id: 'privacidad',
    q: 'What do you do with my data?',
    a: 'Only what the app needs in order to work, and it is set out in full in the privacy notice: what is kept, for how long, who else processes it and how it is deleted. There are no ads, no third-party cookies and no profiles to sell to anybody. If something in there does not make sense when you read it, say so: the notice gets fixed, not the answer.',
    link: { to: '/legal', label: 'Read the privacy notice' },
  },
];
