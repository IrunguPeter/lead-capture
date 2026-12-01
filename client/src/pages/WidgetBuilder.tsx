import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Copy, Maximize, X } from 'lucide-react';
import { sitesApi } from '../lib/api';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';

const THEMES = [
  { id: 'ink', name: 'Ink', primary: '#0a0a0a', accent: '#c5a058' },
  { id: 'gold', name: 'Gold', primary: '#c5a058', accent: '#0a0a0a' },
  { id: 'sand', name: 'Sand', primary: '#f7f5f0', accent: '#0a0a0a' },
];

export function WidgetBuilder() {
  const [sites, setSites] = useState<Array<any>>([]);
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [theme, setTheme] = useState('ink');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>('bottom-right');
  const [headline, setHeadline] = useState('Get in touch');
  const [subhead, setSubhead] = useState('We’ll get back to you within 24 hours.');
  const [cta, setCta] = useState('Send message');
  const [showPreview, setShowPreview] = useState(true);
  const [embedCode, setEmbedCode] = useState('');

  useEffect(() => {
    sitesApi.list().then((s) => { setSites(s); if (s[0]) setSelectedSite(s[0].id); });
  }, []);

  useEffect(() => {
    const site = sites.find((s) => s.id === selectedSite);
    if (site) {
      setEmbedCode(`<script defer src="${window.location.origin}/widget.js" data-widget="${site.widgetId}" data-theme="${theme}" data-position="${position}" data-headline="${encodeURIComponent(headline)}" data-subhead="${encodeURIComponent(subhead)}" data-cta="${encodeURIComponent(cta)}"></script>`);
    } else {
      setEmbedCode('');
    }
  }, [sites, selectedSite, theme, position, headline, subhead, cta]);

  const themeObj = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <section className="pt-22 pb-32 px-6">
      <div className="container max-w-5xl">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="font-display font-light text-[2rem] tracking-tighter uppercase mb-1">
              Widget builder
            </h2>
            <p className="text-sm text-slate">Design your embeddable lead capture widget.</p>
          </div>
          <Link to="/sites" className="btn--ghost">Manage sites</Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6">
              <h3 className="font-display font-light text-lg tracking-tighter uppercase mb-4">Select site</h3>
              <div className="space-y-3">
                {sites.length === 0 ? (
                  <p className="text-[10px] text-slate">No sites yet. <Link to="/sites" className="text-gold hover:underline">Add one →</Link></p>
                ) : (
                  sites.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedSite(s.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-none border text-left transition-colors ${selectedSite === s.id ? 'border-gold bg-gold/5' : 'border-slate/20 hover:border-ink'}`}
                    >
                      <div className="flex-1">
                        <div className="font-display font-light text-sm tracking-tighter uppercase">{s.name}</div>
                        <div className="text-[10px] text-slate">{s.domain}</div>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-ink" />
                    </button>
                  ))
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-display font-light text-lg tracking-tighter uppercase mb-4">Theme</h3>
              <div className="flex gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`flex-1 h-12 rounded-none border transition-colors ${theme === t.id ? `border-gold bg-gold/10` : 'border-slate/20 hover:border-ink'}`}
                    style={{ backgroundColor: theme === t.id ? t.primary : 'transparent' }}
                  >
                    <span className={`text-[10px] font-body uppercase tracking-widest ${theme === t.id ? 'text-ink' : 'text-slate'}`}>{t.name}</span>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-display font-light text-lg tracking-tighter uppercase mb-4">Position</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setPosition('bottom-right')}
                  className={`flex-1 h-12 rounded-none border transition-colors ${position === 'bottom-right' ? 'border-gold bg-gold/10' : 'border-slate/20 hover:border-ink'}`}
                >
                  <span className="text-[10px] font-body uppercase tracking-widest">Bottom right</span>
                </button>
                <button
                  onClick={() => setPosition('bottom-left')}
                  className={`flex-1 h-12 rounded-none border transition-colors ${position === 'bottom-left' ? 'border-gold bg-gold/10' : 'border-slate/20 hover:border-ink'}`}
                >
                  <span className="text-[10px] font-body uppercase tracking-widest">Bottom left</span>
                </button>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-display font-light text-lg tracking-tighter uppercase mb-4">Copy</h3>
              <div className="space-y-3">
                <Input label="Headline" value={headline} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHeadline(e.target.value)} />
                <Input label="Subhead" value={subhead} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSubhead(e.target.value)} />
                <Input label="Button text" value={cta} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCta(e.target.value)} />
              </div>
            </Card>
          </div>

          {/* Preview */}
          <div className="lg:col-span-8">
            <Card className="p-0 h-[600px] flex flex-col">
              <div className="p-4 border-b border-slate/20 flex items-center justify-between">
                <span className="text-[10px] font-body uppercase tracking-widest text-slate">Live preview</span>
                <div className="flex gap-2">
                  <button onClick={() => setShowPreview(!showPreview)} className="text-[10px] font-body uppercase tracking-widest text-slate hover:text-ink">
                    {showPreview ? 'Hide' : 'Show'}
                  </button>
                  <button className="text-[10px] font-body uppercase tracking-widest text-slate hover:text-ink">
                    <Maximize size={14} strokeWidth={2} />
                  </button>
                </div>
              </div>
              <div className="flex-1 relative bg-bone overflow-hidden">
                {showPreview ? (
                  <WidgetPreview theme={themeObj} position={position} headline={headline} subhead={subhead} cta={cta} />
                ) : null}
              </div>
            </Card>
          </div>

          {/* Embed code */}
          {selectedSite && (
            <div className="lg:col-span-4">
              <Card className="p-6">
                <h3 className="font-display font-light text-lg tracking-tighter uppercase mb-4">Embed code</h3>
                <p className="text-[10px] font-body uppercase tracking-widest text-slate mb-4">Paste this before your closing </p>
                <div className="relative mb-4">
                  <textarea
                    className="w-full h-24 text-xs font-mono text-ink bg-bone border border-slate/20 p-3 resize-none"
                    readOnly
                    value={embedCode}
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(embedCode);
                    }}
                    className="absolute right-2 top-2 text-[10px] font-body uppercase tracking-widest text-gold hover:text-gold-dark"
                  >
                    <Copy size={14} strokeWidth={2} /> Copy
                  </button>
                </div>
                <p className="text-[10px] text-slate leading-relaxed">
                  Add this script to your website. The widget will appear in the {position} corner.
                </p>
              </Card>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// Preview component - renders the widget as it would appear on a customer's site
function WidgetPreview({ theme, position, headline, subhead, cta }: any) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`flex items-end h-full p-6 ${position === 'bottom-right' ? 'justify-end' : 'justify-start'}`}>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-soft transition-all hover:scale-105 ${theme.primary === '#0a0a0a' ? 'bg-ink text-paper' : 'bg-gold text-ink'} border border-ink`}
        aria-label="Open chat"
      >
        <Mail size={20} strokeWidth={2.5} />
      </button>

      {/* Widget panel */}
      {open && (
        <div className={`absolute bottom-0 ${position === 'bottom-right' ? 'right-0' : 'left-0'} w-72 bg-paper border border-ink shadow-soft rounded-t-none rounded-b-none overflow-hidden flex flex-col`}>
          <div className="p-4 border-b border-ink flex items-center justify-between">
            <div>
              <h3 className="font-display font-light text-sm tracking-tighter uppercase">{headline}</h3>
              <p className="text-[10px] text-slate">{subhead}</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-[10px] font-body uppercase tracking-widest text-slate hover:text-ink">
              <X size={16} strokeWidth={2} />
            </button>
          </div>

          <form className="p-4 space-y-3" onSubmit={(e) => {
            e.preventDefault();
            alert('Lead submitted! (demo)');
            setOpen(false);
          }}>
            <div className="space-y-1">
              <label className="text-[10px] font-body uppercase tracking-widest text-slate block">Full name</label>
              <input className="w-full border border-slate/30 bg-paper text-ink text-sm py-2.5 px-3 focus:border-gold focus:ring-1 focus:ring-gold" type="text" required placeholder="Jane Doe" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-body uppercase tracking-widest text-slate block">Email</label>
              <input className="w-full border border-slate/30 bg-paper text-ink text-sm py-2.5 px-3 focus:border-gold focus:ring-1 focus:ring-gold" type="email" required placeholder="jane@example.com" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-body uppercase tracking-widest text-slate block">Phone (optional)</label>
              <input className="w-full border border-slate/30 bg-paper text-ink text-sm py-2.5 px-3 focus:border-gold focus:ring-1 focus:ring-gold" type="tel" placeholder="0712345678" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-body uppercase tracking-widest text-slate block">Message</label>
              <textarea className="w-full border border-slate/30 bg-paper text-ink text-sm py-2.5 px-3 focus:border-gold focus:ring-1 focus:ring-gold" rows={3} placeholder="How can we help?" required />
            </div>
            <button type="submit" className={`w-full py-3 uppercase tracking-widest font-body text-xs transition-all active:scale-[0.97] ${theme.primary === '#0a0a0a' ? 'bg-ink text-paper border border-ink' : 'bg-gold text-ink border border-gold'}`}>
              {cta}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
