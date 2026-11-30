type StatCardProps = {
  label: string;
  value: string | number;
  delta?: string;
  icon: React.ReactNode;
};

export function StatCard({ label, value, delta, icon }: StatCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-[10px] font-body uppercase tracking-widest text-slate">{label}</span>
        </div>
        {delta && (
          <span className={`text-[10px] font-body uppercase tracking-widest ${delta.startsWith('-') ? 'text-red-600' : 'text-gold'}`}>
            {delta}
          </span>
        )}
      </div>
      <div className="font-display font-light text-[2.5rem] leading-none mb-1">{value}</div>
    </div>
  );
}
