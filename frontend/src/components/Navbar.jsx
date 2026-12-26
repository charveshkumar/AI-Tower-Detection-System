import { Menu, RefreshCw } from 'lucide-react';

export default function Navbar({ title, health, healthLoading, onRefreshHealth, onOpenMenu }) {
  const isOnline = Boolean(health?.status === 'ok' && health?.model_loaded);
  const isDegraded = Boolean(health && !health.model_loaded);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-base font-bold text-[#0F172A] sm:text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div
          className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
            isOnline
              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
              : isDegraded
              ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#EF4444]'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isOnline ? 'bg-[#10B981]' : isDegraded ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
            }`}
          />
          <span className="hidden sm:inline">
            {isOnline
              ? `API Online • ${String(health.device || 'cpu').toUpperCase()}`
              : isDegraded
              ? 'Model Not Loaded'
              : 'API Offline'}
          </span>
          <span className="sm:hidden">{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        <button
          type="button"
          onClick={onRefreshHealth}
          disabled={healthLoading}
          className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs disabled:opacity-50"
          title="Refresh backend connection status"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${healthLoading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Check Status</span>
        </button>
      </div>
    </header>
  );
}
