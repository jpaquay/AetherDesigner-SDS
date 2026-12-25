import React from 'react';
import { EdgeData, NodeData } from '../types';

interface EdgeRendererProps {
  edges: EdgeData[];
  nodes: NodeData[];
  isFaded: (nodeId: string) => boolean;
  reduceMotion?: boolean;
}

export function EdgeRenderer({ edges, nodes, isFaded, reduceMotion = false }: EdgeRendererProps) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ overflow: 'visible' }}>
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <marker id="arrow-success" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#34A853" />
        </marker>
        <marker id="arrow-error" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#EA4335" />
        </marker>
        <marker id="arrow-warning" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#FBBC04" />
        </marker>
        <marker id="arrow-neutral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#DADCE0" />
        </marker>
      </defs>
      
      {edges.map(edge => {
        const source = nodeMap.get(edge.source);
        const target = nodeMap.get(edge.target);
        if (!source || !target) return null;

        const faded = isFaded(source.id) || isFaded(target.id);
        
        let color = '#DADCE0'; // Neutral
        if (edge.type === 'success') color = '#34A853';
        if (edge.type === 'error') color = '#EA4335';
        if (edge.type === 'warning') color = '#FBBC04';
        if (edge.type === 'neutral') color = '#4285F4'; // Using blue for neutral flows to match GCP vibe better

        const markerId = `url(#arrow-${edge.type === 'neutral' ? 'neutral' : edge.type})`;

        // Simple routing
        // Connect from bottom of source to top of target if flowing downwards
        // Or sides if flowing horizontally
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        
        let sx = source.x;
        let sy = source.y + 60; // Bottom of card
        let tx = target.x;
        let ty = target.y - 60; // Top of card

        // If they are on the same layer, route side to side
        if (Math.abs(dy) < 50) {
          sy = source.y;
          ty = target.y;
          sx = source.x + (dx > 0 ? 140 : -140);
          tx = target.x + (dx > 0 ? -140 : 140);
        }

        // Generate a smooth cubic bezier curve
        let pathD = '';
        if (Math.abs(dy) < 50) {
          // Horizontal flow
          const cpX = sx + (tx - sx) / 2;
          pathD = `M ${sx} ${sy} C ${cpX} ${sy}, ${cpX} ${ty}, ${tx} ${ty}`;
        } else {
          // Vertical flow
          // Adjust if it's a feedback loop (going up)
          if (dy < 0) {
             const cp1X = sx + 200;
             const cp1Y = sy + 100;
             const cp2X = tx + 200;
             const cp2Y = ty - 100;
             sx = source.x + 140; // Right side
             tx = target.x + 140; // Right side
             pathD = `M ${sx} ${sy - 60} C ${cp1X} ${sy - 60}, ${cp2X} ${ty + 60}, ${tx} ${ty + 60}`;
          } else {
             const cpY = sy + (ty - sy) / 2;
             pathD = `M ${sx} ${sy} C ${sx} ${cpY}, ${tx} ${cpY}, ${tx} ${ty}`;
          }
        }

        return (
          <g key={edge.id} style={{ opacity: faded ? 0.1 : 1, transition: 'opacity 0.3s' }}>
            <path
              id={`path-${edge.id}`}
              d={pathD}
              fill="none"
              stroke={color}
              strokeWidth="2"
              markerEnd={markerId}
              className={edge.animated && !faded ? 'opacity-50' : ''}
            />
            {edge.animated && !faded && !reduceMotion && (
              <circle r="4" fill={color} filter="url(#glow)">
                <animateMotion dur={edge.type === 'error' ? '1.5s' : '3s'} repeatCount="indefinite">
                  <mpath href={`#path-${edge.id}`} />
                </animateMotion>
              </circle>
            )}
            {edge.label && (
              <text
                x={sx + (tx - sx) / 2}
                y={sy + (ty - sy) / 2 - 10}
                fill={color}
                fontSize="12"
                fontWeight="bold"
                textAnchor="middle"
              >
                {edge.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
