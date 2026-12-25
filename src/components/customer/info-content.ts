import { Ban, Camera, Database, Eye, FileText, Flag, Handshake, HeartHandshake, KeyRound, LifeBuoy, Lock, Mail, MapPin, Megaphone, MessageSquare, PencilLine, Phone, Search, ShieldCheck, ShoppingBag, UserCheck, Users, Wallet, Wrench, type LucideIcon } from "lucide-react";

export type Point = { t: string; d: string };
export type InfoSection = { id: string; icon: LucideIcon; title: string; nav: string; photo: string; body: string; points: Point[] };
export type InfoDoc = {
  title: string; subtitle: string; photo: string;
  facts: [string, string][];
  split: { title: string; yes: [string, string[]]; no: [string, string[]] };
  sections: InfoSection[];
  cta: { title: string; text: string; href: string; label: string };
};

/** Photos live in /public/info, so they load from the same server as the page. */
export const PHOTO = {
  town: "about",
  pros: "pros",
  market: "posting",
  phoneHand: "phone",
  hands: "handshake",
  padlock: "privacy",
  handshake: "handshake",
  cafe: "planner",
  friends: "handshake",
  counter: "phone",
  signing: "signing",
  card: "typing",
  forms: "writing",
  mail: "planner",
  typing: "typing",
  servers: "handshake",
  phoneApps: "phone",
  justice: "signing",
  login: "privacy",
  posting: "posting",
  writing: "writing",
  planner: "planner",
  speech: "typing",
  telephone: "phone",
};
export const photoUrl = (name: string) => `/info/${name}.jpg`;

/** Credits for the photographs that need one (Wikimedia Commons, open licences). */
export const PHOTO_CREDITS: Record<string, { title: string; creator: string; license: string; href: string }> = {
  "about": {
    "title": "Street photography in Pondicherry 02",
    "creator": "Pinakpani",
    "license": "CC BY-SA 4.0",
    "href": "https://commons.wikimedia.org/wiki/File:Street_photography_in_Pondicherry_02.jpg"
  },
  "privacy": {
    "title": "Solex 99 30 padlock with keys (DSCF2659)",
    "creator": "Trougnouf",
    "license": "by",
    "href": "https://commons.wikimedia.org/w/index.php?curid=65582711"
  },
};

const p = (t: string, d: string): Point => ({ t, d });

