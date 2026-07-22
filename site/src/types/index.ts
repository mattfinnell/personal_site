export interface Photo {
  id: string;
  mtn: string;
}

export interface LinkItem {
  href: string;
  icon: string;
  title: string;
  subtitle: string;
}

export interface WorkTag {
  label: string;
  variant?: 'fill' | 'outline-ink';
}

export interface WorkEntry {
  href?: string;
  eyebrow: string;
  eyebrowIcon: string;
  title: string;
  description: string;
  tags: WorkTag[];
  accent: 'rust' | 'pine' | 'ink';
}
