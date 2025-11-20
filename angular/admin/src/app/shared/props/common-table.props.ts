export interface Action {
  label: string;
  type: 'navigation' | 'act';
  callback?: (row: any) => void;
  url?: string;
  popup?: boolean;
  title?: string;
  question?: string;
  icon?: string;
  params?:boolean
}

export interface FilterConfig {
  type: 'text' | 'date' | 'select' | 'multi-select';
  field: string;
  label: string;
  placeholder?: string;
  options?: { value: string | number; label: string }[];
  multi?: boolean; // Add this for multi-select support
}