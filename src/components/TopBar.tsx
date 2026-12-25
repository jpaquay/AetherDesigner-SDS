import React from 'react';
import { FilterType } from '../types';
import { filters } from '../data';
import { Shield } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface TopBarProps {
  activeFilter: FilterType;
  onFilterChange: (f: FilterType) => void;
  reduceMotion: boolean;
  onToggleReduceMotion: () => void;
}

export function TopBar({ activeFilter, onFilterChange, reduceMotion, onToggleReduceMotion }: TopBarProps) {
  return (
    <header className="min-h-14 flex flex-wrap items-center justify-between gap-3 px-6 py-2 bg-white border-b border-[#DADCE0] shrink-0 z-20">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#4285F4] rounded flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-white fill-current" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-lg font-medium tracking-tight text-[#202124] leading-tight">
            Secure Software Delivery Shield
          </h1>
          <nav aria-label="Core Netdev estate" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#5F6368] mt-0.5">
            <a href="https://netdev.be/" className="text-[#1967D2] hover:underline">netdev.be</a>
            <span aria-hidden="true">·</span>
            <a href="https://web3.netdev.be/blog/" className="text-[#1967D2] hover:underline">Blog</a>
            <span aria-hidden="true">·</span>
            <a href="https://web3.netdev.be/garage/" className="text-[#1967D2] hover:underline">Garage</a>
            <span aria-hidden="true">·</span>
            <a href="https://v3.netdev.be/" className="text-[#1967D2] hover:underline">Aether</a>
            <span aria-hidden="true">·</span>
            <a
              href="https://beyond.netdev.be/"
              aria-current="page"
              className="px-2 py-0.5 rounded-full bg-[#1967D2] text-white font-semibold"
              title="You are here: beyond.netdev.be"
            >
              Beyond
            </a>
            <span aria-hidden="true">·</span>
            <a href="https://jerome.paquay.org/" className="text-[#1967D2] hover:underline">Bio/CLI</a>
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
              "px-4 py-1.5 rounded-full border text-sm font-medium transition-colors cursor-pointer",
              activeFilter === filter
                ? "border-[#1967D2] text-[#1967D2] bg-[#E8F0FE]"
                : "border-[#DADCE0] text-[#3C4043] hover:bg-[#F8F9FA]"
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          data-reduce-motion-toggle
          aria-pressed={reduceMotion}
          onClick={onToggleReduceMotion}
          title="Toggle reduced motion"
          className={twMerge(
            "px-3 py-1 rounded-full border text-xs font-semibold transition-colors cursor-pointer",
            reduceMotion
              ? "bg-[#E8F0FE] border-[#1967D2] text-[#1967D2]"
              : "bg-white border-[#DADCE0] text-[#3C4043] hover:bg-[#F8F9FA]"
          )}
        >
          {reduceMotion ? 'Motion: Reduced' : 'Reduce Motion'}
        </button>
        <span className="text-xs bg-[#E8F0FE] text-[#1967D2] px-2.5 py-1 rounded font-semibold tracking-wide">
          REFERENCE TOPOLOGY · SLSA L3
        </span>
      </div>
    </header>
  );
}
