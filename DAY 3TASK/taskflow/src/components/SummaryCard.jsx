function SummaryCard({
  title,
  count = 0,
  icon: Icon,
  color = "indigo",
  subtitle = "",
  isActive = false,
  onClick,
}) {
  const colorStyles = {
    indigo: {
      bg: "bg-indigo-50 text-indigo-600 border-indigo-100",
      activeRing: "ring-2 ring-indigo-500 shadow-md",
      badge: "bg-indigo-100 text-indigo-700",
    },
    emerald: {
      bg: "bg-emerald-50 text-emerald-600 border-emerald-100",
      activeRing: "ring-2 ring-emerald-500 shadow-md",
      badge: "bg-emerald-100 text-emerald-700",
    },
    amber: {
      bg: "bg-amber-50 text-amber-600 border-amber-100",
      activeRing: "ring-2 ring-amber-500 shadow-md",
      badge: "bg-amber-100 text-amber-700",
    },
    blue: {
      bg: "bg-blue-50 text-blue-600 border-blue-100",
      activeRing: "ring-2 ring-blue-500 shadow-md",
      badge: "bg-blue-100 text-blue-700",
    },
  };

  const style = colorStyles[color] || colorStyles.indigo;

  return (
    <div
      onClick={onClick}
      className={`p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs transition-all duration-200 cursor-pointer hover:shadow-md hover:-translate-y-0.5 group ${
        isActive ? style.activeRing : "hover:border-slate-300"
      }`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick && onClick();
        }
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{title}</span>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${style.bg}`}
        >
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {count}
        </div>
        {subtitle && (
          <span className="text-xs font-medium text-slate-400">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}

export default SummaryCard;
