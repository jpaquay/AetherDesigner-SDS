export type FilterType =
  | 'All Views'
  | 'Smart SDLC AI Workflows'
  | 'Shift-Left Security'
  | 'SLSA Supply Chain'
  | 'Binary Auth Policy';

export interface NodeData {
  id: string;
  title: string;
  layer: number;
  categories: FilterType[];
  gcpProduct: string;
  description: string;
  statusBadges: string[];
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
}
