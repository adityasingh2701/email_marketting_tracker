/**
 * StatsCard — displays a single metric with icon, value, label, and subtle gradient styling.
 */
function StatsCard({ icon, label, value, color = 'brand', delay = 0 }) {
  const colorMap = {
    brand: {
      bg: 'from-brand-500/10 to-brand-600/5',
      border: 'border-brand-500/20',
      icon: 'from-brand-500 to-brand-600',
      shadow: 'shadow-brand-500/10',
      text: 'text-brand-400',
    },
    emerald: {
      bg: 'from-emerald-500/10 to-emerald-600/5',
      border: 'border-emerald-500/20',
      icon: 'from-emerald-500 to-emerald-600',
      shadow: 'shadow-emerald-500/10',
      text: 'text-emerald-400',
    },
    cyan: {
      bg: 'from-cyan-500/10 to-cyan-600/5',
      border: 'border-cyan-500/20',
      icon: 'from-cyan-500 to-cyan-600',
      shadow: 'shadow-cyan-500/10',
      text: 'text-cyan-400',
    },
    amber: {
      bg: 'from-amber-500/10 to-amber-600/5',
      border: 'border-amber-500/20',
      icon: 'from-amber-500 to-amber-600',
      shadow: 'shadow-amber-500/10',
      text: 'text-amber-400',
    },
    rose: {
      bg: 'from-rose-500/10 to-rose-600/5',
      border: 'border-rose-500/20',
      icon: 'from-rose-500 to-rose-600',
      shadow: 'shadow-rose-500/10',
      text: 'text-rose-400',
    },
  };

  const c = colorMap[color] || colorMap.brand;

  return (
    <div
      className={`glass-card bg-gradient-to-br ${c.bg} border ${c.border} p-6
                  animate-slide-up hover:scale-[1.02] transition-transform duration-300`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400 font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div
          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${c.icon}
                      flex items-center justify-center shadow-lg ${c.shadow}
                      text-xl`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export default StatsCard;