export const INFO: Record<"about" | "safety" | "privacy" | "terms", InfoDoc> = {
  about: {
    title: "About Town Port",
    subtitle: "Your town's notice board for buying, selling, renting and finding skilled help. The person selling a scooter, the family looking for a flat and the plumber two streets away all meet here.",
    photo: PHOTO.town,
    facts: [["Free", "to post an ad"], ["No", "commission on deals"], ["5", "photos on each ad"], ["12", "local pro trades"]],
    split: {
      title: "How Town Port is different",
      yes: ["What you get", ["Free listings for everyone in town", "Direct contact between buyer and seller", "Ads arranged by category and town", "A directory of nearby skilled workers", "Saved ads and messages in your account"]],
      no: ["What we leave out", ["No commission taken from your sale", "No middleman between you and a pro", "No public display of your email address", "No paid ranking needed to be seen"]],
    },
    sections: [
      { id: "market", icon: ShoppingBag, nav: "Marketplace", title: "A marketplace that stays close to home", photo: PHOTO.market, body: "Most things people need are already somewhere nearby. Town Port makes them easy to find, so a used cot, a second-hand bike or a spare room does not have to travel across the country to reach someone. Choose a category, pick your town and see what your neighbours are offering.", points: [p("Buy and sell", "Furniture, electronics, clothes, appliances and everyday things."), p("Vehicles and property", "Cars, bikes, scooters, houses, plots and shops."), p("Rent", "Rooms, flats and commercial space close to where you work."), p("Jobs and community", "Part-time work, classes, events, groups and pets.")] },
      { id: "pros", icon: Wrench, nav: "Local Pros", title: "Skilled people, one call away", photo: PHOTO.pros, body: "A leaking tap or a tripping fuse cannot wait. Local Pros lists plumbers, electricians, carpenters, painters, masons, mechanics, drivers, cooks, cleaners and more from your own town. You call or WhatsApp them directly and agree the work and price between yourselves.", points: [p("Free to join", "A skilled worker can list a trade, town and phone number at no cost."), p("Easy to search", "Filter by trade and town to see who is nearby."), p("No commission", "What you pay goes to the person who does the work."), p("Built for phones", "One tap to call or open a WhatsApp chat.")] },
      { id: "how", icon: Megaphone, nav: "How it works", title: "From photo to phone call", photo: PHOTO.phoneHand, body: "Posting takes a few minutes. Clear photos and an honest description do most of the selling for you.", points: [p("Create your account", "Register with your email and verify it."), p("Write your ad", "Pick the category, add photos, price and town."), p("Quick check", "New ads are reviewed before they appear."), p("Hear from buyers", "Reply to messages, or take calls if you show your number.")] },
      { id: "values", icon: HeartHandshake, nav: "Our values", title: "What we care about", photo: PHOTO.hands, body: "A town marketplace only works when people trust it. These are the habits we build the site around.", points: [p("Fair access", "A small seller gets the same space as a shop."), p("Privacy", "Messages are relayed so your email stays yours."), p("Safety", "Any ad can be reported, and we review reports."), p("Simplicity", "Plain words and pages that work on any phone.")] },
    ],
    cta: { title: "Have something to sell, rent or offer?", text: "Your next buyer may live a few streets away.", href: "/post", label: "Post a free ad" },
  },
  safety: {
    title: "Safety Tips",
    subtitle: "Most people here are your neighbours. A few simple habits protect you from the few who are not.",
    photo: PHOTO.friends,
    facts: [["Meet", "in a public place"], ["See", "before you pay"], ["Never", "share an OTP or PIN"], ["1930", "cyber crime helpline, India"]],
    split: {
      title: "The short version",
      yes: ["Do", ["Meet in daylight where others are around", "Test the item and check its papers", "Pay when you have it in your hands", "Keep your chats and receipts", "Report anything that feels wrong"]],
      no: ["Don't", ["Send an advance to hold an item", "Share an OTP, PIN or card number", "Scan a QR code to receive money", "Open links that ask you to log in", "Let anyone rush your decision"]],
    },
    sections: [
      { id: "meet", icon: Users, nav: "Meeting", title: "Meeting a buyer or seller", photo: PHOTO.cafe, body: "Arrange the meeting yourself and keep it simple. A person with nothing to hide will not mind a busy, well-lit place.", points: [p("Choose a public spot", "A market, bus stand or bank entrance works well."), p("Take someone along", "Especially for phones, vehicles or cash deals."), p("Share your plan", "Tell a friend where you are going and when."), p("Walk away freely", "If something feels off, you owe no explanation.")] },
      { id: "pay", icon: Wallet, nav: "Paying", title: "Paying and getting paid", photo: PHOTO.counter, body: "Money is where most tricks happen. Receiving money never needs your PIN or an OTP, and scanning a code only ever sends money out.", points: [p("Inspect first", "Switch it on, try it and check for damage."), p("No advances", "Do not pay to reserve something you have not seen."), p("Check your own app", "A screenshot of a payment is not proof. Look at your balance."), p("Avoid odd methods", "Refuse gift cards, wire transfers and cryptocurrency.")] },
      { id: "papers", icon: FileText, nav: "Papers", title: "Vehicles and property", photo: PHOTO.signing, body: "Big purchases deserve slow, careful checks. Never let a good price hurry you past the paperwork.", points: [p("Match the owner", "The name on the papers should match the seller's ID."), p("Check vehicle records", "Verify registration, insurance and any pending loan."), p("Visit the property", "See it in person before any deposit."), p("Get advice", "Have a knowledgeable person read documents for large sums.")] },
      { id: "hire", icon: Wrench, nav: "Hiring pros", title: "Hiring a Local Pro", photo: PHOTO.pros, body: "A short conversation before work starts avoids most arguments afterwards.", points: [p("Agree the price", "Settle labour and material costs up front."), p("Ask about past work", "For bigger jobs, ask to see examples."), p("Pay in stages", "Keep the balance until the job is done."), p("Stay present", "Be at home, or have someone there, while they work.")] },
      { id: "report", icon: Flag, nav: "If it goes wrong", title: "If something goes wrong", photo: PHOTO.card, body: "Act quickly. The sooner a bank or the police hear about it, the better the chance of stopping the money.", points: [p("Report the ad", "Use Report on the listing so we can review it."), p("Call your bank", "Ask them to block or dispute the payment."), p("File a complaint", "In India, call 1930 or visit your police station."), p("Keep evidence", "Save messages, numbers and payment references.")] },
    ],
    cta: { title: "Seen something suspicious?", text: "Send us the ad link and what happened.", href: "/contact", label: "Tell us" },
  },
  privacy: {
    title: "Privacy",
    subtitle: "What Town Port stores, why we store it, and what other people can see. Written in plain words.",
    photo: PHOTO.padlock,
    facts: [["Email", "never shown publicly"], ["Phone", "shown only when you allow it"], ["You", "can edit or remove your ads"], ["Ask", "us to correct or delete data"]],
    split: {
      title: "Who can see what",
      yes: ["Visible to visitors", ["Your ad title, description and price", "Photos you upload to an ad", "The town you choose", "Your phone number, if you switch it on", "Your trade and number, if you list as a Local Pro"]],
      no: ["Not shown on public pages", ["Your email address", "Your password", "Messages between you and others", "Your saved ads", "Security and admin records"]],
    },
    sections: [
      { id: "collect", icon: Database, nav: "What we store", title: "What we store", photo: PHOTO.forms, body: "We keep what the marketplace needs to work: your account, what you post and the records that help stop abuse.", points: [p("Account", "Name, email and a scrambled form of your password."), p("Listings", "Ad text, photos, price, town and any phone number."), p("Activity", "Messages, saved ads, reports and view counts."), p("Security", "Sign-in and admin logs to detect misuse.")] },
      { id: "use", icon: UserCheck, nav: "How we use it", title: "How we use it", photo: PHOTO.mail, body: "Information is used to run the service you asked for.", points: [p("Your account", "To sign you in and show your ads and messages."), p("Email", "Verification, password reset and buyer messages."), p("Review", "To check new ads and look into reports."), p("View counts", "To show which ads people look at.")] },
      { id: "cookies", icon: KeyRound, nav: "Cookies", title: "Cookies and your device", photo: PHOTO.typing, body: "We use a small amount of storage in your browser so the site behaves the way you expect.", points: [p("Staying signed in", "Cookies keep your session active."), p("Ad drafts", "An unfinished ad is saved on your own device."), p("Your control", "You can clear this from your browser at any time.")] },
      { id: "share", icon: Handshake, nav: "Sharing", title: "When information is shared", photo: PHOTO.servers, body: "A few outside services help us run Town Port. They receive what their job needs.", points: [p("Photo hosting", "An image service stores and delivers your pictures."), p("Email delivery", "An email service sends our messages to you."), p("Hosting", "The site and database run on cloud providers."), p("Legal duty", "We may share data when the law requires it.")] },
      { id: "rights", icon: Mail, nav: "Your choices", title: "Your choices", photo: PHOTO.phoneApps, body: "You can change a lot yourself, and we can help with the rest.", points: [p("Edit", "Change your ads from your account."), p("Remove", "Delete ads you no longer want shown."), p("Hide your number", "Leave the phone option off when you post."), p("Delete your account", "Use Account, then Settings, or write to us from the Contact page.")] },
    ],
    cta: { title: "A question about your data?", text: "Ask us what we hold and how to change it.", href: "/contact", label: "Contact us" },
  },
  terms: {
    title: "Terms of Use",
    subtitle: "The rules that keep Town Port fair. By using the site you agree to them.",
    photo: PHOTO.justice,
    facts: [["Honest", "listings only"], ["One", "ad for one item"], ["Legal", "goods and services"], ["Direct", "deals between users"]],
    split: {
      title: "What belongs here",
      yes: ["Welcome", ["Items you own and may sell", "Homes and rooms you may rent out", "Real jobs with clear details", "Skills and services you can deliver", "Community events and pet adoption"]],
      no: ["Not allowed", ["Stolen or counterfeit goods", "Weapons, drugs and other illegal items", "Adult or escort services", "Money schemes and misleading offers", "Harassment, hate or threats"]],
    },
    sections: [
      { id: "account", icon: Lock, nav: "Accounts", title: "Your account", photo: PHOTO.login, body: "Keep one honest account. You are responsible for what is done with it.", points: [p("True details", "Register with accurate information."), p("Verified email", "Confirm your address before posting."), p("Private password", "Do not share your login with others."), p("Tell us", "Write to us if you think someone else has used it.")] },
      { id: "ads", icon: PencilLine, nav: "Posting", title: "Posting ads", photo: PHOTO.posting, body: "A good ad says exactly what is offered, in the right place.", points: [p("Describe truthfully", "Mention faults, age and condition."), p("Your own photos", "Use pictures you have the right to use."), p("Right category", "Choose the category and town that fit."), p("No repeats", "Do not post the same ad again and again.")] },
      { id: "review", icon: ShieldCheck, nav: "Review", title: "Review and removal", photo: PHOTO.writing, body: "We look after the marketplace for everyone who uses it.", points: [p("Checks", "New ads may be reviewed before they appear."), p("Removal", "Ads that break these terms can be rejected or removed."), p("Blocking", "Serious or repeated misuse can close an account."), p("Expiry", "Ads stop showing when their listing period ends.")] },
      { id: "deals", icon: Handshake, nav: "Deals", title: "Deals between users", photo: PHOTO.handshake, body: "Town Port introduces people. We are not the seller, buyer, employer or service provider.", points: [p("Your agreement", "Price, delivery and terms are between you."), p("No guarantee", "We do not warrant items, work or payments."), p("Check first", "Inspect goods and documents before paying."), p("Disputes", "Try to resolve them directly, and report abuse to us.")] },
      { id: "changes", icon: Eye, nav: "Changes", title: "Changes to these terms", photo: PHOTO.planner, body: "Town Port will grow, and these terms may change with it. Using the site after a change means you accept the current version.", points: [p("Current version", "This page shows the terms in force."), p("Questions", "Ask us if anything here is unclear.")] },
    ],
    cta: { title: "Something unclear?", text: "Ask before you post. We are happy to explain.", href: "/contact", label: "Ask us" },
  },
};

