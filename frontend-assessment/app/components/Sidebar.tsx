"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard, ChevronRight } from "lucide-react";

const navItems = [
  {
    label: "Worklogs",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Payment Review",
    href: "/payment-review",
    icon: CreditCard,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-[#0f1623] border-r border-white/[0.07] shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/[0.07]">
        <div className="w-8 h-8 rounded-lg bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect
              x="1"
              y="1"
              width="6"
              height="6"
              rx="1.5"
              fill="white"
              fillOpacity="0.9"
            />
            <rect
              x="9"
              y="1"
              width="6"
              height="6"
              rx="1.5"
              fill="white"
              fillOpacity="0.6"
            />
            <rect
              x="1"
              y="9"
              width="6"
              height="6"
              rx="1.5"
              fill="white"
              fillOpacity="0.6"
            />
            <rect
              x="9"
              y="9"
              width="6"
              height="6"
              rx="1.5"
              fill="white"
              fillOpacity="0.35"
            />
          </svg>
        </div>
        <div>
          <p className="text-white text-sm font-semibold leading-tight">
            WorkLog
          </p>
          <p className="text-white/40 text-xs leading-tight">
            Payment Dashboard
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest px-3 mb-3">
          Main Menu
        </p>
        {navItems.map(({ label, href, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                active
                  ? "bg-violet-600/20 text-violet-300 inset-shadow-sm"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              }`}
            >
              <Icon
                size={16}
                className={
                  active
                    ? "text-violet-400"
                    : "text-white/35 group-hover:text-white/60"
                }
              />
              <span className="flex-1">{label}</span>
              {active && (
                <ChevronRight size={13} className="text-violet-400/70" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/[0.07]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-linear-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-xs font-bold text-white">
            A
          </div>
          <div className="min-w-0">
            <p className="text-white/70 text-xs font-medium truncate">Admin</p>
            <p className="text-white/30 text-[10px] truncate">
              admin@company.io
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
