import {
  Type as TypeIcon,
  Instagram,
  Facebook,
  MessageCircle,
  Linkedin,
  Send,
  Ghost,
  X as XIcon,
  Phone,
  MessageSquareText,
  Mail,
  Layout,
  Utensils,
  Youtube
} from 'lucide-react';
import { FREE_GENERATOR_PAGES } from './qrLanding/freeGenerators';
import { TOPIC_ARTICLES } from './qrLanding/topicArticles';
import type { QRLandingContent } from './qrLanding/types';

export type { QRLandingContent } from './qrLanding/types';

export function landingDisplayName(content: QRLandingContent): string {
  if (content.displayName) return content.displayName;
  return content.type.replace(/-/g, ' ');
}

const OTHER_GENERATOR_PAGES: Record<string, QRLandingContent> = {
  text: {
    type: 'text',
    tabType: 'text',
    title: 'Free Text QR Code Generator | Offline QR Code for Messages & Serials',
    description: 'Create a free text QR code that shows a message, serial number, or note on scan — no internet required. Use it for inventory labels, coupon codes, and offline instructions.',
    heroHeading: 'Share Plain Text Offline via QR Code',
    heroSubheading: 'Generate dynamic or static QR codes containing text, serial numbers, or operational notes that can be read instantaneously by any smartphone, completely independent of network availability or cellular service.',
    fact: 'Text QR codes are entirely self-contained. The data is stored directly within the geometric pattern itself, meaning absolute zero internet connectivity or cellular data is required to decode and read the message.',
    icon: TypeIcon,
    useCases: [
      { title: 'Warehouse & Inventory Management', desc: 'Store intricate serial numbers, SKU details, batch information, and manufacturing dates directly on the product label. Staff can quickly scan items in internet-dead zones inside large metal warehouses.' },
      { title: 'Offline Operational Instructions', desc: 'Provide quick assembly steps, safety protocols, or emergency shutdown procedures on heavy machinery without relying on Wi-Fi or cellular network availability during critical moments.' },
      { title: 'Gamification & Secret Messages', desc: 'Hide promotional codes, scavenger hunt clues, or exclusive event passwords in plain sight. This creates an engaging, interactive experience for customers participating in guerrilla marketing campaigns.' }
    ],
    benefits: [
      { title: '100% Offline Accessibility', desc: 'Because the text data is embedded into the image\'s pixels, users have immediate, 100% offline access to the embedded text data once scanned, making it foolproof in remote locations.' },
      { title: 'High Data Capacity', desc: 'Store up to 4,000 alphanumeric characters in a single dense QR code. This allows you to embed entire paragraphs of text, lists of ingredients, or comprehensive technical specifications.' },
      { title: 'Maximum Privacy & Security', desc: 'Since the scanning process happens entirely on the local device without querying a server, offline text QR codes offer an inherently private way to transmit localized data.' }
    ],
    faq: [
      { q: 'How many characters can I realistically put in a text QR code?', a: 'You can store roughly up to 4,000 characters. However, keep in mind that more text makes the QR code pattern physically denser. A denser code requires a higher quality printer and needs to be scanned from a closer distance.' },
      { q: 'Does it actually work without Wi-Fi or Cellular Data?', a: 'Absolutely. The text string is mathematically encoded directly into the black and white squares. The camera app simply translates the visual pattern back into text instantly without any network request.' },
      { q: 'Can I change the text later after I print it?', a: 'No, plain text QR codes are strictly static. The physical pattern is a direct translation of the text. To change the text, you must generate and print an entirely new QR code.' }
    ]
  },
  instagram: {
    type: 'instagram',
    tabType: 'instagram',
    title: 'Instagram QR Code Generator (Free) | Insta QR for Profile & Reels',
    description: 'Free Instagram QR code generator. Make an Instagram QR code or Insta QR that opens a profile, Reel, or post from any camera — not Instagram’s low-res in-app screenshot.',
    heroHeading: 'Free Instagram QR Code Generator',
    heroSubheading: 'Create a custom Instagram QR code (Insta QR) that deep-links into the app — profile, Reel, or post. Built for cafes, salons, creators, and retail print.',
    fact: 'People search Instagram QR code, insta qr code, and qr code Instagram when they want a camera-scan square — not Instagram’s soft in-app screenshot. A custom code opens the native app and raises the chance they hit Follow.',
    icon: Instagram,
    useCases: [
      { title: 'Cafe Table Tents & Menus', desc: 'Place a custom QR code on your cafe tables with a CTA like "Scan to follow our Instagram for daily specials". It gives waiting customers something engaging to do and builds your local following.' },
      { title: 'Salon Mirrors & Counters', desc: 'Let clients scan the mirror sticker while getting a haircut to see your latest transformations, Reels, and bridal makeup portfolios instantly.' },
      { title: 'Boutique Packaging & Tags', desc: 'Add a small QR code on shopping bags or clothing tags that says "Tag us on Instagram and get featured!" to encourage user-generated content.' }
    ],
    benefits: [
      { title: 'Native App Deep Linking', desc: 'Our smart codes open directly inside the native Instagram app rather than a mobile browser. This means users are already logged in and just one tap away from engaging with your content.' },
      { title: 'Supports Posts, Reels & Highlights', desc: 'Don\'t limit yourself to just profile links. You can generate QR codes that link directly to a viral Reel, a specific product post, or an important Story Highlight.' },
      { title: 'Complete Brand Aesthetic Control', desc: 'Customize the QR code with your specific brand colors, modern gradients, and embed your own logo in the center to perfectly match your curated aesthetic.' }
    ],
    howToSteps: [
      { title: 'Enter your Instagram Handle', desc: 'Type your exact Instagram username (e.g., yourbrand), or paste the full URL if you want the Insta QR to open a specific Reel or Post.' },
      { title: 'Customize the Design', desc: 'Match your brand. Change the pattern, pick colours, and upload your logo for the centre.' },
      { title: 'Test the Insta QR scan', desc: 'Open your phone camera, scan the preview, and confirm it opens Instagram — not a broken browser page.' },
      { title: 'Download and Print', desc: 'PNG for digital flyers; SVG for banners and storefront windows so the Instagram QR stays sharp when enlarged.' }
    ],
    comparison: {
      title: 'Instagram Built-in QR vs QR Junction',
      theirProduct: 'Instagram App QR',
      ourProduct: 'QR Junction Custom QR',
      points: [
        { feature: 'Destinations', them: 'Only links to your main profile', us: 'Links to Profile, Posts, Reels, or Highlights' },
        { feature: 'Design Options', them: 'Basic colors and emojis only', us: 'Full brand colors, gradients, and custom shapes' },
        { feature: 'File Formats', them: 'Low-resolution JPEG screenshot', us: 'High-res PNG, WebP, and scalable vector SVG' },
        { feature: 'Center Logo', them: 'Forces your profile picture', us: 'Upload any business logo or icon you want' }
      ]
    },
    printGuide: {
      title: 'Printing Your Instagram QR Code Correctly',
      description: 'Nothing is worse than printing 1,000 flyers only to realize the QR code doesn\'t scan. Follow these golden rules to ensure your Instagram code scans perfectly every single time.',
      tips: [
        { title: 'Minimum Size Requirements', desc: 'For business cards, never print smaller than 2 x 2 cm. For flyers and table tents, aim for 3 to 5 cm. If it\'s going on a poster or storefront, use the 10:1 rule (size should be 1/10th of the scan distance).' },
        { title: 'Maintain the Quiet Zone', desc: 'Always leave a clear, unprinted white border (called the quiet zone) around the edges of the QR code. If text or graphics touch the code, smartphones won\'t recognize it.' },
        { title: 'High Contrast is Mandatory', desc: 'Ensure there is a strong contrast between the dark QR dots and the light background. Never use a light yellow QR code on a white background, or a dark blue code on a black background.' },
        { title: 'Use SVG for Large Prints', desc: 'If you are printing on a large banner, window decal, or hoarding, always download the SVG format. Unlike PNGs, SVGs never pixelate or blur when stretched.' }
      ]
    },
    ctaExamples: [
      { title: 'Scan to Follow', desc: 'The classic approach. Best paired with an incentive: "Scan to follow our Instagram for daily specials and secret menu items."' },
      { title: 'Scan to Watch Reel', desc: 'Perfect for product packaging. "Scan to watch how to assemble this product on our latest Instagram Reel."' },
      { title: 'Tag Us & Get Featured', desc: 'Great for retail mirrors and shopping bags. Encourages customers to take a photo and mention your brand.' }
    ],
    faq: [
      { q: 'How do I create a QR code for my Instagram profile?', a: 'Type your exact Instagram username into the Instagram QR code generator above. Customize colours, add your logo, and download. Free for a static code.' },
      { q: 'How to get an Instagram profile QR code?', a: 'Two paths: Instagram’s in-app code (profile only, soft screenshot), or this free qr code generator Instagram page for SVG, brand colours, and a camera-scan Insta QR. For print, use the second.' },
      { q: 'How to get an Instagram QR code without the app screenshot?', a: 'Use a dedicated Instagram QR code generator. Enter the handle or paste a Reel/post URL, generate, scan-test, then download PNG or SVG. That is the how-to for shops that need a scannable qr code Instagram on a banner.' },
      { q: 'What is an Insta QR code?', a: 'Insta QR / insta qr code is shorthand for an Instagram QR — a square that opens a profile, Reel, or post. Same job as “instagram qr”; people just type the short name.' },
      { q: 'Can I make a QR code for an Instagram Reel or Post?', a: 'Yes. Instead of typing your username, open Instagram, copy the exact link to the Reel or Post, and paste that full URL into our generator.' },
      { q: 'Is Instagram\'s built-in QR code enough?', a: 'Fine for casual sharing. Weak for professional print: basic emojis, low-res image, profile-only. Use a custom generator for branding and Reels.' },
      { q: 'What happens if I change my Instagram username?', a: 'A static Instagram QR that encodes the old username URL breaks. Reprint, or use a dynamic URL QR you can retarget.' },
      { q: 'Can I track how many people scan my Instagram QR code?', a: 'Static codes cannot be tracked. For scan counts, generate a Dynamic URL QR and paste your Instagram profile link into it.' },
      { q: 'Does an Instagram QR code expire?', a: 'Static Instagram QR codes never expire while the account stays active and the username stays the same.' }
    ]
  },
  facebook: {
    type: 'facebook',
    tabType: 'facebook',
    title: 'Free Facebook QR Code Generator | Pages & Groups',
    description: 'Direct customers to your Facebook Page, Group, or Profile instantly. Generate a free custom Facebook QR code to boost likes, check-ins, and local community engagement.',
    heroHeading: 'Boost Your Facebook Page Engagement & Likes',
    heroSubheading: 'Seamlessly connect your offline, real-world customers to your Facebook business page, private groups, or personal profile with a single scan. Ideal for local businesses, restaurants, and retail stores.',
    fact: 'Brick-and-mortar businesses that place QR codes on their storefronts see a 35% higher page engagement rate, as customers prefer scanning over searching for a business name on the Facebook app.',
    icon: Facebook,
    useCases: [
      { title: 'Storefront Windows & Signage', desc: 'Encourage passing window shoppers to check out your page for authentic customer reviews, updated holiday hours, and upcoming promotional events even when your store is closed.' },
      { title: 'Restaurant Menus for Check-ins', desc: 'Place a QR code on your tables asking diners to "Check-in on Facebook for a free dessert". This turns every customer into an active promoter of your restaurant.' },
      { title: 'Product Inserts & Packaging', desc: 'Ask highly satisfied customers to leave a positive 5-star review or join your VIP Facebook Group by scanning the insert card tucked right inside their unboxing experience.' }
    ],
    benefits: [
      { title: 'Seamless Direct Connection', desc: 'Completely bypasses the clunky Facebook search bar, which often leads users to competitor pages or similarly named businesses, landing them directly on your intended page.' },
      { title: 'Increased Authentic Reviews', desc: 'Makes it incredibly simple and frictionless for customers to leave positive feedback on your business page immediately after a great in-store experience.' },
      { title: 'Powerful Community Building', desc: 'Easily invite physical customers to join your private VIP Facebook Groups to build a loyal, dedicated community around your brand or niche.' }
    ],
    howToSteps: [
      { title: 'Get your Facebook Link', desc: 'Open Facebook and copy the full URL to your Business Page, Group, or Personal Profile.' },
      { title: 'Paste and Generate', desc: 'Paste the link into the generator above. Our system will automatically format it to ensure it opens correctly on mobile devices.' },
      { title: 'Brand Your QR Code', desc: 'Choose Facebook Blue, pick a modern dot pattern, and upload the Facebook logo (or your own) into the center of the code.' },
      { title: 'Download and Deploy', desc: 'Download your high-resolution QR code and add it to your marketing materials, business cards, or storefront.' }
    ],
    comparison: {
      title: 'Manual Search vs QR Junction',
      theirProduct: 'Manual Facebook Search',
      ourProduct: 'QR Junction Code',
      points: [
        { feature: 'User Effort', them: 'High (typing and scrolling)', us: 'Zero (instant point and scan)' },
        { feature: 'Accuracy', them: 'Low (might find competitors)', us: '100% accurate destination' },
        { feature: 'Speed', them: 'Takes 15-30 seconds', us: 'Takes 2 seconds' },
        { feature: 'Visual Appeal', them: 'Just plain text', us: 'Branded visual asset' }
      ]
    },
    printGuide: {
      title: 'Tips for Printing Facebook QR Codes',
      description: 'Follow these essential tips before you send your Facebook QR code to the printers.',
      tips: [
        { title: 'Size Matters', desc: 'Never print the QR code smaller than 2cm by 2cm. For most flyers and table tents, 4cm is the sweet spot.' },
        { title: 'Use High Contrast', desc: 'A dark blue (Facebook Blue) code on a white background works perfectly. Avoid light colors on light backgrounds.' },
        { title: 'Include a Call to Action', desc: 'Don\'t just print a lonely QR code. Add text like "Like us on Facebook" or "Join our Community" right above it.' }
      ]
    },
    ctaExamples: [
      { title: 'Scan to Like Our Page', desc: 'Simple, direct, and effective for building a basic following.' },
      { title: 'Check-in on Facebook', desc: 'Highly effective for local businesses wanting to increase visibility among their customers\' friends.' },
      { title: 'Join our VIP Group', desc: 'Perfect for e-commerce brands building a loyal community.' }
    ],

    faq: [
      { q: 'Can I use this to link to a private Facebook Group?', a: 'Yes! You can enter your specific Group ID or the full Group URL to direct users straight there, allowing them to instantly request to join the community.' },
      { q: 'Will this open the mobile browser or the Facebook app?', a: 'Most modern iOS and Android smartphones will recognize the link and prompt the user to open the destination directly within their natively installed Facebook app for the best experience.' },
      { q: 'Is generating a Facebook QR code free?', a: 'Absolutely. Generating, customizing, and downloading a static Facebook QR code is 100% free with zero hidden costs on our platform.' },
      { q: 'How do I find my Facebook Page URL?', a: 'Go to your Facebook Page on a computer or mobile browser and copy the entire web address from the address bar (e.g., https://www.facebook.com/yourbusinessname).' }
    ]
  },
  whatsapp: {
    type: 'whatsapp',
    tabType: 'whatsapp',
    title: 'WhatsApp QR Code Generator (Free) | Chat Without Saving Number',
    description: 'Create a free WhatsApp QR code for your shop. Customers scan, WhatsApp opens, and they can message you without saving the number. Not the same as WhatsApp’s in-app contact QR.',
    heroHeading: 'Free WhatsApp QR Code Generator',
    heroSubheading: 'Make a WhatsApp QR code that opens a chat from any phone camera. Customers do not need to save your number first. Built for shops, clinics, brokers, and takeaway counters.',
    fact: 'People search WhatsApp QR code for two different jobs: WhatsApp’s in-app contact code, and a printed business code that opens a chat. This generator is the second one — a camera-scan WhatsApp QR with an optional pre-filled message.',
    icon: MessageCircle,
    useCases: [
      { title: 'Local Kirana Stores & Delivery', desc: 'Place a QR code on your flyers so customers can instantly send a pre-filled WhatsApp message like "Hi, I want to place a grocery order" for quick local deliveries.' },
      { title: 'Real Estate Signage & Brokers', desc: 'Let interested property buyers quickly message a real estate agent to request pricing or schedule a viewing directly from the physical "For Sale" sign on the front lawn.' },
      { title: 'Restaurant Takeout & Support', desc: 'Allow hungry customers to bypass third-party delivery apps and place their takeout orders directly via a WhatsApp chat, saving you massive commission fees.' }
    ],
    benefits: [
      { title: 'Pre-filled Icebreaker Messages', desc: 'Set up a highly specific default message (e.g., "Hi, I am interested in property 123...") to break the ice and provide instant context for your sales agents when a lead comes in.' },
      { title: 'Bypass Contact Saving', desc: 'Completely eliminates the incredibly tedious process of users needing to manually type and add you to their phone\'s address book before they can send their first message.' },
      { title: 'Dramatically Higher Conversions', desc: 'Direct, instant messaging on an app they already trust significantly reduces lead drop-off rates compared to directing users to clunky, slow-loading mobile web forms.' }
    ],
    howToSteps: [
      { title: 'Enter Phone Number', desc: 'Type your full phone number, ensuring you include the correct country code (e.g., 91 for India) without any spaces or the + symbol.' },
      { title: 'Write a Pre-filled Message', desc: 'Add an optional pre-filled message that will automatically appear in the user\'s chat box when they scan the code.' },
      { title: 'Design Your QR Code', desc: 'Select the WhatsApp green color, choose a pattern, and place the WhatsApp logo in the center of the code for instant brand recognition.' },
      { title: 'Test and Download', desc: 'Always test the code with your own smartphone before downloading the high-quality image file for printing.' }
    ],
    comparison: {
      title: 'Manual Contact Saving vs QR Junction',
      theirProduct: 'Typing Phone Number',
      ourProduct: 'WhatsApp QR Code',
      points: [
        { feature: 'Steps Required', them: 'Copy number > Open Contacts > Save > Open WhatsApp > Search > Message', us: 'Scan > Message' },
        { feature: 'Customer Drop-off', them: 'Extremely High', us: 'Near Zero' },
        { feature: 'Context', them: 'Customer has to type everything', us: 'Message is already typed for them' },
        { feature: 'Privacy', them: 'Must save contact first', us: 'Can message without saving' }
      ]
    },
    printGuide: {
      title: 'WhatsApp QR Code Printing Guidelines',
      description: 'Follow these rules to ensure your customers can reach you without frustration.',
      tips: [
        { title: 'Clear Call to Action', desc: 'Always write "Scan to WhatsApp us" next to the code. Don\'t assume people know what a generic QR code does.' },
        { title: 'Test the Country Code', desc: 'A missing country code is the #1 reason WhatsApp QR codes fail. Double-check your number formatting before printing.' },
        { title: 'Keep it Scannable', desc: 'Ensure the QR code is at least 3x3 cm on business cards and larger on flyers to ensure older smartphone cameras can read it quickly.' }
      ]
    },
    ctaExamples: [
      { title: 'Scan to Order on WhatsApp', desc: 'Ideal for local food delivery and retail shops.' },
      { title: 'WhatsApp Support (24/7)', desc: 'Perfect for product packaging and user manuals.' },
      { title: 'Chat with an Agent', desc: 'Great for real estate signs and car dealerships.' }
    ],

    faq: [
      { q: 'How does the pre-filled custom message work?', a: 'You define a custom message during generation. When the user scans the code, their WhatsApp app opens with your number and that exact text already typed into their chat box, waiting for them to hit send.' },
      { q: 'Do I really need to include the country code?', a: 'Yes, this is critical. Always include the full international country code (like 91 for India, without the + symbol) to ensure the WhatsApp routing link works perfectly for users scanning globally.' },
      { q: 'Will this work for users on both iOS and Android?', a: 'Yes, WhatsApp deep-linking is universally supported and works flawlessly across all mobile operating systems that have the WhatsApp messenger installed.' },
      { q: 'Is it free to generate a WhatsApp QR code?', a: 'Yes, generating a WhatsApp QR code with a pre-filled message is completely free on QR Junction.' },
      { q: 'What is a WhatsApp QR code for a business?', a: 'A business WhatsApp QR code is a printed square that opens a chat with your number. It is different from WhatsApp’s in-app contact QR, which mainly helps someone add you inside the WhatsApp app.' },
      { q: 'How do I create a WhatsApp QR code?', a: 'Enter the number with country code, add an optional pre-filled message, generate, scan-test with your phone camera, then download PNG or SVG. That is the how-to for a shop standee or flyer.' }
    ]
  },
  linkedin: {
    type: 'linkedin',
    tabType: 'linkedin',
    title: 'Free LinkedIn QR Code Generator | Profiles & Pages',
    description: 'Generate a professional LinkedIn QR code to seamlessly share your profile, digital resume, or Company Page. The ultimate networking tool for Indian professionals.',
    heroHeading: 'Modernize Your Professional Networking',
    heroSubheading: 'Instantly share your comprehensive LinkedIn profile, digital resume, or Company Page with a simple smartphone scan at your next networking event, job fair, or conference.',
    fact: 'Over 80% of B2B leads generated from social media channels originate from LinkedIn. Allowing offline contacts to connect with you instantly is crucial for career and business growth.',
    icon: Linkedin,
    useCases: [
      { title: 'Next-Generation Smart Resumes', desc: 'Add a professional QR code to the top of your printed CV so busy recruiters can instantly view your full work history, peer endorsements, and extensive portfolio with one tap.' },
      { title: 'High-Level Networking Events', desc: 'Replace outdated traditional business cards entirely. Simply have new connections scan your unique code directly from your phone screen or smart badge to instantly connect.' },
      { title: 'Corporate Pitch Presentations', desc: 'Include a massive QR code on your final "Thank You" slide to allow the entire audience to connect with you effortlessly before they even leave their seats.' }
    ],
    benefits: [
      { title: 'Instant, Error-Free Connections', desc: 'Completely eliminates frustrating name-spelling errors and ensures the person connects with your exact profile, rather than someone else sharing your common name.' },
      { title: 'Versatile Dual Support', desc: 'Our engine is flexible—generate optimized codes for both individual personal profiles and corporate company pages depending on your specific marketing goal.' },
      { title: 'Sustainable & Eco-Friendly', desc: 'Dramatically reduces the need for printing thousands of expensive physical business cards that ultimately end up in the trash, boosting your green credentials.' }
    ],
    howToSteps: [
      { title: 'Find Your LinkedIn URL', desc: 'Go to your LinkedIn profile or Company page and copy the public URL from the address bar (e.g., linkedin.com/in/yourname).' },
      { title: 'Generate Your Code', desc: 'Paste the link into our generator. You can choose to generate a QR code for a Personal Profile or a Company Page.' },
      { title: 'Add Professional Branding', desc: 'Customize the colors (LinkedIn Blue is always a safe bet) and add a small LinkedIn logo to the center so people know exactly what they are scanning.' },
      { title: 'Download and Share', desc: 'Download your QR code and add it to your resume, business card, email signature, or presentation slides.' }
    ],
    comparison: {
      title: 'Business Cards vs LinkedIn QR Codes',
      theirProduct: 'Paper Business Card',
      ourProduct: 'LinkedIn QR Code',
      points: [
        { feature: 'Information Detail', them: 'Limited to name and number', us: 'Full resume and work history' },
        { feature: 'Follow-up Rate', them: '88% of cards are thrown away', us: 'Instant digital connection' },
        { feature: 'Cost', them: 'Expensive to print and update', us: '100% Free' },
        { feature: 'Environmental Impact', them: 'High paper waste', us: 'Zero waste' }
      ]
    },
    printGuide: {
      title: 'How to Display Your LinkedIn QR Code',
      description: 'Make sure your professional QR code scans flawlessly at your next big event.',
      tips: [
        { title: 'Resume Placement', desc: 'Place it neatly in the top right corner of your resume. Ensure it is at least 2.5 x 2.5 cm so it can be scanned easily by HR software or a mobile phone.' },
        { title: 'Presentation Slides', desc: 'If placing it on a projector slide, make it large (at least 20% of the slide). Use high contrast so people sitting in the back row can scan it.' },
        { title: 'Digital Sharing', desc: 'You don\'t always have to print! Save the image to your phone\'s lock screen or a dedicated photo album so you can present it quickly when networking.' }
      ]
    },
    ctaExamples: [
      { title: 'Scan to Connect', desc: 'Perfect for business cards and name badges.' },
      { title: 'View Full Resume', desc: 'Excellent for printed portfolios or one-page CVs.' },
      { title: 'Follow our Company Page', desc: 'Great for B2B brochures and trade show banners.' }
    ],

    faq: [
      { q: 'Can I use this tool to link directly to my Company Page?', a: 'Yes, you can easily toggle the setting between a "Personal Profile" and a "Company Page" when generating the code to ensure the routing is handled correctly.' },
      { q: 'How do I find my exact LinkedIn username or slug?', a: 'Go to your LinkedIn profile and check the URL in your web browser. Your username is the exact text string located immediately after the "in/" or "company/" part of the link.' },
      { q: 'Will scanning this force the user to log in?', a: 'If they have the LinkedIn app installed on their phone, the OS will deep-link them directly into the app where they are already logged in. Otherwise, it will open the mobile browser.' },
      { q: 'Is a LinkedIn QR code better than a vCard QR code?', a: 'It depends on your goal. A vCard saves your phone number directly to their contacts. A LinkedIn QR code connects them to your professional network. For pure business networking, LinkedIn is often preferred.' }
    ]
  },
  telegram: {
    type: 'telegram',
    tabType: 'telegram',
    title: 'Free Telegram QR Code Generator | Join Channels Fast',
    description: 'Create a secure Telegram QR code to instantly add members to your broadcast channel, private group, or start a direct chat. The fastest way to build your community offline.',
    heroHeading: 'Explosively Grow Your Telegram Community',
    heroSubheading: 'Direct high-intent users to your personal secure chat, public community group, or high-volume broadcast channel with a single, frictionless scan. Essential for crypto, trading, and tech communities.',
    fact: 'Telegram is recognized as one of the fastest-growing messaging apps globally, boasting over 800 million active users. Scanning a QR code guarantees users join the correct group instead of a scam copycat.',
    icon: Send,
    useCases: [
      { title: 'Crypto & Web3 Communities', desc: 'Invite highly-engaged attendees at blockchain conferences directly to your project\'s official Telegram group, ensuring they don\'t fall for phishing scams via manual search.' },
      { title: 'Trading & Signal Groups', desc: 'Provide a highly secure, lightning-fast direct entry point for new subscribers joining your daily financial deal alerts or stock market signal channels.' },
      { title: 'Rapid Customer Support', desc: 'Give VIP clients a direct QR code on their onboarding documents to instantly open a secure, private Telegram chat with your dedicated support team.' }
    ],
    benefits: [
      { title: 'Guaranteed Direct Access', desc: 'Safely bypasses the risky Telegram global search bar, strictly preventing your users from accidentally joining fake impersonator groups or malicious scam channels.' },
      { title: 'Complete Multi-Type Support', desc: 'Our smart routing logic works flawlessly for initiating direct personal messages, joining massive public group chats, and subscribing to one-way broadcast channels.' },
      { title: 'Highly Privacy Focused', desc: 'Allows deep, real-time connections and community building entirely via usernames, completely eliminating the need to share private cellular phone numbers.' }
    ],
    howToSteps: [
      { title: 'Copy Your Invite Link', desc: 'Open your Telegram group or channel settings and copy your public link (t.me/yourchannel) or your private invite link.' },
      { title: 'Paste into Generator', desc: 'Paste the exact link into our generator above. It handles both public and private invite formats flawlessly.' },
      { title: 'Add Telegram Branding', desc: 'Use the official Telegram light blue color for recognition, and embed the paper plane logo right in the center.' },
      { title: 'Export High Quality', desc: 'Download your QR code and add it to your marketing materials, youtube videos, or live presentations.' }
    ],
    comparison: {
      title: 'Manual Search vs Telegram QR Code',
      theirProduct: 'Manual Search',
      ourProduct: 'QR Junction Code',
      points: [
        { feature: 'Scam Risk', them: 'High (users often join fake groups)', us: 'Zero (exact URL routing)' },
        { feature: 'Speed to Join', them: 'Slow', us: 'Instant' },
        { feature: 'Friction', them: 'Requires spelling exact username', us: 'Point and scan' },
        { feature: 'Privacy', them: 'Requires knowing username', us: 'Maintains anonymity before joining' }
      ]
    },
    printGuide: {
      title: 'Printing Telegram QR Codes for Events',
      description: 'Make sure your community can scan your code securely at your next live event.',
      tips: [
        { title: 'Projection Size', desc: 'If projecting your QR code on a massive screen at a crypto conference, ensure it is high-contrast (dark blue on white) and large enough for the back row to scan.' },
        { title: 'Business Cards', desc: 'Keep it at least 2.5cm x 2.5cm on business cards. Anything smaller might fail on older Android devices.' },
        { title: 'Call to Action', desc: 'Always include text like "Scan to Join Official Telegram" to build trust before they scan.' }
      ]
    },
    ctaExamples: [
      { title: 'Join Official Channel', desc: 'Crucial for crypto and trading groups to prevent scams.' },
      { title: 'Get Daily Signals', desc: 'Great for financial and betting communities.' },
      { title: 'Chat with Support', desc: 'Perfect for software and tech product manuals.' }
    ],

    faq: [
      { q: 'Does this generator work for private, invite-only groups?', a: 'Yes! If you have generated a specific invite link for your private group from within Telegram, you can use our standard "URL" QR code type and paste that exact link.' },
      { q: 'Where do I find my exact Telegram username?', a: 'Open your Telegram app Settings, navigate to "Edit Profile", and you will find your designated username (which usually begins with the @ symbol) located right there.' },
      { q: 'Do users absolutely need the Telegram app installed?', a: 'Yes. Upon scanning, their device will prompt them to open the chat if they have the app, or redirect them to the App Store or Play Store to download Telegram if they do not.' }
    ]
  },
  snapchat: {
    type: 'snapchat',
    tabType: 'snapchat',
    title: 'Free Snapchat QR Code Generator | Gain Friends Instantly',
    description: 'Share your Snapchat username via a highly-customizable QR code. This is definitively the fastest, most effective way to gain new friends and followers for your daily Snap stories.',
    heroHeading: 'Add Friends on Snapchat Instantly via Scan',
    heroSubheading: 'Make it incredibly easy and highly frictionless for people to add you on Snapchat without the frustration of typing out your exact username. Perfect for influencers, events, and Gen Z marketing.',
    fact: 'The average active Snapchat user opens the application over 30 times a day. Getting users to add you directly creates an incredibly high-frequency engagement channel for your brand.',
    icon: Ghost,
    useCases: [
      { title: 'Cross-Platform Influencer Marketing', desc: 'Prominently display your Snap code at the end of your YouTube videos or as an Instagram post to aggressively cross-pollinate your audience to your more intimate daily stories.' },
      { title: 'Experiential Retail Activations', desc: 'Encourage in-store physical visitors to unlock exclusive Snapchat AR filters, geographic lenses, or flash-sale deals by scanning the code at the entrance.' },
      { title: 'College & Campus Events', desc: 'This is the easiest, most frictionless way to instantly connect with massive groups of new friends at fast-paced college parties, frat events, and university orientations.' }
    ],
    benefits: [
      { title: 'Eliminates Misspellings Completely', desc: 'Snapchat usernames can often be highly complex with numbers and underscores; scanning a code entirely eliminates the chance of frustrating spelling errors.' },
      { title: 'Flawless Native App Opening', desc: 'The generated code utilizes deep-linking technology to jump directly into the "Add Friend" confirmation screen natively within the Snapchat application itself.' },
      { title: 'Unmatched Youth Engagement', desc: 'This is universally recognized as the perfect marketing tool for modern brands aggressively targeting the highly lucrative Gen Z and young Millennial demographics.' }
    ],
    howToSteps: [
      { title: 'Enter Your Username', desc: 'Type in your exact Snapchat username. You don\'t need to provide the full URL, just the username will work perfectly.' },
      { title: 'Customize Your Snap Code', desc: 'While Snapchat has its famous yellow codes, you can use our generator to make a custom color code that matches your brand\'s unique aesthetic.' },
      { title: 'Upload Your Ghost Logo', desc: 'Add the iconic Snapchat ghost logo to the center of your QR code so people know exactly which app it will open.' },
      { title: 'Download and Share', desc: 'Save the image as a high-res PNG and add it to your YouTube outro, Twitch stream overlay, or printed flyers.' }
    ],
    comparison: {
      title: 'Yellow Snapcode vs Custom QR Code',
      theirProduct: 'Native Snapcode',
      ourProduct: 'Custom QR Code',
      points: [
        { feature: 'Color Options', them: 'Only yellow', us: 'Any color or gradient' },
        { feature: 'Scannability', them: 'Needs the Snapchat camera to scan easily', us: 'Scannable by any generic smartphone camera' },
        { feature: 'Center Graphic', them: 'Requires your bitmoji or profile picture', us: 'Can be any custom logo' },
        { feature: 'Shape', them: 'Locked to the ghost outline shape', us: 'Clean, modern square or rounded formats' }
      ]
    },
    printGuide: {
      title: 'Printing Your Snapchat QR Code',
      description: 'Ensure your new Snapchat followers can actually scan your code by following these quick tips.',
      tips: [
        { title: 'Minimum Size', desc: 'Print it at least 2cm by 2cm for close-up scanning. If you are placing it on a banner at an event, make sure it is much larger.' },
        { title: 'Contrast is Key', desc: 'If you choose to use the classic Snapchat yellow, make sure the background you print it on is dark enough to provide high contrast.' },
        { title: 'Use SVG for Banners', desc: 'If you are printing a large standee for a college event, download the SVG format so it remains perfectly crisp.' }
      ]
    },
    ctaExamples: [
      { title: 'Scan to Add on Snap', desc: 'Simple and direct. Great for personal use.' },
      { title: 'Unlock our AR Filter', desc: 'Excellent for brand activations and marketing events.' },
      { title: 'See Behind the Scenes', desc: 'Perfect for content creators wanting to drive traffic to their stories.' }
    ],

    faq: [
      { q: 'Is this the exact same thing as a yellow Snapcode?', a: 'No, this generates a standardized, highly customizable QR code that links to your profile. Unlike a Snapcode, it can be scanned by any generic camera app on any phone, not just the Snapchat camera.' },
      { q: 'Do I need to find my full Snapchat profile URL?', a: 'No, our system is built for simplicity. Just your exact Snapchat username is required, and we handle the complex link generation behind the scenes.' },
      { q: 'Does this generated code ever expire?', a: 'No, as long as your Snapchat account remains active and the username doesn\'t change, the physical QR code will continue to work permanently.' }
    ]
  },
  twitter: {
    type: 'twitter',
    tabType: 'twitter',
    title: 'Free X (Twitter) QR Code Generator | Grow Your Global Audience',
    description: 'Generate a fast X (formerly Twitter) QR code to instantly boost your followers and drive engagement directly from physical locations to your digital feed.',
    heroHeading: 'Amplify Your Voice on X (formerly Twitter)',
    heroSubheading: 'Transform fleeting real-world interactions into permanent digital followers. Share your X profile with a simple scan and join the global conversation instantly. Perfect for authors, speakers, and public figures.',
    fact: 'Data shows that physical marketing materials that bridge the offline gap to X (Twitter) drive exceptionally high-intent followers who are 40% more likely to engage with your future posts.',
    icon: XIcon,
    useCases: [
      { title: 'Conferences & Keynote Speeches', desc: 'Public speakers can display their massive QR code on the main projector screen to passively gain hundreds of highly targeted followers during their live presentation.' },
      { title: 'Live Sporting & Music Events', desc: 'Encourage stadium fans to instantly join the live online conversation, share their seat photos, and aggressively utilize the official event hashtags.' },
      { title: 'Author Book Tours & Signings', desc: 'Allow passionate readers to instantly follow the author for future book release updates, intellectual discussions, and behind-the-scenes writing insights.' }
    ],
    benefits: [
      { title: 'Instantaneous Follow Action', desc: 'Scanning the code ensures that users are only one single, frictionless tap away from hitting the "Follow" button on your profile.' },
      { title: 'Premium Brand Visibility', desc: 'A custom branded QR code featuring your brand colors and logo looks significantly more professional on printed media than just writing out your @handle.' },
      { title: 'Real-Time Immediate Engagement', desc: 'Connects your offline, physical users directly to your most up-to-date thoughts, company announcements, and breaking news feeds instantly.' }
    ],
    howToSteps: [
      { title: 'Find Your Username', desc: 'Locate your exact X (Twitter) handle (e.g., @yourname).' },
      { title: 'Enter the Handle', desc: 'Type your handle into our generator above. You can also paste the full URL to a specific Tweet if you want them to see a viral post.' },
      { title: 'Customize to Your Brand', desc: 'Change the colors to match your brand, and upload the X logo to the center so users know what to expect.' },
      { title: 'Download the Code', desc: 'Export the final QR code in high-resolution PNG for digital use or SVG for large print materials.' }
    ],
    comparison: {
      title: 'Typing Handle vs Scanning QR Code',
      theirProduct: 'Typing @Handle',
      ourProduct: 'Scanning QR',
      points: [
        { feature: 'Typo Risk', them: 'High (easy to misspell handles)', us: 'Zero' },
        { feature: 'Conversion Rate', them: 'Low (users get lazy)', us: 'High (instant gratification)' },
        { feature: 'Impersonators', them: 'Users might follow fake accounts', us: 'Guarantees the exact account' },
        { feature: 'Design', them: 'Boring text', us: 'Visual call to action' }
      ]
    },
    printGuide: {
      title: 'Printing Your X (Twitter) QR Code',
      description: 'Maximize your follower conversion rate with these simple printing tips.',
      tips: [
        { title: 'Screen Projection', desc: 'If showing this on a TV or projector at an event, make it huge. Leave it on screen for at least 30 seconds to give people time to scan.' },
        { title: 'Contrast for Screens', desc: 'Digital screens can cause glare. A stark black QR code on a pure white background works best for digital projection.' },
        { title: 'Use SVG format', desc: 'Always use SVG when sending to a professional printer for banners. It will never lose quality.' }
      ]
    },
    ctaExamples: [
      { title: 'Scan to Follow', desc: 'Simple and universally understood.' },
      { title: 'Join the Conversation', desc: 'Great for live events and hashtag campaigns.' },
      { title: 'Get Live Updates', desc: 'Perfect for news organizations and live sports.' }
    ],

    faq: [
      { q: 'Can I use this tool to link to a very specific Tweet?', a: 'For linking to specific, high-performing tweets or threads, we recommend using our standard "URL" generator and simply pasting the direct link to that exact tweet.' },
      { q: 'What exact information do I need to provide?', a: 'We\'ve made it incredibly simple: just type in your exact X/Twitter handle (you can leave out the @ symbol, we will format it perfectly for you).' },
      { q: 'Will scanning this automatically open the X application?', a: 'Yes, if the scanning user currently has the native X app installed on their device, their operating system will automatically route the link to open inside the app.' }
    ]
  },
  phone: {
    type: 'phone',
    tabType: 'phone',
    title: 'Free Phone QR Code Generator | Tap-to-Call QR for Any Number',
    description: 'Create a free tap-to-call QR code. Scanning opens the phone dialer with your number filled in. Use it on vans, posters, machinery, and support cards. Include the country code.',
    heroHeading: 'Enable Instant Tap-to-Call Functionality',
    heroSubheading: 'Generate an action-oriented QR code that instantly opens the scanning user\'s native phone dialer with your specific business number pre-filled and ready to dial.',
    fact: 'Data proves that inbound phone calls convert at a staggering 10x to 15x higher rate than standard web form leads. Making it incredibly easy to call you is crucial for closing high-ticket sales.',
    icon: Phone,
    useCases: [
      { title: 'Public Emergency Services', desc: 'Provide immediate, life-saving access to critical hotlines on heavy safety equipment, public transport signage, or municipal alert boards.' },
      { title: 'Local Service Vehicles', desc: 'Place massively scaled codes on plumbers\', electricians\', or HVAC vans so neighbors in the community can quickly call for emergency service while stuck in traffic.' },
      { title: 'Aggressive Direct Mail Ads', desc: 'Dramatically increase the inbound response rates on physical flyers by offering a completely frictionless, one-tap way for prospects to call your sales team.' }
    ],
    benefits: [
      { title: 'Immediate High-Intent Action', desc: 'This is universally the fastest possible way to transition a potential customer from viewing a physical advertisement directly to speaking with a human representative.' },
      { title: '100% Error-Free Dialing', desc: 'Strictly prevents customers from misdialing complex, long, or international phone numbers, ensuring every single lead reaches the right destination.' },
      { title: 'High Intent Qualification', desc: 'Users who take the physical effort to pull out their phone, scan the code, and hit call are historically highly motivated buyers ready to make a purchase.' }
    ],
    faq: [
      { q: 'Does scanning the code automatically dial the number without asking?', a: 'No. For user security and to prevent accidental dials, smartphones will pre-fill the dialer app, but the user must still explicitly press the green "Call" button to initiate the connection.' },
      { q: 'Should I absolutely include the international country code?', a: 'Yes, we highly recommend always including the + symbol and the country code. This guarantees the call will route correctly regardless of where the user\'s phone is registered.' },
      { q: 'What happens if a user scans this on an iPad or tablet?', a: 'It will work flawlessly on cellular-enabled tablets. On Wi-Fi only devices, it may trigger default calling apps like FaceTime Audio or Skype depending on the user\'s specific device settings.' }
    ]
  },
  sms: {
    type: 'sms',
    tabType: 'sms',
    title: 'Free SMS QR Code Generator | Pre-filled Text Message QR',
    description: 'Create a free SMS QR code that opens the messages app with a number and draft text (JOIN, a keyword, a question). The person still taps Send. Built for opt-ins and shortcodes.',
    heroHeading: 'Trigger Instant SMS Messages from Print',
    heroSubheading: 'Create an intelligent QR code that pre-fills a highly specific text message directed to your business number. Ideal for rapid SMS marketing opt-ins, contest entries, and quick customer inquiries.',
    fact: 'SMS marketing boasts an absolutely astounding 98% open rate, with upwards of 90% of all messages being read by the recipient within the first 3 minutes of delivery.',
    icon: MessageSquareText,
    useCases: [
      { title: 'Database Marketing Opt-ins', desc: 'Ask retail customers to scan the code and send a completely pre-filled "JOIN" message to effortlessly subscribe to your VIP promotional discount list.' },
      { title: 'Giveaway & Contest Entries', desc: 'Make it incredibly fast and easy for users to text a specific keyword to a designated shortcode to securely enter a high-value brand giveaway.' },
      { title: 'Instant Quick Support', desc: 'Allow busy customers to text your support team a quick question directly from your product packaging without needing to log into a complicated web portal.' }
    ],
    benefits: [
      { title: 'Pre-written Contextual Data', desc: 'You retain absolute control over the exact message text the user sends, making automated keyword processing and sorting on your backend infrastructure completely flawless.' },
      { title: 'Completely Frictionless Opt-in', desc: 'Users no longer have to struggle to remember complex shortcodes or specific keywords seen on a passing billboard; the scan handles everything instantly.' },
      { title: 'Unmatched High Engagement', desc: 'Creates a seamless, physical bridge directly into one of the absolute highest-converting and most intimate marketing channels available to brands today.' }
    ],
    faq: [
      { q: 'Does scanning the code send the text message automatically?', a: 'No, for strict user safety and anti-spam reasons, the user\'s native SMS app will simply open with the details pre-filled. They must still manually press the "Send" button.' },
      { q: 'Can I use a commercial 5-digit shortcode instead of a full number?', a: 'Yes, absolutely. Our system allows you to enter any valid international phone number or commercial SMS shortcode (e.g., 55522) as the destination.' },
      { q: 'Is there a strict character limit for the pre-filled message?', a: 'While our generator allows a significant amount of text, we strongly recommend keeping the pre-filled message well under 160 characters to ensure perfect compatibility across all carrier networks.' }
    ]
  },
  email: {
    type: 'email',
    tabType: 'email',
    title: 'Free Email QR Code Generator | mailto QR with Subject & Body',
    description: 'Create a free email QR code that opens the mail app with To, subject, and optional body already filled. Useful for warranty, feedback, and RSVP flows that need a structured inbox.',
    heroHeading: 'Enable Seamless Email Communication',
    heroSubheading: 'Make it completely effortless for physical customers to send you a detailed email with complex, predefined subject lines and structured message bodies instantly.',
    fact: 'UX research shows that providing a pre-filled email template increases customer response rates by over 40% by drastically reducing the cognitive load required to write a message from scratch.',
    icon: Mail,
    useCases: [
      { title: 'Structured Customer Feedback', desc: 'Pre-fill the subject line with "Product Feedback - Model X" to easily filter and sort incoming product reviews directly in your customer support inbox.' },
      { title: 'Detailed Quote Requests', desc: 'Provide a structured template for B2B clients to request highly specific pricing details directly from a physical sales brochure handed out at a trade show.' },
      { title: 'Streamlined Event RSVPs', desc: 'Make RSVPing to an event as incredibly simple as scanning a code on a beautiful physical invitation and hitting send on a pre-written acceptance email.' }
    ],
    benefits: [
      { title: 'Guaranteed Structured Data', desc: 'Ensure you always get the exact, specific information you need from the customer by pre-formatting the email body with questions or required fields.' },
      { title: 'Automated Inbox Routing', desc: 'Utilize highly specific subject lines to flawlessly trigger automatic routing rules and tagging within your Zendesk, Intercom, or corporate support inbox.' },
      { title: 'Zero Typo Guarantee', desc: 'Absolutely guarantees the customer never miswrites or misspells your incredibly complex corporate business email address when trying to contact you.' }
    ],
    faq: [
      { q: 'Which exact email application does this QR code open?', a: 'It utilizes deep-linking to automatically open the default mail client that is configured on the user\'s specific device (e.g., Apple Mail on iOS, Gmail on Android).' },
      { q: 'Can I leave the subject or body completely blank?', a: 'Yes, absolutely! You can choose to fill out just the destination email address, or add the specific subject and body text only as needed for your specific use case.' },
      { q: 'Are there any length limits I should be aware of?', a: 'Extremely long body text will result in a visually very dense QR code that can be difficult for older cameras to scan quickly, so we highly recommend keeping the template concise.' }
    ]
  },
  "landing-page": {
    type: 'landing-page',
    tabType: 'landing_page',
    title: 'Landing Page QR Code Generator | Build Custom Mobile Pages',
    description: 'Create a stunning, highly-customized mobile-friendly landing page and link it directly to a dynamic QR code. The absolute perfect solution for mobile menus, link-in-bio hubs, and interactive digital portfolios.',
    heroHeading: 'Build & Link Beautiful Custom Mobile Pages',
    heroSubheading: 'Design incredibly beautiful, fully mobile-optimized landing pages hosted entirely on our fast servers, instantly accessible globally via your highly customized dynamic QR code.',
    fact: 'Data proves that QR codes linked specifically to mobile-optimized, fast-loading landing pages boast a bounce rate that is 25% lower than those linking to traditional, clunky desktop-first websites.',
    icon: Layout,
    useCases: [
      { title: 'Interactive Digital Menus', desc: 'Create a stunning, highly interactive digital menu complete with high-res photos for your restaurant without needing to hire a developer to build your own expensive website.' },
      { title: 'Comprehensive Link-in-Bio', desc: 'Build a beautiful central hub that elegantly connects all your disparate social profiles, latest YouTube videos, and featured blog articles into one single, scannable destination.' },
      { title: 'Real Estate Property Showcases', desc: 'Showcase massive high-res property photos, virtual video tours, and agent contact details directly to highly-motivated buyers standing physically outside the home.' }
    ],
    benefits: [
      { title: 'Absolutely No Coding Required', desc: 'Utilize our incredibly simple, intuitive drag-and-drop builder to create highly professional, beautiful mobile pages in literally minutes, regardless of your technical skill.' },
      { title: 'Fully Dynamic & Updatable', desc: 'Instantly update the content, images, and links on your landing page at any time without ever needing to reprint the physical QR codes deployed in the real world.' },
      { title: 'All-in-One Hosted Solution', desc: 'We securely host the fast-loading page and the dynamic QR code routing infrastructure, saving you expensive monthly web hosting fees and massive technical headaches.' }
    ],
    faq: [
      { q: 'Can I really edit the page content after I have already printed the QR code?', a: 'Yes, absolutely! Because the generated QR code is fundamentally dynamic, it points to a constant routing URL. You can drastically change the landing page content anytime on our platform.' },
      { q: 'Do I need to own my own domain name or website to use this?', a: 'Not at all. We fully host the landing page for you on our lightning-fast, secure infrastructure, providing you with a complete end-to-end solution immediately.' },
      { q: 'Can I add rich media like images, galleries, and videos?', a: 'Yes, our powerful landing page builder natively supports a wide array of rich media elements including high-res image galleries, embedded YouTube videos, and custom call-to-action buttons.' }
    ]
  },
  menu: {
    type: 'menu',
    tabType: 'url',
    title: 'Restaurant Menu QR Code Generator | Digital Menu & Food Menu QR',
    description: 'Restaurant menu QR code generator for cafes, bars, and hotels. Create a digital menu QR code or a QR code for a food menu so guests scan a table tent instead of a sticky paper card. Update items without reprinting.',
    heroHeading: 'Restaurant Menu QR Code Generator',
    heroSubheading: 'Create a restaurant menu QR code, a digital menu QR code, or a QR code for a food menu. Guests scan the table tent and open today’s card on their phone. Live page if prices move; PDF if the menu is stable.',
    fact: 'People search “QR code for food menu” and “digital menu QR code” when they are tired of sharing a laminated A3. The job is a phone-sized menu that you can update without a reprint — not a photograph of the paper card.',
    icon: Utensils,
    useCases: [
      { title: 'High-Traffic Table Tents', desc: 'Place highly durable codes firmly on every single table so guests can immediately begin browsing drinks and appetizers the second they sit down, completely eliminating waiter wait times.' },
      { title: 'Fast-Food Drive-Thrus', desc: 'Dramatically speed up your ordering queue by letting cars much further back in line view the complete menu early, ensuring they are totally ready to order when they reach the speaker.' },
      { title: 'Luxury Hotel Room Service', desc: 'Boutique hotels can permanently replace dirty, outdated paper menus with a sleek, branded QR code beautifully printed on the nightstand or directly on the TV welcome screen.' }
    ],
    benefits: [
      { title: 'Incredibly Hygienic Dining', desc: 'Completely eliminates the massive operational headache of requiring your busy waitstaff to meticulously sanitize physical, sticky menus between every single seating during rush hour.' },
      { title: 'Massive Cost Savings', desc: 'Never pay exorbitant fees for expensive menu reprints ever again just because ingredient prices changed, dishes were removed, or a minor typo was discovered.' },
      { title: 'Highly Dynamic Upselling', desc: 'Link the code directly to rich, interactive digital menus that aggressively highlight highly-profitable daily specials and high-margin add-ons with stunning photography.' }
    ],
    faq: [
      { q: 'How do I create a restaurant menu QR code?', a: 'Publish a live menu page or a public PDF, paste that URL in the generator on this page, scan-test at table distance, then print 4–5 cm matte tents labelled Scan for menu.' },
      { q: 'What is a digital menu QR code?', a: 'A digital menu QR code opens a phone-sized menu after the scan. Prefer a live HTML page if prices move. A PDF is fine if the card rarely changes. Do not encode a photograph of a laminated A3.' },
      { q: 'Can I make a QR code for a food menu?', a: 'Yes. This page is the QR code for food menu tool: cafe, dhaba, hotel, or bar. One job per square — do not mix UPI and the menu on the same code.' },
      { q: 'Do I need a special menu format?', a: 'No. A public PDF URL works. A live menu is better if dishes change. Private Google Drive links fail for guests.' },
      { q: 'Can I update items after printing?', a: 'Yes if the printed square points at a URL you control. Overwrite the file at the same URL, or edit a hosted menu. The tent stays.' },
      { q: 'Can guests order and pay through it?', a: 'Only if you link an ordering page you already have. This generator does not add a POS. We do not compete with GPay or PhonePe for UPI.' }
    ]
  },
  youtube: {
    type: 'youtube',
    tabType: 'url',
    title: 'Free YouTube QR Code Generator | Channel, Video & Playlist QR',
    description: 'Create a free YouTube QR code for a channel, a single video, or a playlist. Print it on merch, packaging, or a talk slide so people open YouTube instead of typing a watch URL.',
    heroHeading: 'Drive Instant, High-Intent Views to Your Videos',
    heroSubheading: 'Link static physical objects directly to your high-quality YouTube videos, educational tutorials, or massive channel page to drastically boost your digital engagement and subscriber count.',
    fact: 'Marketing studies prove that viewers retain an incredible 95% of a brand\'s message when they watch it in a high-quality video format, compared to a mere 10% when reading it in standard text.',
    icon: Youtube,
    useCases: [
      { title: 'Complex Product Tutorials', desc: 'Link directly to a comprehensive, high-definition how-to video straight from the physical product packaging to drastically reduce frustrating customer support calls and returns.' },
      { title: 'Immersive Real Estate Tours', desc: 'Allow busy house hunters to immediately take a stunning, 4K virtual video tour of the property by simply scanning the physical flyer they picked up at the open house.' },
      { title: 'Band & Artist Merchandise', desc: 'Independent musicians and creators can link their physical tour t-shirts, vinyl records, or posters directly to their latest big-budget music video or behind-the-scenes vlog.' }
    ],
    benefits: [
      { title: 'Flawless Native App Playback', desc: 'Smart routing ensures the link opens the video directly within the highly-optimized native YouTube app for a premium, uninterrupted viewing experience rather than a clunky mobile browser.' },
      { title: 'Dramatically Increased Subscribers', desc: 'Drive highly engaged, offline real-world audiences to your channel where they are far more likely to hit the subscribe button and become long-term, loyal viewers.' },
      { title: 'Incredibly Easy Sharing', desc: 'Completely bypasses the notoriously impossible task of asking users to manually type out long, random, case-sensitive YouTube video IDs into their mobile browsers.' }
    ],
    faq: [
      { q: 'Can I specifically link to a certain timestamp in the middle of the video?', a: 'Yes, absolutely! Just manually add "?t=XmYs" (e.g., ?t=2m30s) to the very end of your YouTube URL before pasting it into our generator.' },
      { q: 'Does this code guarantee opening the actual YouTube app?', a: 'Yes, modern iOS and Android smartphones are incredibly smart and will automatically route the generated link to open flawlessly within the YouTube app if it is currently installed.' },
      { q: 'Can I link to a full, multi-video playlist instead of just one video?', a: 'Absolutely, our system fully supports playlists! Just navigate to the playlist on YouTube, copy the share URL, and paste it directly into our generator.' }
    ]
  }
};

function mergeLandingPages(): Record<string, QRLandingContent> {
  const merged: Record<string, QRLandingContent> = {
    ...OTHER_GENERATOR_PAGES,
    ...FREE_GENERATOR_PAGES,
  };

  for (const [key, extra] of Object.entries(TOPIC_ARTICLES)) {
    const existing = merged[key];
    if (!existing) continue;
    const { extraFaq, ...rest } = extra;
    merged[key] = {
      ...existing,
      ...rest,
      faq: extraFaq ? [...existing.faq, ...extraFaq] : existing.faq,
    };
  }

  return merged;
}

export const qrLandingContent: Record<string, QRLandingContent> = mergeLandingPages();
