import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanSearch,
  History,
  BarChart3,
  Info,
  RadioTower,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/detect', label: 'Tower Detection', icon: ScanSearch },
  { to: '/history', label: 'Detection History', icon: History },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/about', label: 'About Model', icon: Info },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#0F172A]/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm">
              <RadioTower className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-[#0F172A]">AI Tower Detection</p>
              <p className="text-[11px] text-[#64748B]">YOLO11m Vision Platform</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-l-[3px] border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                    : 'border-l-[3px] border-transparent text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 text-xs">
          <p className="font-semibold text-[#1E3A8A]">Engine Summary</p>
          <div className="mt-2.5 space-y-1.5">
            <div className="flex justify-between text-[#64748B]">
              <span>Model</span>
              <span className="font-semibold text-[#0F172A]">YOLO11m</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Classes</span>
              <span className="font-semibold text-[#0F172A]">2</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Backend</span>
              <span className="font-semibold text-[#10B981]">FastAPI</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
