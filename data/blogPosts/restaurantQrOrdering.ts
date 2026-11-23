import type { BlogPost } from "@/data/blogTypes";

export const restaurantQrOrderingBlog: BlogPost = {
  slug: "restaurant-qr-ordering-and-call-waiter",
  seo: {
    title:
      "Restaurant QR Ordering and Call Waiter: Table QR Without a Full POS",
    description:
      "Restaurant QR ordering and call waiter explained simply — plate cart, kitchen statuses, live alerts, digital bill, when to stay view-only — without pretending we are a full POS.",
    keywords: [
      "restaurant QR ordering",
      "QR code table ordering",
      "call waiter QR",
      "QR ordering for restaurants",
      "table QR ordering",
      "QR menu ordering system",
    ],
    ogImage: "/assests/blogs/qr-ordering-waiter-hero.png",
  },
  author: {
    name: "QR Junction Team",
    bio: "We build QR tools that restaurants actually print and use.",
    avatar: "/NewLogo/logo-192x192.png",
  },
  publishedAt: "2026-11-23",
  updatedAt: "2026-11-23",
  readTime: 13,
  hero: {
    title:
      "Restaurant QR Ordering and Call Waiter (What You Get Without Buying a POS)",
    subtitle:
      "A live menu fixes reprints. Ordering and call waiter change how the floor moves. Know which layer you are turning on before a vendor sells you a kitchen you do not have.",
    image: "/assests/blogs/qr-ordering-waiter-hero.png",
    imageAlt:
      "Guest placing a table order on a phone QR menu while a waiter request alert shows on staff device",
  },
  howTo: {
    name: "How to turn on QR ordering and call waiter safely",
    steps: [
      {
        title: "Run view-only for a week first",
        text: "Fix photos, prices, and sold-out habits before phones start sending tickets.",
      },
      {
        title: "Print a QR per table — not one house code for everyone",
        text: "Ordering without a table identity creates orphan plates. Nobody wants that argument.",
      },
      {
        title: "Decide who accepts orders before service",
        text: "Manager or floor lead accepts. Kitchen moves preparing → ready → served.",
      },
      {
        title: "Turn on call waiter with clear reasons",
        text: "Water, bill, help. Rate limits exist so bored kids cannot spam you.",
      },
      {
        title: "Keep UPI on its own standee",
        text: "Mark paid in the dashboard. Do not mash Pay into the menu square.",
      },
    ],
  },
  relatedSlugs: [
    "why-cafes-choose-digital-qr-menus",
    "how-to-create-a-qr-code-menu-for-your-restaurant",
    "best-qr-menu-software-for-restaurants",
    "how-to-create-a-google-review-qr-code",
  ],
  sections: [
    {
      id: "intro",
      content: [
        "You have seen both mistakes. Restaurant A bought “QR ordering,” and the kitchen never opened the tablet — so tickets still go on paper. Restaurant B only needed a live menu and somehow walked out with a full POS login they ignore.",
        "Let’s separate the layers in plain language.",
        "**Restaurant QR ordering** and a **call waiter QR** sit on top of a digital menu. They help the floor. They are not Petpooja. On QR Junction, a guest can build a plate, you run statuses with live sounds, you acknowledge waiter requests, and on eligible plans you can pull a digital bill PDF — while staff mark payment by hand. Gates and plans: [/pricing](/pricing).",
      ],
    },
    {
      id: "primary",
      heading: "Restaurant QR ordering vs “just show the menu”",
      content: [
        "View-only is simple. Guest scans, browses, waves when ready. You take the order like you always did.",
        "Ordering is different. Guest builds a plate — variants, a note like “less spicy” — sends name and phone, and your floor sees the ticket. Sales pages love mixing these two. Your kitchen does not.",
      ],
      table: {
        headers: ["What you turned on", "Guest does", "You do", "Feels right when"],
        rows: [
          [
            "View-only digital menu",
            "Browse and decide",
            "Take the order verbally",
            "Fine dining, tiny cafes, first QR week",
          ],
          [
            "QR ordering (no in-app UPI)",
            "Send the plate from the phone",
            "Accept, cook, mark paid at the counter",
            "Busy casual rooms short on runners",
          ],
          [
            "Full POS + pay on phone",
            "Order and pay digitally",
            "KOT, settlements, inventory",
            "You actually need a POS",
          ],
        ],
      },
    },
    {
      id: "table-ordering",
      heading: "QR code table ordering — how the plate feels",
      content: [
        "Each table QR quietly carries which seat it is. Guest adds items, picks half or full where you set variants, leaves a note, hits place order. Status moves: placed → accepted → preparing → ready → served. Or rejected, if something is wrong. Guests can follow along. You hear alerts on the orders screen.",
        "That is **QR code table ordering**. Notice what we did not promise: a thermal KOT printer we do not ship. If your kitchen already lives in another system, do not rip it out because a blog told you to.",
      ],
      image: {
        src: "/assests/blogs/qr-ordering-plate-cart.png",
        alt: "Guest phone showing a QR menu plate cart with items and place order",
        caption: "Plate first. Kitchen ticket second.",
        width: 1200,
        height: 800,
      },
    },
    {
      id: "kitchen-statuses",
      heading: "Live orders without Hollywood kitchen screens",
      content: [
        "The orders board is your shift’s source of truth. Prep minutes and stage timing show you when tickets stall. Sounds help when the room is loud — optional, not mandatory theatre.",
        "Already on Petpooja for KOT? Fine. Use view-only, or run QR ordering only where it helps — cafe counter, rooftop, stall — instead of forcing a second religion on the cooks.",
      ],
      image: {
        src: "/assests/blogs/qr-ordering-kitchen-statuses.png",
        alt: "Restaurant orders board showing placed preparing ready served statuses",
        caption: "Statuses you can defend at the pass.",
        width: 1200,
        height: 800,
      },
    },
    {
      id: "call-waiter",
      heading: "Call waiter QR — stop the invisible wave",
      content: [
        "You know the wave. Dark room. Guest trying to catch an eye for water. Nobody sees them.",
        "With call waiter, they tap a reason. The request lands in a staff inbox with the table. Someone acknowledges. Cooldowns cut spam. Pair it with ordering so “I want to order” and “we need the bill” stop being the same panic across the floor.",
      ],
    },
    {
      id: "bills",
      heading: "Digital bill, human pay — on purpose",
      content: [
        "On eligible plans, you and the guest can pull a digital bill PDF. Settlement stays human. Mark paid when cash or UPI on your existing standee clears.",
        "After payment, keep Google Review on a separate square — [review QR guide](/blog/how-to-create-a-google-review-qr-code). Mash Pay + Menu + Review into one tent and you will get confused scans and awkward refunds. One job per square. Always.",
      ],
    },
    {
      id: "when-view-only",
      heading: "When you should stay view-only",
      content: [
        "Heavy tasting menus with customisation every plate. Rooms where phones on the table kill the mood. Teams that will not staff the orders screen.",
        "Start with menu benefits. Turn ordering on when the floor asks — not when a sales page does. You run the room. The software follows.",
      ],
    },
    {
      id: "example",
      heading: "Secunderabad lunch rush — a composite, not a fairy tale",
      content: [
        "Eighteen tables. Two floor staff. View-only failed because runners spent the rush repeating the same sandwich order. They turned ordering on at midday only, kept dinner view-only for ambience, and used call waiter for bills. Orders got accepted on a phone at the barista station. UPI stayed on the counter standee.",
        "Ticket mistakes dropped because “no onion” lived in the note field — not in a shouted half-sentence across the pass. That is the win. Quiet. Practical.",
      ],
    },
    {
      id: "final",
      heading: "Turn features on in the right order",
      content: [
        "Build the menu. Print table QRs. Then ordering. Then call waiter. [Register](/register), check [pricing](/pricing) for what your plan unlocks, and read [best QR menu software](/blog/best-qr-menu-software-for-restaurants) if you are still comparing layers with a POS brochure open in another tab.",
      ],
    },
  ],
  faq: [
    {
      q: "What is restaurant QR ordering?",
      a: "Guests scan a table QR, build an order on the phone, and send it to staff. It is not automatically the same as paying on the phone or printing a KOT.",
    },
    {
      q: "Does QR Junction support call waiter?",
      a: "Yes — guest requests with reasons, staff acknowledgement, optional sounds. Plan and settings can gate it.",
    },
    {
      q: "Can guests pay UPI inside the menu?",
      a: "No. Staff mark paid. Keep your UPI QR separate and labelled Pay.",
    },
    {
      q: "Do I need per-table QR codes?",
      a: "For ordering and waiter call, yes — otherwise you do not know which seat asked. A house QR is fine for view-only browsing.",
    },
    {
      q: "Is this a replacement for Petpooja?",
      a: "No. It is light front-of-house ordering on a digital menu. Buy POS when you need POS.",
    },
  ],
  cta: {
    text: "Create your restaurant account",
    link: "/register",
  },
};
