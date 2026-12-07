export const brand = {
  name: 'LINEFOX',
  logo: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-7V1m0dgkzBpe6EkLjLviBGuMMa7s3K.png',
  phone: '+94759749532',
  email: 'linefoxinfo@gmail.com',
  whatsapp: 'https://wa.me/94759749532',
} as const

export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn'
/** [file 0-7 (a-h), rank 0-7 (1-8)] */
export type Square = [number, number]

export type Service = {
  id: string
  name: string
  short: string
  description: string
  piece: PieceType
  pieceName: string
  trait: string
  heroLine: string
  focus: string[]
  square: Square
  image: string
}

export const services: Service[] = [
  {
    id: 'digital-marketing', name: 'Digital Marketing', short: 'Marketing, advertising, SEO & content',
    description: 'Marketing, advertising, SEO and content to help your business show up online.',
    piece: 'king', pieceName: 'The King', trait: 'Everything protects the brand.',
    heroLine: 'Put your brand in front of the right people. From search and advertising to content, we build a clear path from first impression to meaningful action.',
    focus: ['Strategy', 'SEO', 'Campaigns'], square: [4, 1], image: '/chess-hero.png',
  },
  {
    id: 'social-media', name: 'Social Media Management', short: 'Make your presence count',
    description: 'Planning, creative content and consistent management that turn your social presence into a place people want to follow.',
    piece: 'queen', pieceName: 'The Queen', trait: 'Reach in every direction.',
    heroLine: 'Turn your social presence into a place people want to follow. We bring planning, creative content and consistent management together around your brand.',
    focus: ['Content', 'Community', 'Creative'], square: [3, 3], image: '/chess-queen.webp',
  },
  {
    id: 'web-development', name: 'Web Design & Development', short: 'Websites, web apps & dashboards',
    description: 'Websites, web apps and dashboards made for your business.',
    piece: 'knight', pieceName: 'The Knight', trait: 'Leap over obstacles.',
    heroLine: 'Make every visit count with a digital experience built for your business. From websites to web apps and dashboards, we bring your ideas to life online.',
    focus: ['Websites', 'Web Apps', 'Dashboards'], square: [5, 2], image: '/chess-knight.webp',
  },
  {
    id: 'consulting', name: 'Consulting', short: 'A fresh perspective',
    description: 'We work with you to understand your goals, explore the possibilities and shape a practical direction.',
    piece: 'bishop', pieceName: 'The Bishop', trait: 'See the angles others miss.',
    heroLine: 'Find clarity in your next move. We work with you to understand your goals, explore the possibilities and shape a practical direction for your business.',
    focus: ['Discovery', 'Direction', 'Planning'], square: [2, 2], image: '/chess-bishop.webp',
  },
  {
    id: 'logo-design', name: 'Logo Design', short: 'An identity that feels like you',
    description: 'Thoughtful logo designs that bring your personality into focus.',
    piece: 'rook', pieceName: 'The Rook', trait: 'A strong identity is your castle.',
    heroLine: 'Give your brand a mark worth remembering. We create thoughtful logo designs that bring your personality into focus and help you show up with confidence.',
    focus: ['Identity', 'Logo', 'Brand Expression'], square: [7, 2], image: '/chess-rook.webp',
  },
  {
    id: 'ai-solutions', name: 'AI Solutions', short: 'Agents, chatbots & automation',
    description: 'AI agents, chatbots and automation for your business.',
    piece: 'pawn', pieceName: 'The Promoted Pawn', trait: 'Small steps, promoted to power.',
    heroLine: 'Make room for smarter ways of working. Explore AI agents, chatbots and automation designed around the tasks and conversations that matter to your business.',
    focus: ['AI Agents', 'Chatbots', 'Automation'], square: [4, 4], image: '/chess-pawn.webp',
  },
  {
    id: 'iot-solutions', name: 'IoT Solutions', short: 'Devices, sensors & monitoring',
    description: 'Smart devices, sensors and monitoring solutions for your business.',
    piece: 'pawn', pieceName: 'The Pawn Chain', trait: 'Connected, every one of them.',
    heroLine: 'Bring the physical and digital worlds closer together. We explore connected devices, sensors and monitoring solutions for the way your business works.',
    focus: ['Connected Devices', 'Sensors', 'Monitoring'], square: [1, 3], image: '/chess-team.webp',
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
  { id: 'audience', goal: 'Grow my audience', name: 'The Spotlight Opening', notation: '1. d4', summary: 'Build a following that sticks around. Consistent, creative social content backed by campaigns that put you in front of new people.', services: ['social-media', 'digital-marketing'] },
  { id: 'launch', goal: 'Launch a new brand', name: 'The Identity Defence', notation: '1. Nf3', summary: 'Start strong. A mark people remember, a website that tells your story and a social presence ready on day one.', services: ['logo-design', 'web-development', 'social-media'] },
  { id: 'automate', goal: 'Work smarter', name: 'The Automation Gambit', notation: '1. c4', summary: 'Let the busywork play itself. AI agents, chatbots and connected devices that save time and surface what matters.', services: ['ai-solutions', 'iot-solutions', 'consulting'] },
  { id: 'unsure', goal: 'Not sure yet', name: 'The Consultation', notation: '1. …', summary: 'Every great game starts by reading the board. We will look at where you are and map the moves that make sense.', services: ['consulting'] },
] as const

export type Project = { title: string; category: string; image: string; description: string; url?: string }
export const projects: Project[] = []
