
export enum VisualStyle {
  CINEMATIC = 'cinematic realistic',
  PIXAR = 'pixar style, 3d render',
  ANIME = 'anime cinematic, high detail',
  STYLIZED_3D = 'stylized 3d, unreal engine 5',
  DARK_THRILLER = 'dark thriller cinematic, low key lighting'
}

export enum CameraShot {
  WIDE = 'wide establishing shot',
  MEDIUM = 'medium cinematic shot',
  CLOSEUP = 'close-up emotional shot',
  DYNAMIC = 'dynamic low angle action shot'
}

export enum AspectRatio {
  SQUARE = '1:1',
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16'
}

export interface StoryboardConfig {
  character: string;
  scene: string;
  style: VisualStyle;
  lens: string;
  ratio: AspectRatio;
  referenceImage?: string; // base64
}

export interface GeneratedFrame {
  id: string;
  imageUrl: string;
  shotType: CameraShot;
  timestamp: number;
}
