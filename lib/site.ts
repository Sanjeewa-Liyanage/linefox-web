export const siteUrl = 'https://linefoxtec.com'

export const brand = {
  name: 'LINEFOX',
  logo: '/logo.png',
  phone: '+94759749532',
  email: 'linefoxinfo@gmail.com',
  whatsapp: 'https://wa.me/94759749532',
} as const

export const seo = {
  title: 'LINEFOX | Digital Marketing, Web Development, AI & IoT',
  description: 'LINEFOX is a digital agency for branding, SEO, social media and ads, web design and software development, AI agents and automation, and IoT solutions.',
  /** Other ways people type the name when searching. */
  alternateNames: ['Line Fox', 'LineFox Tec', 'linefoxtec.com'],
}

export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn'
/** [file 0-7 (a-h), rank 0-7 (1-8)] */
export type Square = [number, number]

export type SubService = { name: string; description: string }

export type Service = {
  id: string
  name: string
  /** Full heading shown when the service panel is open. */
  pageTitle: string
  short: string
  description: string
  piece: PieceType
  pieceName: string
  trait: string
  heroLine: string
  focus: string[]
  square: Square
  image: string
  /** What the service includes, listed in its panel. */
  includes: SubService[]
}

export const services: Service[] = [
  {
    id: 'digital-marketing', name: 'Digital Marketing', pageTitle: 'Digital Marketing', short: 'Marketing, advertising, SEO & content',
    description: 'Marketing, advertising, SEO and content to help your business show up online.',
    piece: 'king', pieceName: 'The King', trait: 'Everything protects the brand.',
    heroLine: 'Put your brand in front of the right people. From search and advertising to content, we build a clear path from first impression to meaningful action.',
    focus: ['Marketing', 'Advertising', 'SEO', 'Content'], square: [4, 1], image: '/chess-hero.png',
    includes: [
      { name: 'Branding', description: 'A clear, consistent look, voice and message, so people recognise your business wherever they find it.' },
      { name: 'Social Media Management', description: 'Planning, creative posts and regular publishing that keep your pages active and worth following.' },
      { name: 'SEO Management', description: 'Keyword research, on-page improvements and content that help customers find you on search engines.' },
      { name: 'Consulting', description: 'Practical advice on your market, goals and budget, turned into a marketing plan you can act on.' },
      { name: 'Logo Design', description: 'An original logo that captures your personality and works on screens, print and signage.' },
      { name: 'Email Marketing', description: 'Newsletters, offers and follow-up emails that keep you in touch with leads and customers.' },
      { name: 'Meta & Google Ads Campaigns', description: 'Targeted ads on Facebook, Instagram and Google, set up, monitored and refined around your budget.' },
    ],
  },
  {
    id: 'web-development', name: 'Web Development', pageTitle: 'Web Design & Software Development', short: 'Websites, web apps & dashboards',
    description: 'Websites, web apps and dashboards made for your business.',
    piece: 'knight', pieceName: 'The Knight', trait: 'Leap over obstacles.',
    heroLine: 'Make every visit count with a digital experience built for your business. From websites to web apps and dashboards, we bring your ideas to life online.',
    focus: ['Websites', 'Web Apps', 'Dashboards'], square: [5, 2], image: '/chess-knight.webp',
    includes: [
      { name: 'Business Website Design', description: 'Modern, mobile-friendly websites that present your business clearly and make it easy to get in touch.' },
      { name: 'E-commerce Websites', description: 'Online stores with product listings, a cart and checkout, so customers can buy from you at any time.' },
      { name: 'Web Applications', description: 'Portals, booking systems and other browser-based tools built around how your customers and team work.' },
      { name: 'Custom Software Development', description: 'Software designed for your own processes when off-the-shelf products are not the right fit.' },
      { name: 'Dashboards & Admin Panels', description: 'Your key data, reports and day-to-day controls brought together in one easy-to-read place.' },
      { name: 'Maintenance & Support', description: 'Updates, fixes and improvements that keep your website or software running smoothly after launch.' },
    ],
  },
  {
    id: 'ai-solutions', name: 'AI Solutions', pageTitle: 'AI & Automation', short: 'AI agents, chatbots & automation',
    description: 'AI agents, chatbots and automation for your business.',
    piece: 'pawn', pieceName: 'The Promoted Pawn', trait: 'Small steps, promoted to power.',
    heroLine: 'Make room for smarter ways of working. Explore AI agents, chatbots and automation designed around the tasks and conversations that matter to your business.',
    focus: ['AI Agents', 'Chatbots', 'Automation'], square: [4, 4], image: '/chess-pawn.webp',
    includes: [
      { name: 'AI Agents', description: 'Assistants and chatbots that answer questions, handle routine tasks and support your team.' },
      { name: 'Cloud API', description: 'Cloud API integrations that connect your apps and messaging, so information moves automatically.' },
      { name: 'OpenAI API', description: 'OpenAI models built into your website, app or workflow for chat, content and working with documents.' },
    ],
  },
  {
    id: 'iot-solutions', name: 'IoT Solutions', pageTitle: 'IoT & Hardware', short: 'Smart devices, sensors & monitoring',
    description: 'Smart devices, sensors and monitoring solutions for your business.',
    piece: 'pawn', pieceName: 'The Pawn Chain', trait: 'Connected, every one of them.',
    heroLine: 'Bring the physical and digital worlds closer together. We explore connected devices, sensors and monitoring solutions for the way your business works.',
    focus: ['Smart Devices', 'Sensors', 'Monitoring'], square: [1, 3], image: '/chess-team.webp',
    includes: [
      { name: 'Smart Devices', description: 'Connected hardware you can control and automate from your phone or computer.' },
      { name: 'Sensors', description: 'Sensors that capture readings such as temperature, motion or energy use, chosen for your site.' },
      { name: 'Monitoring', description: 'Live readings and alerts in one place, so you can spot a problem and act on it early.' },
    ],
  },
]

