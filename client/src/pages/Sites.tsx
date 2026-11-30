import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy } from 'lucide-react';
import { sitesApi } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';

export function Sites() {
  const [sites, setSites] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    sitesApi.list().then((s) => { setSites(s); setLoading(false); });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const site = await sitesApi.create({ name, domain });
      setSites([site, ...sites]);
      setName('');
      setDomain('');
    } catch (err) {
      alert('Failed to create site.');
    } finally {
      setCreating(false);
    }
  };

  const embedCode = (widgetId: string) => `<script defer src="${window.location.origin}/widget.js" data-widget="${widgetId}"></script>`;

  if (loading) {
    return (
      <section className="pt-22 pb-32 px-6">
        <div className="container max-w-md mx-auto text-center">
          <p className="font-body text-sm text-slate">Loading…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-22 pb-32 px-6">
      <div className="container max-w-3xl">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="font-display font-light text-[2rem] tracking-tighter uppercase mb-1">
              Sites
            </h2>
            <p className="text-sm text-slate">Register websites to capture leads.</p>
          </div>
          <Link to="/widget" className="btn--gold">Build widget</Link>
        </div>

        <Card className="p-6 mb-10">
          <h3 className="font-display font-light text-lg tracking-tighter uppercase mb-4">Register a new site</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <Input
              placeholder="Site name (e.g. Acme Corp)"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              required
            />
            <Input
              placeholder="Domain (e.g. acme.com)"
              value={domain}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDomain(e.target.value)}
              required
            />
            <Button type="submit" variant="gold" disabled={creating}>
              {creating ? 'Creating…' : 'Add site'}
            </Button>
          </form>
        </Card>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate/10">
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Site</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Domain</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Widget ID</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Created</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sites.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate">No sites yet.</td>
                  </tr>
                ) : (
                  sites.map((s) => (
                    <tr key={s.id} className="border-b border-slate/10 hover:bg-bone transition-colors">
                      <td className="py-4 pl-4">
                        <div className="font-display font-light text-sm tracking-tighter uppercase">{s.name}</div>
                      </td>
                      <td className="py-4 pl-4 text-sm text-slate">{s.domain}</td>
                      <td className="py-4 pl-4 text-sm font-mono text-ink truncate max-w-[150px]">{s.widgetId}</td>
                      <td className="py-4 pl-4 text-sm text-slate">{new Date(s.createdAt).toLocaleDateString()}</td>
                      <td className="py-4 pl-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(embedCode(s.widgetId));
                            }}
                            className="text-[10px] font-body uppercase tracking-widest text-gold hover:text-gold-dark flex items-center gap-1"
                          >
                            <Copy size={14} strokeWidth={2} /> Copy embed
                          </button>
                          <Link to={`/widget?id=${s.id}`} className="text-[10px] font-body uppercase tracking-widest text-slate hover:text-ink">
                            Design
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
