import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Download } from 'lucide-react';
import { leadsApi } from '../lib/api';
import { formatDate } from '../lib/format';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function Leads() {
  const [leads, setLeads] = useState<Array<any>>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    load();
  }, [q, offset]);

  const load = async () => {
    setLoading(true);
    const data = await leadsApi.list({ q: q || undefined, limit: 20, offset });
    setLeads(data.leads);
    setTotal(data.total);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this lead?')) return;
    await leadsApi.delete(id);
    setLeads(leads.filter((l) => l.id !== id));
    setTotal(total - 1);
  };

  const handleExport = async () => {
    const res = await leadsApi.export();
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="pt-22 pb-32 px-6">
      <div className="container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display font-light text-[2rem] md:text-[2.5rem] leading-tight mb-1 tracking-tighter uppercase">
              Leads
            </h2>
            <p className="font-body text-sm text-slate">{total} captured</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Input
              placeholder="Search name, email, phone…"
              value={q}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)}
              className="w-full sm:w-64"
              leftIcon={<Search size={14} strokeWidth={2} />}
            />
            <Button variant="gold" onClick={handleExport}>
              <Download size={16} strokeWidth={2} /> Export CSV
            </Button>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate/10">
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Name</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Email</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Phone</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Source</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Time</th>
                  <th className="py-4 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate">Loading…</td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate">
                      No leads found.
                    </td>
                  </tr>
                ) : (
                  leads.map((l) => (
                    <tr key={l.id} className="border-b border-slate/10 hover:bg-bone transition-colors group">
                      <td className="py-4 pl-4">
                        <div className="font-display font-light text-sm tracking-tighter uppercase">{l.name}</div>
                      </td>
                      <td className="py-4 pl-4 text-sm text-ink">{l.email}</td>
                      <td className="py-4 pl-4 text-sm text-slate">{l.phone || '—'}</td>
                      <td className="py-4 pl-4 text-sm text-slate">
                        {l.sourceUrl ? (() => { try { return new URL(l.sourceUrl).hostname; } catch { return 'Direct'; } })() : '—'}
                      </td>
                      <td className="py-4 pl-4 text-sm text-slate">{formatDate(l.createdAt)}</td>
                      <td className="py-4 pl-4">
                        <div className="flex gap-2">
                          <Link to={`/leads/${l.id}`} className="text-[10px] font-body uppercase tracking-widest text-gold hover:text-gold-dark">
                            View
                          </Link>
                          <button
                            onClick={() => handleDelete(l.id)}
                            className="text-[10px] font-body uppercase tracking-widest text-slate hover:text-ink"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {total > 20 && (
            <div className="border-t border-slate/10 p-4 flex items-center justify-between">
              <span className="text-[10px] font-body uppercase tracking-widest text-slate">
                Showing {Math.min(offset + 20, total)} of {total}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  disabled={offset === 0}
                  onClick={() => setOffset(Math.max(0, offset - 20))}
                >
                  Prev
                </Button>
                <Button
                  variant="ghost"
                  disabled={offset + 20 >= total}
                  onClick={() => setOffset(offset + 20)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
