import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { FilterType, NodeData } from './types';
import { initialEdges, initialNodes, layers } from './data';
import { TopBar } from './components/TopBar';
import { NodeCard } from './components/NodeCard';
import { EDGE_COLORS, EdgeRenderer } from './components/EdgeRenderer';
import { Inspector } from './components/Inspector';
import { MobileTopologyList } from './components/MobileTopologyList';
import {
  ReactZoomPanPinchContentRef,
  TransformComponent,
  TransformWrapper,
  useControls,
} from 'react-zoom-pan-pinch';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const CANVAS_WIDTH = 1640;
const CANVAS_HEIGHT = 1500;
const NODE_BOUNDS = { minX: 20, maxX: 1580, minY: 20, maxY: 1460 };

const EDGE_LEGEND = [
  { label: 'Verified flow', color: EDGE_COLORS.success },
  { label: 'Artifact / Telemetry', color: EDGE_COLORS.neutral },
  { label: 'Continuous Validation', color: EDGE_COLORS.warning },
  { label: 'Shift-left block', color: EDGE_COLORS.error },
];

function computeCanvasFit(viewportW: number, viewportH: number) {
  const pad = 32;
  const boundsW = NODE_BOUNDS.maxX - NODE_BOUNDS.minX;
  const boundsH = NODE_BOUNDS.maxY - NODE_BOUNDS.minY;
  const fitScale = Math.min(
    1,
    Math.max(0.28, Math.min((viewportW - pad) / boundsW, (viewportH - pad) / boundsH))
  );
  const scale = Number(fitScale.toFixed(3));
  const x = (viewportW - boundsW * scale) / 2 - NODE_BOUNDS.minX * scale;
  const y = Math.max(12, (viewportH - boundsH * scale) / 2) - NODE_BOUNDS.minY * scale;
  return { x, y, scale };
}

const Controls = ({
  scale,
  containerRef,
  reduceMotion,
}: {
  scale: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
  reduceMotion: boolean;
}) => {
  const { zoomIn, zoomOut, setTransform } = useControls();
  const handleReset = () => {
    const rect = containerRef.current?.getBoundingClientRect();
    const { x, y, scale: fitScale } = computeCanvasFit(
      rect?.width || 1280,
      rect?.height || 720
    );
    setTransform(x, y, fitScale, reduceMotion ? 0 : 200);
  };
  return (
    <div
      className="absolute bottom-5 left-5 flex items-center gap-3 z-20"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="bg-white rounded-lg shadow-lg border border-[#DADCE0] p-1 flex"
        role="group"
        aria-label="Canvas zoom controls"
      >
        <button
          type="button"
          onClick={() => zoomOut()}
          aria-label="Zoom out canvas"
          title="Zoom out"
          className="p-1.5 hover:bg-gray-100 rounded text-[#3C4043] transition-colors cursor-pointer"
        >
          <ZoomOut size={16} aria-hidden="true" />
        </button>
        <div className="w-px bg-[#DADCE0] my-1 mx-1" aria-hidden="true" />
        <button
          type="button"
          onClick={() => zoomIn()}
          aria-label="Zoom in canvas"
          title="Zoom in"
          className="p-1.5 hover:bg-gray-100 rounded text-[#3C4043] transition-colors cursor-pointer"
        >
          <ZoomIn size={16} aria-hidden="true" />
        </button>
        <div className="w-px bg-[#DADCE0] my-1 mx-1" aria-hidden="true" />
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset canvas view"
          title="Fit architecture to viewport"
          className="p-1.5 hover:bg-gray-100 rounded text-[#3C4043] transition-colors cursor-pointer"
        >
          <RotateCcw size={15} aria-hidden="true" />
        </button>
      </div>
      <div className="bg-white px-3 py-1.5 rounded-full shadow-lg border border-[#DADCE0] text-xs font-medium text-[#3C4043]">
        Canvas Scale: {Math.round(scale * 100)}%
      </div>
    </div>
  );
};

