import React from 'react';
import { NodeData } from '../types';
import {
  Box,
  CheckSquare,
  FileText,
  GitPullRequest,
  Laptop,
  LayoutDashboard,
  PackageCheck,
  Search,
  Server,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const NODE_ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  Box,
  CheckSquare,
  FileText,
  GitPullRequest,
  Laptop,
  LayoutDashboard,
  PackageCheck,
  Search,
  Server,
  ShieldCheck,
  User,
  Wrench,
};

interface NodeCardProps {
  node: NodeData;
  isActive: boolean;
  isFaded: boolean;
  onClick: (node: NodeData) => void;
}

export function NodeCard({ node, isActive, isFaded, onClick }: NodeCardProps) {
  const Icon = Object.prototype.hasOwnProperty.call(NODE_ICON_MAP, node.icon)
    ? NODE_ICON_MAP[node.icon]
    : Box;

  let bgClass = "bg-white";
  let borderClass = "border-[#DADCE0]";
  let textClass = "text-[#202124]";
  let productTextClass = "text-[#5F6368]";
  let descriptionClass = "text-[#202124]/70";
  let iconBgClass = "bg-[#F1F3F4] text-[#5F6368]";
  
  if (node.layer === 1) {
    borderClass = "border-2 border-[#4285F4]";
    productTextClass = "text-[#4285F4]";
    iconBgClass = "bg-[#4285F4]/10 text-[#4285F4]";
  } else if (node.layer === 2) {
    bgClass = "bg-[#202124]";
    borderClass = "border-[#3C4043]";
    textClass = "text-white";
    descriptionClass = "text-gray-400";
    productTextClass = "text-[#4285F4]";
    iconBgClass = "bg-[#3C4043] text-[#4285F4]";
  } else if (node.layer === 3) {
    bgClass = "bg-[#FFF9E5]";
    borderClass = "border-[#FBBC04]";
    productTextClass = "text-[#FBBC04]";
    iconBgClass = "bg-[#FBBC04]/20 text-[#FBBC04]";
  } else if (node.layer === 4) {
    bgClass = "bg-[#E6F4EA]";
    borderClass = "border-2 border-[#34A853]";
    productTextClass = "text-[#137333]";
    iconBgClass = "bg-[#34A853]/20 text-[#137333]";
  }

  return (
    <div
      role="button"
      tabIndex={isFaded ? -1 : 0}
      aria-pressed={isActive}
      aria-label={`${node.title} (${node.gcpProduct})`}
      onClick={(e) => {
        e.stopPropagation();
        onClick(node);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onClick(node);
        }
      }}
      className={twMerge(
        "absolute w-[280px] rounded-xl border p-4 cursor-pointer transition-all duration-300 shadow-sm",
        bgClass,
        borderClass,
        "hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]",
        isActive ? "ring-2 ring-[#4285F4]/50 scale-[1.02]" : "",
        isFaded ? "opacity-20 pointer-events-none" : "opacity-100"
      )}
      style={{
        left: node.x - 140, // Center horizontally
        top: node.y - 60, // Center vertically roughly
      }}
    >
      <div className="flex items-start gap-3">
        <div className={twMerge(
          "p-2 rounded-lg shrink-0",
          isActive ? "bg-[#4285F4] text-white" : iconBgClass
        )}>
          <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={twMerge("font-medium text-sm leading-tight mb-1", textClass)}>{node.title}</h3>
          <p className={twMerge("text-[10px] font-bold tracking-wide uppercase mb-2", productTextClass)}>{node.gcpProduct}</p>
        </div>
      </div>
      
      <p className={twMerge("text-xs mt-2 line-clamp-2 leading-relaxed", descriptionClass)}>
        {node.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {node.statusBadges.map(badge => (
          <span 
            key={badge} 
            className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#34A853]/10 text-[#34A853] border border-[#34A853]/30 uppercase"
          >
            {badge}
          </span>
        ))}
      </div>
    </div>
  );
}
