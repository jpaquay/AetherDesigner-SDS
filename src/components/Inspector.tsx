import React, { useEffect, useRef, useState } from 'react';
import { NodeData } from '../types';
import { Check, ChevronLeft, ChevronRight, Copy, ExternalLink, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface InspectorProps {
  node: NodeData | null;
  nodes: NodeData[];
  onSelectNode: (node: NodeData) => void;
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

export function Inspector({ node, nodes, onSelectNode, onClose }: InspectorProps) {
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevOpenNodeIdRef = useRef<string | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [node?.id]);

  // Move focus into drawer when opened, restore focus to trigger node when closed
  useEffect(() => {
    const wasOpenId = prevOpenNodeIdRef.current;
    const isNowId = node?.id ?? null;

    if (!wasOpenId && isNowId) {
      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    } else if (wasOpenId && !isNowId) {
      const trigger = document.querySelector<HTMLElement>(`[data-node-id="${wasOpenId}"]`);
      if (trigger) {
        window.requestAnimationFrame(() => {
          trigger.focus();
        });
      }
    }

    prevOpenNodeIdRef.current = isNowId;
  }, [node?.id]);

  // Close drawer on Escape
  useEffect(() => {
    if (!node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [node, onClose]);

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

  const currentIdx = node ? nodes.findIndex((n) => n.id === node.id) : -1;
  const prevNode = currentIdx >= 0 ? nodes[(currentIdx - 1 + nodes.length) % nodes.length] : null;
  const nextNode = currentIdx >= 0 ? nodes[(currentIdx + 1) % nodes.length] : null;

  return (
    <AnimatePresence>
      {node && (
        <>
          <div
            data-inspector-backdrop
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[#202124]/40 z-30 md:hidden"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Node Inspector"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="w-full sm:w-96 md:w-[400px] bg-white border-l border-[#DADCE0] shrink-0 z-40 md:z-20 flex flex-col fixed right-0 top-0 bottom-0 shadow-2xl md:relative md:shadow-none"
          >
            <div className="p-4 border-b border-[#DADCE0] bg-[#F1F3F4]/60 flex justify-between items-start gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#137333] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase text-[#5F6368] tracking-wide">
                    L{node.layer} · {node.gcpProduct}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#202124] leading-snug">{node.title}</h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close node inspector"
                title="Close inspector (Esc)"
                className="text-[#3C4043] hover:bg-[#DADCE0]/60 p-1.5 rounded transition-colors cursor-pointer shrink-0"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-5">
              <div>
                <div className="text-xs font-bold text-[#5F6368] uppercase mb-1.5">
                  Description &amp; Role
                </div>
                <p className="text-sm text-[#202124] leading-relaxed">{node.description}</p>
              </div>

              <div>
                <div className="text-xs font-bold text-[#5F6368] uppercase mb-1">
                  OSS Alternatives
                </div>
                <p className="text-[13px] text-[#3C4043]">{node.ossAlternatives}</p>
              </div>

              {node.statusBadges.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-[#5F6368] uppercase mb-2">
                    Security Controls &amp; Attestations
                  </div>
                  <div className="flex flex-col gap-2">
                    {node.statusBadges.map((badge) => (
                      <div
                        key={badge}
                        className="flex justify-between items-center bg-[#E6F4EA] px-3 py-2 rounded-lg border border-[#137333]/30"
                      >
                        <span className="text-[13px] font-medium text-[#202124]">{badge}</span>
                        <span className="text-[#137333] font-bold" aria-hidden="true">
                          ✓
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs font-bold text-[#5F6368] uppercase mb-2">
                  {node.payloadLabel}
                </div>
                <pre className="bg-[#F8F9FA] p-3 rounded border border-[#DADCE0] font-mono text-xs text-[#202124] whitespace-pre overflow-x-auto leading-relaxed">
                  {node.payload}
                </pre>
              </div>
            </div>

            <div className="p-4 border-t border-[#DADCE0] bg-[#F8F9FA] flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => prevNode && onSelectNode(prevNode)}
                  disabled={!prevNode}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#DADCE0] bg-white text-xs font-medium text-[#3C4043] hover:bg-[#F1F3F4] cursor-pointer disabled:opacity-50"
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <span className="text-xs font-medium text-[#5F6368]">
                  Node {currentIdx + 1} of {nodes.length}
                </span>
                <button
                  type="button"
                  onClick={() => nextNode && onSelectNode(nextNode)}
                  disabled={!nextNode}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#DADCE0] bg-white text-xs font-medium text-[#3C4043] hover:bg-[#F1F3F4] cursor-pointer disabled:opacity-50"
                >
                  <span>Next</span>
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyPayload}
                className="w-full bg-[#1967D2] text-white py-2 px-3 rounded-lg text-xs font-bold shadow-sm hover:bg-[#1557B0] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copied ? 'Copied ✓' : 'Copy Payload JSON'}</span>
              </button>

              {isSafeHttpsUrl(node.docsUrl) && (
                <a
                  href={node.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-white text-[#1967D2] border border-[#DADCE0] py-1.5 px-3 rounded-lg text-xs font-semibold hover:bg-[#F1F3F4] transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <span>Official GCP Docs ↗</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
