import React from 'react';
import { FilterType } from '../types';
import { filters } from '../data';
import { Shield } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface TopBarProps {
  activeFilter: FilterType;
  onFilterChange: (f: FilterType) => void;
}

export function TopBar({ activeFilter, onFilterChange }: TopBarProps) {
  return (
    <header className="min-h-16 flex flex-wrap items-center justify-between gap-3 px-6 py-2 bg-white border-b border-[#DADCE0] shrink-0 z-20">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#4285F4] rounded flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-white fill-current" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-lg font-medium tracking-tight text-[#202124] leading-tight">
            Secure Software Delivery Shield
          </h1>
          <nav aria-label="Core Netdev estate" className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#5F6368]">
            <a href="https://netdev.be/" className="text-[#1967D2] hover:underline">Home</a>
            <span aria-hidden="true">·</span>
            <a href="https://web3.netdev.be/blog/" className="text-[#1967D2] hover:underline">Blog</a>
            <span aria-hidden="true">·</span>
            <a href="https://web3.netdev.be/garage/" className="text-[#1967D2] hover:underline">Garage</a>
            <span aria-hidden="true">·</span>
            <a href="https://v3.netdev.be/" className="text-[#1967D2] hover:underline">Aether</a>
            <span aria-hidden="true">·</span>
            <span
              aria-current="page"
              className="px-1.5 py-0.5 rounded bg-[#E8F0FE] text-[#1967D2] font-semibold"
              title="You are here"
            >
              beyond.netdev.be
            </span>
          </nav>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Architecture view filters">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={activeFilter === filter}
            onClick={() => onFilterChange(filter)}
            className={twMerge(
              "px-4 py-1.5 rounded-full border text-sm font-medium transition-colors",
              activeFilter === filter
                ? "border-[#4285F4] text-[#4285F4] bg-[#4285F4]/5"
                : "border-[#DADCE0] text-[#5F6368] hover:bg-[#F8F9FA]"
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[11px] bg-[#E8F0FE] text-[#1967D2] px-2.5 py-1 rounded font-semibold tracking-wide">
          REFERENCE TOPOLOGY · SLSA L3
        </span>
      </div>
    </header>
  );
}
