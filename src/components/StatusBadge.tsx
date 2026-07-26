import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const normalized = status.toLowerCase();

  const getBadgeClasses = () => {
    switch (normalized) {
      case 'active':
      case 'healthy':
      case 'ready':
      case 'synced':
      case 'success':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'suspended':
      case 'degraded':
      case 'warning':
      case 'running':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'hibernated':
        return 'bg-blue-400/10 text-blue-400 border-blue-400/20';
      case 'terminated':
      case 'failed':
      case 'notready':
      case 'unhealthy':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getDotColor = () => {
    switch (normalized) {
      case 'active':
      case 'healthy':
      case 'ready':
      case 'synced':
      case 'success':
        return 'bg-emerald-500';
      case 'suspended':
      case 'degraded':
      case 'warning':
      case 'running':
        return 'bg-amber-500';
      case 'hibernated':
        return 'bg-blue-400';
      case 'terminated':
      case 'failed':
      case 'notready':
      case 'unhealthy':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const isAnimated = ['active', 'running', 'healthy', 'ready'].includes(normalized);

  return (
    <span className={`font-bold font-mono uppercase tracking-wider border rounded inline-flex items-center gap-1.5 ${
      size === 'sm' ? 'text-[9px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
    } ${getBadgeClasses()}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${getDotColor()} ${isAnimated ? 'animate-pulse' : ''}`} />
      {status}
    </span>
  );
};
