export function ClassBadge({ className }) {
  const isMonopole = className === 'monopole_tower';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        isMonopole
          ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]'
          : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isMonopole ? 'bg-[#2563EB]' : 'bg-[#10B981]'}`}
      />
      {isMonopole ? 'MONOPOLE TOWER' : 'SUPPORTING TOWER'}
    </span>
  );
}

export default function ConfidenceBadge({ confidence }) {
  const pct = Math.round(Number(confidence || 0) * 1000) / 10;
  let tone = 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]';
  if (confidence < 0.5) {
    tone = 'border-[#FECACA] bg-[#FEF2F2] text-[#EF4444]';
  } else if (confidence < 0.75) {
    tone = 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]';
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone}`}
    >
      {pct.toFixed(1)}%
    </span>
  );
}
