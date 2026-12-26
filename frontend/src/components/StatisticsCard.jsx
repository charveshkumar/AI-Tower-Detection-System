export default function StatisticsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  valueColor = 'default',
}) {
  const accentStyles = {
    blue: 'bg-[#EFF6FF] text-[#2563EB]',
    green: 'bg-[#ECFDF5] text-[#10B981]',
    navy: 'bg-[#EFF6FF] text-[#1E3A8A]',
  };

  const valueStyles = {
    default: 'text-[#0F172A]',
    blue: 'text-[#2563EB]',
    green: 'text-[#10B981]',
  };

  return (
    <div className="saas-card p-5 transition hover:border-[#BFDBFE]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">{title}</p>
          <p
            className={`mt-2 text-3xl font-bold tracking-tight ${
              valueStyles[valueColor] || valueStyles.default
            }`}
          >
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              accentStyles[accent] || accentStyles.blue
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