export default function App() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('All Views');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    try {
      const stored = window.localStorage.getItem('netdev_reduce_motion');
      if (stored === 'true') return true;
      if (stored === 'false') return false;
    } catch {}
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const transformRef = useRef<ReactZoomPanPinchContentRef | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotion ? 'true' : 'false';
  }, [reduceMotion]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq || typeof mq.addEventListener !== 'function') return;
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem('netdev_reduce_motion') !== null) return;
      } catch {}
      setReduceMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const fitCanvasToContainer = useCallback(() => {
    const rect = canvasContainerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0 || !transformRef.current) return;
    const { x, y, scale: fitScale } = computeCanvasFit(rect.width, rect.height);
    transformRef.current.setTransform(x, y, fitScale, 0);
    setScale(fitScale);
  }, []);

  useEffect(() => {
    const onResize = () => fitCanvasToContainer();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitCanvasToContainer]);

  const handleToggleReduceMotion = () => {
    setReduceMotion((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('netdev_reduce_motion', String(next));
      } catch {}
      return next;
    });
  };

  const selectedNode = useMemo(
    () => (selectedNodeId ? initialNodes.find((n) => n.id === selectedNodeId) || null : null),
    [selectedNodeId]
  );

  const visibleNodes = useMemo(
    () =>
      initialNodes.filter(
        (n) => activeFilter === 'All Views' || n.categories.includes(activeFilter)
      ),
    [activeFilter]
  );

  const isFaded = useCallback(
    (nodeId: string) => {
      if (activeFilter === 'All Views') return false;
      const node = initialNodes.find((n) => n.id === nodeId);
      if (!node) return false;
      return !node.categories.includes(activeFilter);
    },
    [activeFilter]
  );

  const handleFilterChange = (nextFilter: FilterType) => {
    setActiveFilter(nextFilter);
    if (selectedNodeId && nextFilter !== 'All Views') {
      const current = initialNodes.find((n) => n.id === selectedNodeId);
      if (current && !current.categories.includes(nextFilter)) {
        setSelectedNodeId(null);
      }
    }
    if (typeof (window as any).ndTrack === 'function') {
      (window as any).ndTrack('filter_change', { filter_name: nextFilter });
    }
  };

  const handleSelectNode = (node: NodeData) => {
    setSelectedNodeId((prev) => {
      const next = prev === node.id ? null : node.id;
      if (next && typeof (window as any).ndTrack === 'function') {
        (window as any).ndTrack('node_inspect', { node_id: node.id });
      }
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <div className="flex flex-col h-screen w-full bg-[#F8F9FA] text-[#202124] overflow-hidden font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:bg-[#1967D2] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>

        <TopBar
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
          reduceMotion={reduceMotion}
          onToggleReduceMotion={handleToggleReduceMotion}
        />

        <div
          role="region"
          aria-label="Topology introduction"
          className="px-4 sm:px-6 py-2 bg-white border-b border-[#DADCE0] text-[13px] text-[#3C4043] flex flex-wrap items-center justify-between gap-x-4 gap-y-1 shrink-0 z-10"
        >
          <span>
            5-layer Google Cloud reference topology connecting Chrome Enterprise / IAP access, VPC-SC perimeters,{' '}
            <strong>SLSA Build Level 3</strong> provenance, Binary Authorization, and SPIFFE / PQC runtime posture. Click any node to inspect its illustrative payload.
          </span>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://web3.netdev.be/blog/2026-06-06-beyond-the-perimeter-zero-trust-pqc-horizon/"
              target="_self"
              className="text-[#1967D2] font-medium hover:underline whitespace-nowrap"
            >
              Zero-Trust &amp; PQC essay →
            </a>
            <span className="text-[#5F6368]" aria-hidden="true">·</span>
            <a
              href="https://web3.netdev.be/garage/#simulators"
              target="_self"
              className="text-[#1967D2] font-medium hover:underline whitespace-nowrap"
            >
              Conceptual v0.1 SLSA L4 lab →
            </a>
          </div>
        </div>

        <main id="main-content" tabIndex={-1} className="flex-1 flex overflow-hidden relative">
          {/* Desktop Dot Grid */}
          <div
            className="hidden md:block absolute inset-0 z-0 opacity-50 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#DADCE0 1px, transparent 0)',
              backgroundSize: '16px 16px',
            }}
            aria-hidden="true"
          />

          {/* Desktop Interactive Canvas */}
          <div
            ref={canvasContainerRef}
            role="region"
            aria-label="Zero-Trust and SLSA L3 architecture canvas"
            onPointerDown={(e) => {
              pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
            }}
            onClick={(e) => {
              const start = pointerDownPosRef.current;
              pointerDownPosRef.current = null;
              if (start) {
                const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
                if (dist > 5) return;
              }
              if (selectedNodeId) setSelectedNodeId(null);
            }}
            className="hidden md:flex flex-1 relative z-10 overflow-hidden cursor-grab active:cursor-grabbing"
          >
            <TransformWrapper
              ref={transformRef}
              initialScale={1}
              minScale={0.25}
              maxScale={2.5}
              centerOnInit={false}
              doubleClick={{ disabled: false, mode: 'reset' }}
              onInit={(ref) => {
                transformRef.current = ref;
                const rect = canvasContainerRef.current?.getBoundingClientRect();
                const { x, y, scale: fitScale } = computeCanvasFit(
                  rect?.width || 1280,
                  rect?.height || 720
                );
                ref.setTransform(x, y, fitScale, 0);
                setScale(fitScale);
              }}
              onTransform={(_ref, state) => {
                const nextScale = Math.round(state.scale * 100) / 100;
                setScale((prev) => (Math.abs(prev - nextScale) >= 0.01 ? nextScale : prev));
              }}
            >
              {() => (
                <>
                  <TransformComponent
                    wrapperStyle={{ width: '100%', height: '100%' }}
                    contentStyle={{ transformOrigin: '0% 0%' }}
                  >
                    <div
                      className="relative"
                      style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
                    >
                      {/* L1-L5 Horizontal Swimlanes & Left-Rail Semantic H2 Headers */}
                      {layers.map((layer, idx) => (
                        <div
                          key={layer.id}
                          className={twMerge(
                            'absolute rounded-2xl border pointer-events-none',
                            idx % 2 === 0
                              ? 'bg-white/65 border-[#E8EAED]'
                              : 'bg-[#F1F3F4]/55 border-[#DADCE0]/70'
                          )}
                          style={{
                            left: 16,
                            top: layer.y - 124,
                            width: CANVAS_WIDTH - 32,
                            height: 248,
                          }}
                        >
                          <div
                            className="absolute flex flex-col justify-center z-10"
                            style={{ left: 8, top: 80, width: 176, height: 88 }}
                          >
                            <span className="inline-flex w-fit items-center px-2 py-0.5 rounded bg-[#E8F0FE] text-[#1967D2] text-[11px] font-bold tracking-wider mb-1">
                              {layer.code}
                            </span>
                            <h2 className="text-sm font-semibold text-[#202124] leading-snug">
                              {layer.title}
                            </h2>
                            <p className="text-xs text-[#5F6368] mt-0.5 leading-snug">
                              {layer.subtitle}
                            </p>
                          </div>
                        </div>
                      ))}

                      <EdgeRenderer
                        edges={initialEdges}
                        nodes={initialNodes}
                        isFaded={isFaded}
                        reduceMotion={reduceMotion}
                      />

                      {initialNodes.map((node) => (
                        <NodeCard
                          key={node.id}
                          node={node}
                          isActive={selectedNodeId === node.id}
                          isFaded={isFaded(node.id)}
                          onClick={handleSelectNode}
                        />
                      ))}
                    </div>
                  </TransformComponent>
                  <Controls
                    scale={scale}
                    containerRef={canvasContainerRef}
                    reduceMotion={reduceMotion}
                  />
                </>
              )}
            </TransformWrapper>

            {/* Compact Edge Color Legend */}
            <div
              role="region"
              aria-label="Edge flow legend"
              onClick={(e) => e.stopPropagation()}
              className="hidden lg:flex flex-wrap items-center gap-3 absolute bottom-5 right-5 z-20 bg-white/95 px-3.5 py-2 rounded-lg shadow-lg border border-[#DADCE0] text-xs font-medium text-[#3C4043]"
            >
              {EDGE_LEGEND.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Mobile Responsive 5-Layer List */}
          <MobileTopologyList
            layers={layers}
            nodes={initialNodes}
            edges={initialEdges}
            activeFilter={activeFilter}
            selectedNodeId={selectedNodeId}
            onSelectNode={handleSelectNode}
            onResetFilter={() => handleFilterChange('All Views')}
          />

          <Inspector
            node={selectedNode}
            nodes={visibleNodes.length > 0 ? visibleNodes : initialNodes}
            onSelectNode={(nextNode) => setSelectedNodeId(nextNode.id)}
            onClose={() => setSelectedNodeId(null)}
          />
        </main>

        {/* Honest Static Reference Footer */}
        <footer className="min-h-9 py-1.5 bg-[#202124] text-white flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 sm:px-6 shrink-0 text-xs font-mono tracking-wider z-20">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-[#E8EAED]">
              STATIC REFERENCE TOPOLOGY · 5 LAYERS · EUROPE-WEST1
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="https://github.com/jpaquay/AetherDesigner-SDS"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E8EAED] hover:text-white underline"
            >
              GitHub
            </a>
            <a
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E8EAED] hover:text-white underline"
            >
              CC BY-NC-SA 4.0
            </a>
            <a
              href="https://web3.netdev.be/privacy/"
              target="_self"
              className="text-[#E8EAED] hover:text-white underline"
            >
              Privacy
            </a>
            <a
              href="/.well-known/security.txt"
              target="_self"
              className="text-[#E8EAED] hover:text-white underline"
            >
              security.txt
            </a>
            <button
              type="button"
              data-nd-consent
              aria-label="Cookie settings"
              className="text-[#E8EAED] hover:text-white underline bg-transparent border-0 cursor-pointer text-xs font-mono tracking-wider p-0"
            >
              COOKIES
            </button>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
