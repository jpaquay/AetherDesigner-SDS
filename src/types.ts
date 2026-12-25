export type FilterType =
  | 'All Views'
  | 'Zero-Trust Perimeter'
  | 'Smart SDLC AI Workflows'
  | 'Shift-Left Security'
  | 'SLSA Supply Chain'
  | 'Binary Auth Policy';

export type LayerId = 1 | 2 | 3 | 4 | 5;

export interface LayerMeta {
  id: LayerId;
  code: string;
  title: string;
  subtitle: string;
  y: number;
}

export interface NodeData {
  id: string;
  title: string;
  layer: LayerId;
  categories: FilterType[];
  gcpProduct: string;
  description: string;
  statusBadges: string[];
  payloadLabel: string;
  payload: string;
  x: number;
  y: number;
  icon: string;
  docsUrl: string;
  ossAlternatives: string;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  type: 'success' | 'warning' | 'neutral' | 'error';
  animated: boolean;
  label?: string;
  routeHint?: 'gutter-right' | 'local-right';
}
