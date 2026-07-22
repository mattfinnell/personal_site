import type { LinkItem, WorkEntry } from '../types';

export const aboutLinks: LinkItem[] = [
  {
    href: 'https://sagewellness.fyi/',
    icon: 'ph ph-leaf',
    title: 'Sage Wellness',
    subtitle: 'sagewellness.fyi',
  },
  {
    href: 'https://github.com/mattfinnell',
    icon: 'ph ph-github-logo',
    title: 'GitHub',
    subtitle: '@mattfinnell',
  },
  {
    href: 'https://www.linkedin.com/in/mattfinnell/',
    icon: 'ph ph-linkedin-logo',
    title: 'LinkedIn',
    subtitle: 'in/mattfinnell',
  },
  {
    href: 'https://soundcloud.com/mattfinnell',
    icon: 'ph ph-soundcloud-logo',
    title: 'SoundCloud',
    subtitle: '@mattfinnell',
  },
];

export const workEntries: WorkEntry[] = [
  {
    href: 'https://sagewellness.fyi/',
    eyebrow: 'Founder · Current',
    eyebrowIcon: 'ph ph-arrow-up-right',
    title: 'Sage Wellness',
    description:
      'Founder & builder. Designing and shipping the whole stack — product, platform, and everything users touch.',
    tags: [{ label: 'FULLSTACK', variant: 'fill' }, { label: 'PRODUCT' }],
    accent: 'rust',
  },
  {
    eyebrow: 'Previously',
    eyebrowIcon: 'ph ph-buildings',
    title: 'Meta',
    description: 'Fullstack software engineer building at scale, shipping features used by a whole lot of people.',
    tags: [{ label: 'SCALE' }, { label: 'SWE' }],
    accent: 'pine',
  },
  {
    href: 'https://github.com/mattfinnell',
    eyebrow: 'Open source',
    eyebrowIcon: 'ph ph-github-logo',
    title: '@mattfinnell',
    description: 'Side projects, experiments, and the occasional useful thing. Come poke around the repos.',
    tags: [{ label: 'GITHUB', variant: 'outline-ink' }],
    accent: 'ink',
  },
];
