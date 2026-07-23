import type { IconDef } from './types';

export const ICONS: IconDef[] = [
  {
    id: 'readme',
    label: 'README.txt',
    icon: 'ph ph-file-text',
    kind: 'readme',
    title: 'README.txt',
    width: 360,
    height: 280,
  },
  { id: 'work', label: 'Work', icon: 'ph ph-folder', kind: 'work', title: 'Work', width: 380, height: 320 },
  { id: 'snow', label: 'Snow', icon: 'ph ph-folder', kind: 'snow', title: 'Snow', width: 400, height: 340 },
  {
    id: 'music',
    label: 'Music',
    icon: 'ph ph-boombox',
    kind: 'music',
    title: 'player.exe',
    width: 380,
    height: 320,
  },
  {
    id: 'about',
    label: 'About Me',
    icon: 'ph ph-user-circle',
    kind: 'about',
    title: 'about.txt',
    width: 360,
    height: 340,
  },
  { id: 'trash', label: 'Trash', icon: 'ph ph-trash', kind: 'trash', title: 'Trash', width: 260, height: 160 },
];
