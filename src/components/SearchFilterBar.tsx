import React from 'react';
import { Search } from 'lucide-react';

interface FilterOption {
  value: string;
  label: string;
}

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  placeholder?: string;
  filterValue?: string;
  onFilterChange?: (val: string) => void;
  filterOptions?: FilterOption[];
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  placeholder = "Search components...",
  filterValue,
  onFilterChange,
  filterOptions = []
}) => {
  return (
    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
      <div className="relative flex-1 md:flex-initial">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
        <input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="bg-bg-tertiary text-text-primary placeholder:text-text-secondary border border-border-color rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-accent w-full md:w-64 transition-all"
        />
      </div>

      {filterOptions.length > 0 && onFilterChange && (
        <select
          value={filterValue || 'all'}
          onChange={(e) => onFilterChange(e.target.value)}
          className="bg-bg-tertiary text-text-primary border border-border-color rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent cursor-pointer"
        >
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};
