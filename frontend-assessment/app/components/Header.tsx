"use client";

import { Bell, Search } from "lucide-react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="flex items-center justify-between px-8 py-5 border-b border-white/[0.07] bg-[#0d1420]/80 backdrop-blur-xs shrink-0">
      <div>
        <h1 className="text-white text-lg font-semibold">{title}</h1>
        {subtitle && <p className="text-white/40 text-sm mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search
            size={14}
            className="absolute left-3 text-white/30 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search..."
            className="bg-white/6 border border-white/8 rounded-lg pl-9 pr-4 py-2 text-sm text-white/60 placeholder:text-white/25 focus:outline-none focus:border-violet-500/50 focus:bg-white/8 transition-all w-48"
          />
        </div>

        {/* Date */}
        <span className="text-white/30 text-xs hidden lg:block">{today}</span>

        {/* Bell */}
        <button className="relative w-9 h-9 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center hover:bg-white/9 transition-colors">
          <Bell size={15} className="text-white/50" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-violet-500 rounded-full ring-1 ring-[#0d1420]" />
        </button>
      </div>
    </header>
  );
}
