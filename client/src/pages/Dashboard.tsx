import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Mail, Phone, Clock } from 'lucide-react';
import { statsApi, leadsApi } from '../lib/api';
import { formatDate } from '../lib/format';
import { StatCard } from '../components/StatCard';

export function Dashboard() {
  const [stats, setStats] = useState<{ total: number; today: number; thisWeek: number; daily: Array<{ day: string; c: number }> }>({ total: 0, today: 0, thisWeek: 0, daily: [] });
  const [recentLeads, setRecentLeads] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [s, l] = await Promise.all([statsApi.get(), leadsApi.list({ limit: 6 })]);
      setStats(s);
      setRecentLeads(l.leads);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <section className="pt-22 pb-32 px-6">
        <div className="container max-w-3xl text-center">
          <p className="font-body text-sm text-slate">Loading…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-22 pb-32 px-6">
      <div className="container">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="font-display font-light text-[2rem] md:text-[2.5rem] leading-tight mb-1 tracking-tighter uppercase">
              Dashboard
            </h2>
            <p className="font-body text-sm text-slate">Your leads at a glance.</p>
          </div>
          <Link to="/sites" className="btn--ghost px-6 py-2.5 text-xs">
            Manage sites
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-12">
          <StatCard label="Total leads" value={stats.total} icon={<Truck size={18} strokeWidth={2} />} />
          <StatCard label="Today" value={stats.today} delta="+12%" icon={<Mail size={18} strokeWidth={2} />} />
          <StatCard label="This week" value={stats.thisWeek} delta="+8%" icon={<Phone size={18} strokeWidth={2} />} />
          <StatCard label="Conversion rate" value="3.2%" icon={<Clock size={18} strokeWidth={2} />} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-light text-lg tracking-tighter uppercase">Recent leads</h3>
              <Link to="/leads" className="text-[10px] font-body uppercase tracking-widest text-gold hover:text-gold-dark">
                View all →
              </Link>
            </div>
            <div className="overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate/10">
                    <th className="py-3 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Name</th>
                    <th className="py-3 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Email</th>
                    <th className="py-3 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Source</th>
                    <th className="py-3 pl-4 text-[10px] font-body uppercase tracking-widest text-slate">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-slate">No leads yet.</td>
                    </tr>
                  ) : (
                    recentLeads.map((l) => (
                      <tr key={l.id} className="border-b border-slate/10 hover:bg-bone transition-colors">
                        <td className="py-3 pl-4">
                          <div className="font-display font-light text-sm tracking-tighter uppercase">{l.name}</div>
                        </td>
                        <td className="py-3 pl-4 text-sm text-slate">{l.email}</td>
                        <td className="py-3 pl-4 text-sm text-slate">
                          {l.sourceUrl ? new URL(l.sourceUrl).hostname : '—'}
                        </td>
                        <td className="py-3 pl-4 text-sm text-slate">{formatDate(l.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-1 card p-6">
            <h3 className="font-display font-light text-lg tracking-tighter uppercase mb-6">Activity</h3>
            <div className="space-y-4">
              {stats.daily.map((d) => (
                <div key={d.day} className="flex items-center gap-3">
                  <span className="w-20 text-[10px] font-body uppercase tracking-widest text-slate">{new Date(d.day).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  <div className="flex-1 h-2 bg-slate/10 rounded-none overflow-hidden">
                    <div className="h-full bg-gold" style={{ width: `${Math.max(20, (d.c / Math.max(1, ...stats.daily.map((x) => x.c)))) * 100}%` }} />
                  </div>
                  <span className="w-8 text-right text-[10px] font-mono text-ink">{d.c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
