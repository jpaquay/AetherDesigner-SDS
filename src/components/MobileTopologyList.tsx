import React from 'react';
import { EdgeData, FilterType, LayerMeta, NodeData } from '../types';
import { EDGE_COLORS } from './EdgeRenderer';
import { LAYER_CARD_THEMES, NODE_ICON_MAP } from './NodeCard';
import { Box } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface MobileTopologyListProps {
  layers: LayerMeta[];
  nodes: NodeData[];
  edges: EdgeData[];
  activeFilter: FilterType;
  selectedNodeId: string | null;
  onSelectNode: (node: NodeData) => void;
  onResetFilter: () => void;
}

export function MobileTopologyList({
  layers,
  nodes,
  edges,
  activeFilter,
  selectedNodeId,
  onSelectNode,
  onResetFilter,
}: MobileTopologyListProps) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const visibleNodes = nodes.filter(
    (node) => activeFilter === 'All Views' || node.categories.includes(activeFilter)
  );

  if (visibleNodes.length === 0) {
    return (
      <div className="md:hidden flex-1 overflow-y-auto px-4 py-8 text-center bg-[#F8F9FA]">
        <p className="text-sm text-[#3C4043] mb-3">
          No architecture nodes match the selected filter.
        </p>
        <button
          type="button"
          onClick={onResetFilter}
          className="px-4 py-2 rounded-full bg-[#1967D2] text-white text-xs font-semibold cursor-pointer"
        >
          Show All Views
        </button>
      </div>
    );
  }

  return (
    <div
      className="md:hidden flex-1 overflow-y-auto px-4 py-4 space-y-5 bg-[#F8F9FA]"
      aria-label="Zero-Trust and SLSA L3 mobile topology list"
    >
      {layers.map((layer) => {
        const layerNodes = visibleNodes.filter((n) => n.layer === layer.id);
        if (layerNodes.length === 0) return null;

        return (
          <section
            key={layer.id}
            aria-labelledby={`mobile-layer-${layer.id}`}
            className="space-y-3"
          >
            <div className="flex items-baseline justify-between gap-2 border-b border-[#DADCE0] pb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#E8F0FE] text-[#1967D2] text-xs font-bold shrink-0">
                  {layer.code}
                </span>
                <h2
                  id={`mobile-layer-${layer.id}`}
                  className="text-sm font-semibold text-[#202124] leading-snug"
                >
                  {layer.title}
                </h2>
              </div>
              <span className="text-[11px] text-[#5F6368] shrink-0">
                {layer.subtitle}
              </span>
            </div>

            <div className="space-y-3">
              {layerNodes.map((node) => {
                const Icon = Object.prototype.hasOwnProperty.call(NODE_ICON_MAP, node.icon)
                  ? NODE_ICON_MAP[node.icon]
                  : Box;
                const theme = LAYER_CARD_THEMES[node.layer] ?? LAYER_CARD_THEMES[1];
                const isActive = selectedNodeId === node.id;
                const relatedEdges = edges.filter(
                  (e) => e.source === node.id || e.target === node.id
                );

                return (
                  <button
                    key={node.id}
                    type="button"
                    data-node-id={node.id}
                    aria-pressed={isActive}
                    onClick={() => onSelectNode(node)}
                    className={twMerge(
                      'w-full text-left rounded-xl p-4 shadow-sm transition-all cursor-pointer',
                      theme.card,
                      isActive ? 'ring-2 ring-[#1967D2]' : ''
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={twMerge(
                          'p-2 rounded-lg shrink-0',
                          isActive ? 'bg-[#1967D2] text-white' : theme.icon
                        )}
                      >
                        <Icon size={18} aria-hidden={true} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className={twMerge('font-semibold text-sm leading-tight', theme.title)}>
                          {node.title}
                        </h3>
                        <p className={twMerge('text-[11px] font-bold uppercase tracking-wide mt-0.5', theme.product)}>
                          {node.gcpProduct}
                        </p>
                      </div>
                    </div>

                    <p className={twMerge('text-[13px] mt-2.5 leading-relaxed', theme.desc)}>
                      {node.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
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

                    {relatedEdges.length > 0 && (
                      <div
                        className={twMerge(
                          'mt-3 pt-2.5 border-t flex flex-wrap gap-1.5',
                          node.layer === 2 ? 'border-[#3C4043]' : 'border-[#DADCE0]/70'
                        )}
                      >
                        {relatedEdges.map((edge) => {
                          const isOut = edge.source === node.id;
                          const peer = nodeMap.get(isOut ? edge.target : edge.source);
                          if (!peer) return null;
                          const dotColor = EDGE_COLORS[edge.type] ?? EDGE_COLORS.neutral;
                          return (
                            <span
                              key={edge.id}
                              className={twMerge(
                                'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                                node.layer === 2
                                  ? 'bg-[#3C4043]/60 text-[#E8EAED] border-[#5F6368]'
                                  : 'bg-white/90 text-[#3C4043] border-[#DADCE0]'
                              )}
                            >
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: dotColor }}
                                aria-hidden="true"
                              />
                              <span>
                                {isOut ? `→ ${peer.title}` : `← ${peer.title}`}
                                {edge.label ? ` (${edge.label})` : ''}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
