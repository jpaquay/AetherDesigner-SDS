import React from 'react';
import { LayerId, NodeData } from '../types';
import {
  Box,
  CheckSquare,
  FileText,
  GitPullRequest,
  KeyRound,
  Laptop,
  LayoutDashboard,
  PackageCheck,
  Search,
  Server,
  Shield,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export const CARD_WIDTH = 300;
export const CARD_HEIGHT = 188;
export const HALF_W = CARD_WIDTH / 2;
export const HALF_H = CARD_HEIGHT / 2;

export const NODE_ICON_MAP: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
  Box,
  CheckSquare,
  FileText,
  GitPullRequest,
  KeyRound,
  Laptop,
  LayoutDashboard,
  PackageCheck,
  Search,
  Server,
  Shield,
  ShieldCheck,
  User,
  Wrench,
};

export interface LayerTheme {
  card: string;
  title: string;
  product: string;
  desc: string;
  icon: string;
  badge: string;
}

export const LAYER_CARD_THEMES: Record<LayerId, LayerTheme> = {
  1: {
    card: 'bg-white border-2 border-[#1967D2]',
    title: 'text-[#202124]',
    product: 'text-[#1967D2]',
    desc: 'text-[#3C4043]',
    icon: 'bg-[#E8F0FE] text-[#1967D2]',
    badge: 'bg-[#E8F0FE] text-[#1967D2] border-[#1967D2]/30',
  },
  2: {
    card: 'bg-[#202124] border border-[#3C4043]',
    title: 'text-white',
    product: 'text-[#8AB4F8]',
    desc: 'text-[#E8EAED]',
    icon: 'bg-[#3C4043] text-[#8AB4F8]',
    badge: 'bg-[#34A853]/20 text-[#81C995] border-[#34A853]/45',
  },
  3: {
    card: 'bg-[#FFF9E5] border border-[#D97706]',
    title: 'text-[#202124]',
    product: 'text-[#92400E]',
    desc: 'text-[#3C4043]',
    icon: 'bg-[#FEF3C7] text-[#92400E]',
    badge: 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]/35',
  },
  4: {
    card: 'bg-[#E6F4EA] border-2 border-[#137333]',
    title: 'text-[#202124]',
    product: 'text-[#137333]',
    desc: 'text-[#202124]',
    icon: 'bg-[#CEEAD6] text-[#137333]',
    badge: 'bg-[#CEEAD6] text-[#137333] border-[#137333]/35',
  },
  5: {
    card: 'bg-[#F1F5F9] border-2 border-[#334155]',
    title: 'text-[#0F172A]',
    product: 'text-[#1E293B]',
    desc: 'text-[#334155]',
    icon: 'bg-[#E2E8F0] text-[#1E293B]',
    badge: 'bg-[#E2E8F0] text-[#1E293B] border-[#334155]/30',
  },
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

  const theme = LAYER_CARD_THEMES[node.layer] ?? LAYER_CARD_THEMES[1];

  return (
    <div
      role="button"
      data-node-id={node.id}
      tabIndex={isFaded ? -1 : 0}
      aria-pressed={isActive}
      aria-hidden={isFaded || undefined}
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
        'absolute w-[300px] h-[188px] flex flex-col justify-between rounded-xl p-4 cursor-pointer transition-all duration-200 shadow-sm',
        theme.card,
        'hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1967D2] focus-visible:ring-offset-2',
        isActive ? 'ring-2 ring-[#1967D2] shadow-md scale-[1.02]' : '',
        isFaded ? 'opacity-20 pointer-events-none' : 'opacity-100'
      )}
      style={{
        left: node.x - HALF_W,
        top: node.y - HALF_H,
      }}
    >
      <div>
        <div className="flex items-start gap-3">
          <div
            className={twMerge(
              'p-2 rounded-lg shrink-0',
              isActive ? 'bg-[#1967D2] text-white' : theme.icon
            )}
          >
            <Icon size={20} aria-hidden={true} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={twMerge('font-semibold text-sm leading-tight mb-0.5', theme.title)}>
              {node.title}
            </h3>
            <p className={twMerge('text-[11px] font-bold tracking-wide uppercase leading-snug', theme.product)}>
              {node.gcpProduct}
            </p>
          </div>
        </div>

        <p className={twMerge('text-[12.5px] mt-2 leading-snug', theme.desc)}>
          {node.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 pt-2">
        {node.statusBadges.map((badge) => (
          <span
            key={badge}
            className={twMerge(
              'inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border',
              theme.badge
            )}
          >
            {badge}
          </span>
        ))}
      </div>
    </div>
  );
}
