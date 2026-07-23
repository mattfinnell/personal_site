import type { WindowInstance } from './types';
import type { WindowManager } from './useWindowManager';
import { WorkWindow } from './windows/WorkWindow';
import { SnowWindow } from './windows/SnowWindow';
import { PhotoViewerWindow } from './windows/PhotoViewerWindow';
import { MusicWindow } from './windows/MusicWindow';
import { AboutWindow } from './windows/AboutWindow';
import { ReadmeWindow } from './windows/ReadmeWindow';
import { TrashWindow } from './windows/TrashWindow';

export function renderWindowContent(win: WindowInstance, manager: WindowManager) {
  switch (win.kind) {
    case 'work':
      return <WorkWindow />;
    case 'snow':
      return <SnowWindow manager={manager} />;
    case 'photo':
      return <PhotoViewerWindow mtn={(win.payload?.mtn as string) ?? ''} />;
    case 'music':
      return <MusicWindow />;
    case 'about':
      return <AboutWindow />;
    case 'readme':
      return <ReadmeWindow />;
    case 'trash':
      return <TrashWindow />;
    default:
      return null;
  }
}
