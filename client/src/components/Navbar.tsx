import { Link, useLocation } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Leads' },
  { to: '/sites', label: 'Sites' },
  { to: '/widget', label: 'Widget Builder' },
];

export function Navbar() {
  const location = useLocation();
  const isActive = (to: string) => location.pathname === to || (to === '/' && location.pathname === '/');

  return (
    <header className="sticky top-0 z-40 border-b border-slate/20 bg-paper/95 backdrop-blur-md">
      <div className="container flex items-center justify-between py-5">
        <Link to="/" className="font-display font-semibold text-[1.1rem] tracking-tighter uppercase letter-spacing-tighter">
          LEAD<span style={{ color: '#c5a058' }}>CAPTURE</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-xs font-body uppercase tracking-widest text-slate">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`transition-colors hover:text-ink ${isActive(l.to) ? 'text-ink font-medium' : ''}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <Link to="/widget" className="btn--ghost px-6 py-2.5 text-xs">
          Build widget
        </Link>
      </div>
    </header>
  );
}