const q = (question: string, answer: string) => ({ question, answer });

export const FAQ_GROUPS: { group: string; icon: LucideIcon; items: { question: string; answer: string }[] }[] = [
  { group: "Getting started", icon: UserCheck, items: [
    q("What is Town Port?", "A local marketplace where people post free ads and find skilled workers in their own town."),
    q("Do I need an account to browse?", "No. Anyone can browse ads. You need an account to post."),
    q("How do I create an account?", "Choose Register, enter your details, then open the verification link sent to your email."),
    q("The verification email has not arrived", "Check your spam folder, then ask for it to be sent again from the login page. Write to us if it still does not arrive."),
  ] },
  { group: "Posting ads", icon: Camera, items: [
    q("How do I post an ad?", "Sign in and choose Create ad. Pick a category, add details, photos, price and town, then submit."),
    q("Is posting free?", "Yes. Posting an ad on Town Port is free."),
    q("How many photos can I add?", "Up to 5 on each ad. Bright, clear photos from a few angles work best."),
    q("Why is my ad not visible yet?", "New ads are checked before they go live. You can follow the status from your account."),
    q("How long does my ad stay up?", "For the listing period you pick when posting. After that it expires and is no longer shown."),
    q("Can I change or delete my ad?", "Yes. Open your account, find the ad and edit or remove it."),
  ] },
  { group: "Buying", icon: Search, items: [
    q("How do I find ads near me?", "Search and choose your town, or open the Locations page."),
    q("How do I contact a seller?", "Open the ad and send a message. If the seller shows a phone number, you can call them too."),
    q("Why can't I see the seller's email?", "To protect privacy. Your message is passed to the seller without their address appearing on the page."),
    q("Can I save an ad for later?", "Yes. Sign in and use the save option on the ad. Saved ads appear in your account."),
  ] },
  { group: "Local Pros", icon: Phone, items: [
    q("What is Local Pros?", "A directory of skilled people nearby, such as plumbers, electricians, painters and drivers."),
    q("How do I list myself as a pro?", "Choose \"I am a pro: list free\" on the home page and add your trade, town and phone number."),
    q("Does Town Port take a commission?", "No. Customers call or WhatsApp you directly and you agree the price between yourselves."),
    q("Does Town Port guarantee a pro's work?", "No. Agree the job and price first and ask to see earlier work for bigger jobs."),
  ] },
  { group: "Safety", icon: ShieldCheck, items: [
    q("How can I avoid scams?", "Meet in public, see the item before paying, never send an advance and never share an OTP or PIN."),
    q("How do I report an ad?", "Open the ad and choose Report. Tell us what is wrong and we will review it."),
    q("I have lost money. What should I do?", "Call your bank at once, keep your records and file a complaint. In India the cyber crime helpline is 1930."),
  ] },
  { group: "Account", icon: LifeBuoy, items: [
    q("I forgot my password", "Use Forgot password on the login page and follow the link sent to your email."),
    q("How do I delete my account?", "Open Account, then Settings, and use Delete account. You can also write to us from the Contact page using the email on your account."),
    q("Is my email shown to others?", "No. It is not displayed on public pages."),
  ] },
];

export const CONTACT_POINTS = [
  { icon: LifeBuoy, title: "Help with your account", text: "Login, email verification, password or an ad that is stuck in review." },
  { icon: Flag, title: "Report a problem", text: "A suspicious listing or person. Include the ad link and what happened." },
  { icon: MessageSquare, title: "Ideas and feedback", text: "Tell us what is confusing and what your town needs next." },
  { icon: MapPin, title: "Ask for your town", text: "Missing from Locations? Send us the town and state." },
  { icon: Wrench, title: "Local Pros", text: "Help with listing your trade or updating your number." },
  { icon: Ban, title: "Remove a listing about you", text: "If something about you was posted without permission, tell us." },
];
