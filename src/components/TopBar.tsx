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
    <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-[#DADCE0] shrink-0 z-20">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#4285F4] rounded flex items-center justify-center">
          <Shield className="w-5 h-5 text-white fill-current" />
        </div>
        <h1 className="text-lg font-medium tracking-tight text-[#202124]">Secure Software Delivery Shield</h1>
      </div>
      
      <div className="flex gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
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
      
      <div className="flex items-center gap-4">
        <div className="text-xs bg-[#E8F0FE] text-[#1967D2] px-2 py-1 rounded font-bold">PROD-ENV-01</div>
        <div className="w-8 h-8 rounded-full bg-[#EA4335] text-white flex items-center justify-center font-bold text-xs shadow-sm">SA</div>
      </div>
    </header>
  );
}
