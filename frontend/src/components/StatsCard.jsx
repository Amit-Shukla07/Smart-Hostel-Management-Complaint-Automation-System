const StatsCard = ({ icon, label, value, color, delay = 0 }) => {
  const colorMap = {
    indigo: { bg: 'from-indigo-500 to-indigo-600', shadow: 'shadow-indigo-500/10' },
    amber:  { bg: 'from-amber-500 to-amber-600',  shadow: 'shadow-amber-500/10' },
    blue:   { bg: 'from-blue-500 to-blue-600',    shadow: 'shadow-blue-500/10' },
    green:  { bg: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/10' },
    red:    { bg: 'from-red-500 to-red-600',       shadow: 'shadow-red-500/10' },
    purple: { bg: 'from-purple-500 to-purple-600', shadow: 'shadow-purple-500/10' },
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <div
      className="glass-card-static p-5 flex items-center gap-4 opacity-0 animate-fadeInUp"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.bg} flex items-center justify-center text-white text-lg shadow-md ${c.shadow} shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[22px] font-bold text-white leading-none">{value}</p>
        <p className="text-[11px] text-slate-400 font-medium mt-1.5 uppercase tracking-[0.08em]">{label}</p>
      </div>
    </div>
  );
};

export default StatsCard;
