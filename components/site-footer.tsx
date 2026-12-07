import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { brand } from '@/lib/site'

export function SiteFooter() {
  return <>
    <footer className="footer">
      <div className="shell footer-big" aria-hidden="true">CHECK<em>MATE.</em></div>
      <div className="shell footer-main">
        <a href="#home" className="brand-lockup"><img src={brand.logo} alt="" width="54" height="54" /><span>LINEFOX<small>DIGITAL MARKETING AGENCY</small></span></a>
        <p>Grow your brand online — one smart move at a time.</p>
        <nav aria-label="Footer navigation"><a href="#home">Board</a><a href="#services">Services</a><a href="#process">Game Plan</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
        <div className="footer-contact"><a href={`tel:${brand.phone}`}>{brand.phone}</a><a href={`mailto:${brand.email}`}>{brand.email} <ArrowUpRight size={14} /></a></div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} LINEFOX. All rights reserved.</span>
        <span>Developed by <a className="developer-credit" href="https://sancoresystems.com" target="_blank" rel="noopener noreferrer">SanCore Systems Pvt. Ltd</a></span>
        <a href="#home">BACK TO TOP ↑</a>
      </div>
    </footer>
    <a className="floating-whatsapp" href={brand.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Talk to LINEFOX on WhatsApp"><MessageCircle size={22} /></a>
  </>
}
