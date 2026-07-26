import React from 'react';
import { Cloud } from 'lucide-react';

interface ProviderIconProps {
  provider: string;
}

export const ProviderIcon = ({ provider }: ProviderIconProps) => {
  switch (provider) {
    case 'gcp': return <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-[10px] font-bold text-white">G</div>;
    case 'aws': return <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center text-[10px] font-bold text-white">A</div>;
    case 'azure': return <div className="w-6 h-6 bg-blue-400 rounded flex items-center justify-center text-[10px] font-bold text-white">M</div>;
    case 'k3s': return <div className="w-8 h-6 bg-amber-500 rounded flex items-center justify-center text-[9px] font-extrabold text-white">K3s</div>;
    case 'local': return <div className="w-8 h-6 bg-violet-600 rounded flex items-center justify-center text-[9px] font-extrabold text-white">LOC</div>;
    default: return <Cloud size={16} />;
  }
};
