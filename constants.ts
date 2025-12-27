
import { VisualStyle, AspectRatio } from './types';

export const DAILY_LIMIT = 100;
export const STORAGE_KEY_USAGE = 'mubhir_usage_count';
export const STORAGE_KEY_DATE = 'mubhir_usage_date';

export const LENS_OPTIONS = [
  '35mm cinematic lens',
  '50mm prime lens',
  '85mm portrait lens',
  'Anamorphic lens'
];

export const DEFAULT_CONFIG = {
  character: '',
  scene: '',
  style: VisualStyle.CINEMATIC,
  lens: LENS_OPTIONS[0],
  ratio: AspectRatio.LANDSCAPE,
};
