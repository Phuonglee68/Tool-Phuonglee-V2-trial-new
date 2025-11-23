
export enum AspectRatio {
  SQUARE = '1:1',
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
  RATIO_4_3 = '4:3'
}

export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
}

export enum AppRoute {
  REMOVE_BG = '/remove-bg',
  AD_COMPOSE = '/', // Default/Highlighted as per prompt
  PRODUCT_SHOT = '/product-shot',
  TRAVEL = '/travel',
  AVATAR = '/avatar',
  TEXT_TO_IMG = '/text-to-img',
  EDIT_IMG = '/edit-img',
  IMG_PROMPT = '/img-prompt',
  TTS = '/tts'
}
