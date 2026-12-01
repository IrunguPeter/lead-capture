import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sparkles } from 'lucide-react';
const links = [{ to: '/', label: 'Overview' }, { to: '/leads', label: 'Leads' }, { to: '/sites', label: 'Sites' }, { to: '/widget', label: 'Widget builder' }];
export function Navbar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const isActive = (to: string) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
  return <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-xl"><div className="container flex h-[76px] items-center justify-between">
    <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-gold shadow-soft"><Sparkles size={16} strokeWidth={1.8} /></span><span className="font-display text-[1.05rem] font-semibold tracking-[-0.06em]">LEAD<span className="text-gold">CAPTURE</span><span className="ml-1.5 align-top font-body text-[8px] font-semibold tracking-[.18em] text-slate">OS</span></span></Link>
    <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">{links.map(link => <Link key={link.to} to={link.to} className={`nav-link ${isActive(link.to) ? 'nav-link--active' : ''}`}>{isActive(link.to) && <span className="status-dot" />}{link.label}</Link>)}</nav>
    <Link to="/widget" className="btn btn--gold hidden !px-5 !py-3 text-[10px] md:inline-flex">Build a widget <span aria-hidden>↗</span></Link>
    <button className="md:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X size={22} /> : <Menu size={22} />}</button>
  </div>{open && <nav className="border-t border-ink/10 bg-paper px-6 py-4 md:hidden" aria-label="Mobile navigation">{links.map(link => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className={`flex items-center gap-2 border-b border-ink/5 py-4 text-sm ${isActive(link.to) ? 'font-semibold text-ink' : 'text-slate'}`}>{isActive(link.to) && <span className="status-dot" />}{link.label}</Link>)}</nav>}</header>;
}
