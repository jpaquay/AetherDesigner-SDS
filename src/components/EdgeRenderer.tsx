import React from 'react';
import { EdgeData, NodeData } from '../types';
import { HALF_H, HALF_W } from './NodeCard';

interface EdgeRendererProps {
  edges: EdgeData[];
  nodes: NodeData[];
  isFaded: (nodeId: string) => boolean;
  reduceMotion?: boolean;
}

export const EDGE_COLORS: Record<EdgeData['type'], string> = {
  success: '#137333',
  warning: '#B45309',
  neutral: '#1967D2',
  error: '#C5221F',
};

interface Point {
  x: number;
  y: number;
}

function cubicMidpoint(p0: Point, p1: Point, p2: Point, p3: Point): Point {
  return {
    x: 0.125 * p0.x + 0.375 * p1.x + 0.375 * p2.x + 0.125 * p3.x,
    y: 0.125 * p0.y + 0.375 * p1.y + 0.375 * p2.y + 0.125 * p3.y,
  };
}

function computeEdgeGeometry(
  edge: EdgeData,
  source: NodeData,
  target: NodeData
): { pathD: string; labelPos: Point } {
  const dx = target.x - source.x;
  const dy = target.y - source.y;

  if (edge.routeHint === 'gutter-right') {
    const p0: Point = { x: source.x + HALF_W, y: source.y };
    const gutterX = source.x + HALF_W + 140;
    const gapY = target.y + HALF_H + 56;
    const elbow: Point = { x: source.x + HALF_W + 50, y: gapY };
    const p1: Point = { x: gutterX, y: source.y };
    const p2: Point = { x: gutterX, y: gapY };

    const p3: Point = { x: target.x + 100, y: target.y + HALF_H };
    const cp3: Point = { x: target.x + 400, y: gapY };
    const cp4: Point = { x: target.x + 120, y: gapY };

    const pathD = `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${elbow.x} ${elbow.y} C ${cp3.x} ${cp3.y}, ${cp4.x} ${cp4.y}, ${p3.x} ${p3.y}`;
    return { pathD, labelPos: cubicMidpoint(p0, p1, p2, elbow) };
  }

  if (edge.routeHint === 'local-right') {
    const p0: Point = { x: source.x + HALF_W, y: source.y - 20 };
    const p1: Point = { x: source.x + 240, y: source.y - 40 };
    const p2: Point = { x: target.x + 240, y: target.y + 40 };
    const p3: Point = { x: target.x + HALF_W, y: target.y + 20 };
    return {
      pathD: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
      labelPos: cubicMidpoint(p0, p1, p2, p3),
    };
  }

  // Same-layer horizontal flow
  if (Math.abs(dy) < 50) {
    const sign = dx >= 0 ? 1 : -1;
    // If skipping a middle column (e.g. L3 left -> L3 right), arc cleanly in the lower inter-layer gutter
    if (Math.abs(dx) > 500) {
      const gutterY = source.y + HALF_H + 66;
      const p0: Point = { x: source.x + sign * 60, y: source.y + HALF_H };
      const p1: Point = { x: p0.x, y: gutterY };
      const p3: Point = { x: target.x - sign * 60, y: target.y + HALF_H };
      const p2: Point = { x: p3.x, y: gutterY };
      return {
        pathD: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
        labelPos: cubicMidpoint(p0, p1, p2, p3),
      };
    }

    const p0: Point = { x: source.x + sign * HALF_W, y: source.y };
    const p3: Point = { x: target.x - sign * HALF_W, y: target.y };
    const midX = (p0.x + p3.x) / 2;
    const p1: Point = { x: midX, y: p0.y };
    const p2: Point = { x: midX, y: p3.y };
    return {
      pathD: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
      labelPos: cubicMidpoint(p0, p1, p2, p3),
    };
  }

  // Upward diagonal across columns (e.g., n_dev -> n_ide) via empty inter-column channel
  if (dy < 0) {
    const sign = dx >= 0 ? 1 : -1;
    const p0: Point = { x: source.x + sign * HALF_W, y: source.y };
    const p3: Point = { x: target.x - sign * HALF_W, y: target.y + 35 };
    const midX = (p0.x + p3.x) / 2;
    const p1: Point = { x: midX, y: p0.y };
    const p2: Point = { x: midX, y: p3.y };
    return {
      pathD: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
      labelPos: cubicMidpoint(p0, p1, p2, p3),
    };
  }

  // Downward flow (bottom of source -> top of target)
  const p0: Point = { x: source.x, y: source.y + HALF_H };
  const p3: Point = { x: target.x, y: target.y - HALF_H };
  // Offset control-point depth slightly for opposing diagonals so B(0.5) labels never collide
  const weight = dx > 100 ? 0.85 : dx < -100 ? 0.15 : 0.5;
  const cpY = p0.y + (p3.y - p0.y) * weight;
  const p1: Point = { x: p0.x, y: cpY };
  const p2: Point = { x: p3.x, y: cpY };
  return {
    pathD: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`,
    labelPos: cubicMidpoint(p0, p1, p2, p3),
  };
}

export function EdgeRenderer({ edges, nodes, isFaded, reduceMotion = false }: EdgeRendererProps) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {(Object.entries(EDGE_COLORS) as [EdgeData['type'], string][]).map(([type, hex]) => (
          <marker
            key={type}
            id={`arrow-${type}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={hex} />
          </marker>
        ))}
      </defs>

      {edges.map((edge) => {
        const source = nodeMap.get(edge.source);
        const target = nodeMap.get(edge.target);
        if (!source || !target) return null;

        const faded = isFaded(source.id) || isFaded(target.id);
        const color = EDGE_COLORS[edge.type] ?? EDGE_COLORS.neutral;
        const markerId = `url(#arrow-${edge.type})`;
        const { pathD, labelPos } = computeEdgeGeometry(edge, source, target);

        const pillW = edge.label ? Math.max(60, edge.label.length * 7.2 + 18) : 0;
        const pillH = 22;

        return (
          <g key={edge.id} style={{ opacity: faded ? 0.1 : 1, transition: 'opacity 0.25s' }}>
            <path
              id={`path-${edge.id}`}
              d={pathD}
              fill="none"
              stroke={color}
              strokeWidth="2"
              markerEnd={markerId}
              className={edge.animated && !faded ? 'opacity-75' : ''}
            />
            {edge.animated && !faded && !reduceMotion && (
              <circle r="4" fill={color} filter="url(#glow)">
                <animateMotion dur={edge.type === 'error' ? '1.6s' : '3s'} repeatCount="indefinite">
                  <mpath href={`#path-${edge.id}`} />
                </animateMotion>
              </circle>
            )}
            {edge.label && (
              <g>
                <rect
                  x={labelPos.x - pillW / 2}
                  y={labelPos.y - pillH / 2}
                  width={pillW}
                  height={pillH}
                  rx={11}
                  fill="#FFFFFF"
                  fillOpacity={0.96}
                  stroke={color}
                  strokeWidth="1.25"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y + 4}
                  fill={color}
                  fontSize="12"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {edge.label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