/** Non-interactive opponent pieces that make the board feel like a live game. */
export const opponents: { piece: PieceType; square: Square }[] = [
  { piece: 'king', square: [4, 7] },
  { piece: 'rook', square: [0, 7] },
  { piece: 'knight', square: [6, 7] },
  { piece: 'bishop', square: [2, 6] },
  { piece: 'pawn', square: [5, 6] },
  { piece: 'pawn', square: [6, 5] },
  { piece: 'pawn', square: [2, 5] },
  { piece: 'pawn', square: [7, 6] },
]

export const openings = [
  { id: 'found', goal: 'Get found online', name: 'The Search Gambit', notation: '1. e4', summary: 'Lead with visibility. We pair search, ads and content with a site built to convert, so the people looking for you actually find you.', services: ['digital-marketing', 'web-development'] },
  { id: 'audience', goal: 'Grow my audience', name: 'The Spotlight Opening', notation: '1. d4', summary: 'Build a following that sticks around. Consistent, creative social content backed by campaigns that put you in front of new people.', services: ['digital-marketing'] },
  { id: 'launch', goal: 'Launch a new brand', name: 'The Identity Defence', notation: '1. Nf3', summary: 'Start strong. A mark people remember, a website that tells your story and a social presence ready on day one.', services: ['digital-marketing', 'web-development'] },
  { id: 'automate', goal: 'Work smarter', name: 'The Automation Gambit', notation: '1. c4', summary: 'Let the busywork play itself. AI agents, chatbots and connected devices that save time and surface what matters.', services: ['ai-solutions', 'iot-solutions'] },
  { id: 'unsure', goal: 'Not sure yet', name: 'The Consultation', notation: '1. …', summary: 'Every great game starts by reading the board. We will look at where you are and map the moves that make sense.', services: ['digital-marketing'] },
] as const

export type Project = { title: string; category: string; image: string; description: string; url?: string }
export const projects: Project[] = []
