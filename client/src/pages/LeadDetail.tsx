import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Trash2 } from 'lucide-react';
import { leadsApi } from '../lib/api';
import { formatDate } from '../lib/format';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export function LeadDetail() {
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadsApi.get(id!).then((l) => { setLead(l); setLoading(false); });
  }, [id]);

  if (loading) {
    return (
      <section className="pt-22 pb-32 px-6">
        <div className="container max-w-md mx-auto text-center">
          <p className="font-body text-sm text-slate">Loading…</p>
        </div>
      </section>
    );
  }

  if (!lead) {
    return (
      <section className="pt-22 pb-32 px-6">
        <div className="container max-w-md mx-auto text-center">
          <h2 className="font-display font-light text-[2rem] tracking-tighter uppercase mb-4">Not found</h2>
          <Link to="/leads" className="btn--ghost">Back to leads</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-22 pb-32 px-6">
      <div className="container max-w-md mx-auto">
        <Link to="/leads" className="inline-flex items-center gap-2 text-[10px] font-body uppercase tracking-widest text-gold hover:text-gold-dark mb-8">
          ← Back to leads
        </Link>

        <Card className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="font-display font-light text-[2rem] leading-tight mb-1 tracking-tighter uppercase">
                {lead.name}
              </h2>
              <p className="text-sm text-slate">{lead.email}</p>
            </div>
            <span className="text-[10px] font-body uppercase tracking-widest text-slate border border-slate/20 px-3 py-1 rounded-none">
              {new Date(lead.createdAt).toLocaleDateString()}
            </span>
          </div>

          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full border border-ink flex items-center justify-center">
                <Mail size={14} strokeWidth={2} />
              </div>
              <div className="font-body text-sm">{lead.email}</div>
            </div>
            {lead.phone && (
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full border border-ink flex items-center justify-center">
                  <Phone size={14} strokeWidth={2} />
                </div>
                <a href={`tel:${lead.phone}`} className="font-body text-sm text-gold hover:underline">
                  {lead.phone}
                </a>
              </div>
            )}
            {lead.sourceUrl && (
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full border border-ink flex items-center justify-center">
                  <MapPin size={14} strokeWidth={2} />
                </div>
                <a href={lead.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-body text-sm text-gold hover:underline truncate max-w-[200px]">
                  {lead.sourceUrl}
                </a>
              </div>
            )}
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full border border-ink flex items-center justify-center">
                <Clock size={14} strokeWidth={2} />
              </div>
              <div className="font-body text-sm text-slate">{formatDate(lead.createdAt)}</div>
            </div>
            {lead.message && (
              <div className="pt-4 border-t border-slate/10">
                <span className="text-[10px] font-body uppercase tracking-widest text-slate block mb-2">Message</span>
                <p className="font-body text-sm text-slate leading-relaxed">{lead.message}</p>
              </div>
            )}
          </div>

          <div className="mt-8 flex gap-3">
            <Button
              onClick={() => {
                if (window.confirm('Delete this lead?')) {
                  leadsApi.delete(lead.id).then(() => window.location.href = '/leads');
                }
              }}
              className="flex-1 btn--ghost text-center"
            >
              <Trash2 size={16} strokeWidth={2} /> Delete
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}
