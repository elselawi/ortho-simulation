import type { Difficulty } from '../../shared/types';
import type { TranslationKey } from '../i18n/strings';

export const DIFFICULTY_LABEL_KEYS: Record<Difficulty, TranslationKey> = {
  basic: 'difficulty.basic',
  medium: 'difficulty.medium',
  hard: 'difficulty.hard'
};
