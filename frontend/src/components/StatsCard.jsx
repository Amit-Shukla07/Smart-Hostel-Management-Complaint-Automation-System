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
      className="glass-card-static p-7 flex items-center gap-6 opacity-0 animate-fadeInUp shadow-lg"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${c.bg} flex items-center justify-center text-white text-2xl shadow-lg ${c.shadow} shrink-0`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[28px] font-bold text-white leading-none tracking-tight">{value}</p>
        <p className="text-[13px] text-slate-400 font-semibold mt-2.5 uppercase tracking-[0.1em]">{label}</p>
      </div>
    </div>
  );
};

export default StatsCard;
