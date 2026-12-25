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

const ESTATE_LINKS = [
  { label: 'netdev.be', href: 'https://netdev.be/', current: false },
  { label: 'Blog', href: 'https://web3.netdev.be/blog/', current: false },
  { label: 'Garage', href: 'https://web3.netdev.be/garage/', current: false },
  { label: 'Aether', href: 'https://v3.netdev.be/', current: false },
  { label: 'Beyond', href: 'https://beyond.netdev.be/', current: true },
  { label: 'Bio/CLI', href: 'https://jerome.paquay.org/', current: false },
];

export function TopBar({
  activeFilter,
  onFilterChange,
  reduceMotion,
  onToggleReduceMotion,
}: TopBarProps) {
  return (
    <header className="bg-white border-b border-[#DADCE0] shrink-0 z-20">
      <div className="min-h-14 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 bg-[#1967D2] rounded flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-white fill-current" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#202124] leading-tight truncate">
              Beyond the Perimeter · Zero-Trust &amp; SLSA L3
            </h1>
            <nav
              aria-label="Core Netdev estate"
              className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-[#5F6368] mt-0.5"
            >
              {ESTATE_LINKS.map((item, idx) => (
                <React.Fragment key={item.href}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  {item.current ? (
                    <a
                      href={item.href}
                      target="_self"
                      aria-current="page"
                      className="px-2 py-0.5 rounded-full bg-[#1967D2] text-white font-semibold"
                      title="You are here: beyond.netdev.be"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <a
                      href={item.href}
                      target="_self"
                      className="text-[#1967D2] hover:underline"
                    >
                      {item.label}
                    </a>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-reduce-motion-toggle
            aria-pressed={reduceMotion}
            onClick={onToggleReduceMotion}
            title="Toggle reduced motion"
            className={twMerge(
              'px-3 py-1 rounded-full border text-xs font-semibold transition-colors cursor-pointer',
              reduceMotion
                ? 'bg-[#E8F0FE] border-[#1967D2] text-[#1967D2]'
                : 'bg-white border-[#DADCE0] text-[#3C4043] hover:bg-[#F8F9FA]'
            )}
          >
            {reduceMotion ? 'Motion: Reduced' : 'Reduce Motion'}
          </button>
          <span className="hidden sm:inline-flex text-xs bg-[#E8F0FE] text-[#1967D2] px-2.5 py-1 rounded font-semibold tracking-wide">
            REFERENCE TOPOLOGY · EUROPE-WEST1
          </span>
        </div>
      </div>

      <div
        className="border-t border-[#E8EAED] bg-[#F8F9FA]/70 px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar md:flex-wrap"
        role="group"
        aria-label="Architecture view filters"
      >
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={activeFilter === filter}
            onClick={() => onFilterChange(filter)}
            className={twMerge(
              'px-3.5 py-1 rounded-full border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
              activeFilter === filter
                ? 'border-[#1967D2] text-[#1967D2] bg-[#E8F0FE] font-semibold'
                : 'border-[#DADCE0] text-[#3C4043] bg-white hover:bg-[#F1F3F4]'
            )}
          >
            {filter}
          </button>
        ))}
      </div>
    </header>
  );
}
