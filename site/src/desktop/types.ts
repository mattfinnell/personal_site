export interface WindowInstance {
  id: string;
  kind: string;
  title: string;
  icon: string;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  payload?: Record<string, unknown>;
}

export interface IconDef {
  id: string;
  label: string;
  icon: string;
  kind: string;
  title: string;
  width: number;
  height: number;
}
