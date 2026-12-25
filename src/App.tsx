import React, { useEffect, useState, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import { FilterType } from './types';
import { initialNodes, initialEdges } from './data';
import { TopBar } from './components/TopBar';
import { NodeCard } from './components/NodeCard';
import { EdgeRenderer } from './components/EdgeRenderer';
import { Inspector } from './components/Inspector';
import { TransformWrapper, TransformComponent, useControls } from 'react-zoom-pan-pinch';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

const NODE_BOUNDS = { minX: 260, maxX: 1340, minY: 40, maxY: 1420 };

function computeCanvasFit(viewportW: number, viewportH: number) {
  const pad = 48;
  const boundsW = NODE_BOUNDS.maxX - NODE_BOUNDS.minX;
  const boundsH = NODE_BOUNDS.maxY - NODE_BOUNDS.minY;
  const fitScale = Math.min(
    1,
    Math.max(0.45, Math.min((viewportW - pad) / boundsW, (viewportH - pad) / boundsH))
  );
  const scale = Number(fitScale.toFixed(3));
  const x = (viewportW - boundsW * scale) / 2 - NODE_BOUNDS.minX * scale;
  const y = Math.max(24, (viewportH - boundsH * scale) / 2) - NODE_BOUNDS.minY * scale;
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
    <div className="absolute bottom-6 left-6 flex items-center gap-3 z-30">
       <div className="bg-white rounded-lg shadow-lg border border-[#DADCE0] p-1 flex" role="group" aria-label="Canvas zoom controls">
          <button
            type="button"
            onClick={() => zoomOut()}
            aria-label="Zoom out canvas"
            title="Zoom out"
            className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition-colors"
          >
            <ZoomOut size={16} aria-hidden="true" />
          </button>
          <div className="w-px bg-[#DADCE0] my-1 mx-1"></div>
          <button
            type="button"
            onClick={() => zoomIn()}
            aria-label="Zoom in canvas"
            title="Zoom in"
            className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition-colors"
          >
            <ZoomIn size={16} aria-hidden="true" />
          </button>
          <div className="w-px bg-[#DADCE0] my-1 mx-1"></div>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset canvas view"
            title="Fit architecture to viewport"
            className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition-colors"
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

  const handleToggleReduceMotion = () => {
    setReduceMotion((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('netdev_reduce_motion', String(next));
      } catch {}
      return next;
    });
  };

  const selectedNode = selectedNodeId ? initialNodes.find(n => n.id === selectedNodeId) || null : null;

  const isFaded = (nodeId: string) => {
    if (activeFilter === 'All Views') return false;
    const node = initialNodes.find(n => n.id === nodeId);
    if (!node) return false;
    return !node.categories.includes(activeFilter);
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
        onFilterChange={(f) => {
          setActiveFilter(f);
          if (typeof (window as any).ndTrack === 'function') {
            (window as any).ndTrack('filter_change', { filter_name: f });
          }
        }}
        reduceMotion={reduceMotion}
        onToggleReduceMotion={handleToggleReduceMotion}
      />

      <div
        role="region"
        aria-label="Topology introduction"
        className="px-6 py-2 bg-[#F8F9FA] border-b border-[#DADCE0] text-[13px] text-[#3C4043] flex flex-wrap items-center justify-between gap-2 shrink-0 z-10"
      >
        <span>
          Interactive 4-tier Google Cloud Software Delivery Shield topology (<strong>SLSA Build Level 3</strong> hermetic provenance &amp; Binary Authorization). Click any node to inspect its attestation payload.
        </span>
        <a
          href="https://web3.netdev.be/garage/#simulators"
          className="text-[#1967D2] font-medium hover:underline whitespace-nowrap"
        >
          Conceptual SLSA L4 simulator in Garage →
        </a>
      </div>

      <main id="main-content" tabIndex={-1} className="flex-1 flex overflow-hidden relative">
        {/* Interactive Background Grid via inline style */}
        <div 
          className="absolute inset-0 z-0 opacity-50 pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(#DADCE0 1px, transparent 0)', backgroundSize: '16px 16px' }} 
        />

        <div ref={canvasContainerRef} className="flex-1 relative z-10 overflow-hidden cursor-grab active:cursor-grabbing">
          <TransformWrapper
            initialScale={1}
            minScale={0.35}
            maxScale={2.5}
            centerOnInit={false}
            doubleClick={{ disabled: false, mode: 'reset' }}
            onInit={(ref) => {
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
                <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
                  <div className="w-[1600px] h-[1600px] relative">
                    <EdgeRenderer edges={initialEdges} nodes={initialNodes} isFaded={isFaded} reduceMotion={reduceMotion} />
                    {initialNodes.map(node => (
                      <NodeCard
                        key={node.id}
                        node={node}
                        isActive={selectedNodeId === node.id}
                        isFaded={isFaded(node.id)}
                        onClick={(n) => {
                          setSelectedNodeId(prev => {
                            const next = prev === n.id ? null : n.id;
                            if (next && typeof (window as any).ndTrack === 'function') {
                              (window as any).ndTrack('node_inspect', { node_id: n.id });
                            }
                            return next;
                          });
                        }}
                      />
                    ))}
                  </div>
                </TransformComponent>
                <Controls scale={scale} containerRef={canvasContainerRef} reduceMotion={reduceMotion} />
              </>
            )}
          </TransformWrapper>
        </div>

        {/* Mini Map Approximation */}
        <div className="absolute bottom-6 right-6 lg:right-80 w-32 h-24 bg-white border border-[#DADCE0] rounded-lg shadow-2xl z-30 p-2 overflow-hidden opacity-90 hidden md:block">
          <div className="w-full h-full bg-[#F8F9FA] relative rounded border border-[#E8EAED]">
            <div className="absolute top-2 left-2 w-4 h-4 bg-[#4285F4] rounded-sm opacity-50"></div>
            <div className="absolute top-4 left-8 w-4 h-2 bg-[#202124] rounded-sm opacity-50"></div>
            <div className="absolute top-10 left-14 w-4 h-4 bg-[#FBBC04] rounded-sm opacity-50"></div>
            <div className="absolute top-6 left-20 w-4 h-3 bg-[#34A853] rounded-sm opacity-50"></div>
            {/* Viewport Indicator mock */}
            <div className="absolute inset-0 border border-[#4285F4] rounded shadow-[0_0_0_100px_rgba(255,255,255,0.4)] transition-transform duration-300" style={{ transform: `scale(${1/scale})` }}></div>
          </div>
        </div>

        <Inspector node={selectedNode} onClose={() => setSelectedNodeId(null)} />
      </main>

      {/* Footer Status Bar */}
      <footer className="min-h-9 py-1.5 bg-[#202124] text-white flex flex-wrap items-center justify-between gap-2 px-6 shrink-0 text-xs font-mono tracking-wider z-20">
        <div className="flex gap-4 md:gap-6 overflow-x-auto whitespace-nowrap">
          <span className="flex items-center gap-2"><span className={reduceMotion ? "w-2 h-2 bg-[#34A853] rounded-full" : "w-2 h-2 bg-[#34A853] rounded-full animate-pulse"}></span> CLOUD_CODE: RUNNING</span>
          <span className="flex items-center gap-2"><span className="w-2 h-2 bg-[#34A853] rounded-full"></span> BINARY_AUTH: ENFORCED</span>
          <span className="flex items-center gap-2"><span className="w-2 h-2 bg-[#FBBC04] rounded-full"></span> SLSA_LEVEL: 3</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-nd-consent
            aria-label="Cookie settings"
            className="opacity-90 hover:opacity-100 underline bg-transparent border-0 text-white cursor-pointer text-xs font-mono tracking-wider p-0"
          >
            COOKIES
          </button>
          <span className="opacity-75 hidden md:block">GCP_SDS_ARCH_V2.0 // GEMINI_ENGINE_ACTIVE</span>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}
