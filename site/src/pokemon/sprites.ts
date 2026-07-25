/**
 * Pixel art defined as character grids. Each row is padded to SPRITE_W at
 * render time, so short rows are fine — see PixelSprite.
 */
export const SPRITE_W = 14;
export const SPRITE_H = 15;

export const PALETTE: Record<string, string> = {
  o: '#17121f', // outline
  k: '#2f2418', // hair
  c: '#eae6dc', // cap
  g: '#3f9b5a', // cap brim / bandana
  s: '#f6cda3', // skin
  h: '#e35b45', // shirt
  H: '#b93f2f', // shirt shadow
  b: '#2c3d6b', // pants
  z: '#17121f', // shoes
  w: '#e8e4d8', // white accents
  y: '#f2c94c', // gold accents
  p: '#8b5cf6', // headphone purple
};

type Frames = [string[], string[], string[]];

/** [stand, left step, right step] — the walk cycle plays stand→L→stand→R. */
export const HERO: Record<'down' | 'up' | 'side', Frames> = {
  down: [
    [
      '....oooooo....',
      '..oocccccco...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..oksssssko...',
      '..oso.ss.oso..',
      '..ossssssso...',
      '...osssssso...',
      '..ohhhhhhhho..',
      '.oshhhhhhhhso.',
      '.oshhhhhhhhso.',
      '..obbbbbbbbo..',
      '..obbboobbbo..',
      '..ozzzooozzo..',
      '...ozo...ozo..',
    ],
    [
      '....oooooo....',
      '..oocccccco...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..oksssssko...',
      '..oso.ss.oso..',
      '..ossssssso...',
      '...osssssso...',
      '..ohhhhhhhho..',
      '.oshhhhhhhhso.',
      '..shhhhhhhhso.',
      '..obbbbbbbbo..',
      '..obbbobbbbo..',
      '..ozzzoobbbo..',
      '..ozzo..ozzo..',
    ],
    [
      '....oooooo....',
      '..oocccccco...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..oksssssko...',
      '..oso.ss.oso..',
      '..ossssssso...',
      '...osssssso...',
      '..ohhhhhhhho..',
      '.oshhhhhhhhso.',
      '.oshhhhhhhhs..',
      '..obbbbbbbbo..',
      '..obbbbobbbo..',
      '..obbboozzzo..',
      '..ozzo..ozzo..',
    ],
  ],
  up: [
    [
      '....oooooo....',
      '..oocccccco...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..okkkkkkko...',
      '..okkkkkkkko..',
      '..okkkkkkko...',
      '...okkkkkko...',
      '..ohhhhhhhho..',
      '.oshhhhhhhhso.',
      '.oshhhhhhhhso.',
      '..obbbbbbbbo..',
      '..obbboobbbo..',
      '..ozzzooozzo..',
      '...ozo...ozo..',
    ],
    [
      '....oooooo....',
      '..oocccccco...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..okkkkkkko...',
      '..okkkkkkkko..',
      '..okkkkkkko...',
      '...okkkkkko...',
      '..ohhhhhhhho..',
      '.oshhhhhhhhso.',
      '..shhhhhhhhso.',
      '..obbbbbbbbo..',
      '..obbbobbbbo..',
      '..ozzzoobbbo..',
      '..ozzo..ozzo..',
    ],
    [
      '....oooooo....',
      '..oocccccco...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..okkkkkkko...',
      '..okkkkkkkko..',
      '..okkkkkkko...',
      '...okkkkkko...',
      '..ohhhhhhhho..',
      '.oshhhhhhhhso.',
      '.oshhhhhhhhs..',
      '..obbbbbbbbo..',
      '..obbbbobbbo..',
      '..obbboozzzo..',
      '..ozzo..ozzo..',
    ],
  ],
  side: [
    [
      '...oooooo.....',
      '..occccccoo...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..okssssso....',
      '..oksoss.o....',
      '..osssssso....',
      '...ossssso....',
      '..ohhhhhho....',
      '..shhhhhhso...',
      '..shhhhhhso...',
      '...obbbbbo....',
      '...obbbbbo....',
      '...ozzzzzo....',
      '...ozzzo......',
    ],
    [
      '...oooooo.....',
      '..occccccoo...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..okssssso....',
      '..oksoss.o....',
      '..osssssso....',
      '...ossssso....',
      '..ohhhhhho....',
      '.shhhhhhho....',
      '.shhhhhhhso...',
      '...obbbbbo....',
      '..obbbbbbo....',
      '..ozzzoozzo...',
      '..ozzo..ozo...',
    ],
    [
      '...oooooo.....',
      '..occccccoo...',
      '.occccccccco..',
      '.ogggggggggo..',
      '..okssssso....',
      '..oksoss.o....',
      '..osssssso....',
      '...ossssso....',
      '..ohhhhhho....',
      '..hhhhhhhso...',
      '..hhhhhhhso...',
      '...obbbbbo....',
      '...obbbbbo....',
      '..ozzoozzzo...',
      '..ozo...ozzo..',
    ],
  ],
};

export const NPC_SPRITES: Record<'rider' | 'dj', string[]> = {
  rider: [
    '....oooooo....',
    '..occcccccco..',
    '.oc.wwwwww.co.',
    '.ocwwwwwwwwco.',
    '..okssssssko..',
    '..oso.ss.oso..',
    '..ossssssso...',
    '...osssssso...',
    '..obbbbbbbbo..',
    '.osbbyyyybbso.',
    '.osbbbbbbbbso.',
    '..obbbbbbbbo..',
    '..obbboobbbo..',
    '..ozzzooozzo..',
    '...ozo...ozo..',
  ],
  dj: [
    '....oooooo....',
    '..ookkkkkkoo..',
    '.opkkkkkkkkpo.',
    '.opkkkkkkkkpo.',
    '.opksssssskpo.',
    '.opso.ss.ospo.',
    '..ossssssso...',
    '...osssssso...',
    '..oooooooooo..',
    '.oowwwwwwwwoo.',
    '.oowwyywwwwoo.',
    '..obbbbbbbbo..',
    '..obbboobbbo..',
    '..ozzzooozzo..',
    '...ozo...ozo..',
  ],
};
