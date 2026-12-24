import React, { useState } from 'react';
import { NodeData } from '../types';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface InspectorProps {
  node: NodeData | null;
  onClose: () => void;
}

function isSafeHttpsUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function Inspector({ node, onClose }: InspectorProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyPayload = async () => {
    if (!node?.payload) return;
    try {
      await navigator.clipboard.writeText(node.payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {node && (
        <motion.aside
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-72 bg-white border-l border-[#DADCE0] shrink-0 z-20 flex flex-col absolute right-0 top-0 bottom-0 shadow-2xl md:relative md:shadow-none"
        >
          <div className="p-4 border-b border-[#DADCE0] bg-[#F1F3F4]/50 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-[#34A853]"></div>
                <span className="text-[11px] font-bold uppercase text-[#5F6368]">{node.gcpProduct}</span>
              </div>
              <h2 className="text-md font-bold text-[#202124]">{node.title}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close node inspector"
              title="Close inspector"
              className="text-[#5F6368] hover:bg-[#DADCE0]/50 p-1 rounded transition-colors"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
             <div className="mb-6">
                <div className="text-[10px] font-bold text-[#5F6368] uppercase mb-2">Description & Role</div>
                <p className="text-sm text-[#202124] leading-relaxed mb-3">
                  {node.description}
                </p>
                <div className="text-[10px] font-bold text-[#5F6368] uppercase mb-1">OSS Alternatives</div>
                <p className="text-[11px] text-[#202124]/70 mb-3">
                  {node.ossAlternatives}
                </p>
                {isSafeHttpsUrl(node.docsUrl) && (
                  <a href={node.docsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1967D2] hover:underline bg-[#E8F0FE] px-2 py-1 rounded">
                    View GCP Documentation
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current"><path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>
                  </a>
                )}
             </div>
             
             {node.statusBadges.length > 0 && (
               <div className="mb-6">
                 <div className="text-[10px] font-bold text-[#5F6368] uppercase mb-2">Security Attestations</div>
                 <div className="flex flex-col gap-2">
                   {node.statusBadges.map(badge => (
                     <div key={badge} className="flex justify-between items-center bg-[#E6F4EA] px-3 py-2 rounded-lg border border-[#34A853]/30">
                        <span className="text-[11px] font-medium">{badge}</span>
                        <span className="text-[#137333] font-bold">✓</span>
                     </div>
                   ))}
                 </div>
               </div>
             )}

            <div className="mb-6">
              <div className="text-[10px] font-bold text-[#5F6368] uppercase mb-2">Signed Identity / Payload</div>
              <div className="bg-[#F8F9FA] p-3 rounded border border-[#DADCE0] font-mono text-[10px] text-[#202124] break-all whitespace-pre-wrap">
                {node.payload}
              </div>
            </div>
          </div>
          <div className="p-4 border-t border-[#DADCE0] bg-[#F8F9FA] flex flex-col gap-2">
            <button
              type="button"
              onClick={handleCopyPayload}
              className="w-full bg-[#4285F4] text-white py-2 px-3 rounded-lg text-xs font-bold shadow-sm hover:bg-[#1967D2] transition-colors inline-flex items-center justify-center gap-1.5"
            >
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{copied ? 'Copied ✓' : 'Copy Signed Payload JSON'}</span>
            </button>
            {isSafeHttpsUrl(node.docsUrl) && (
              <a
                href={node.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-white text-[#1967D2] border border-[#DADCE0] py-1.5 px-3 rounded-lg text-xs font-semibold hover:bg-[#F1F3F4] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>Read Official GCP Docs</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
