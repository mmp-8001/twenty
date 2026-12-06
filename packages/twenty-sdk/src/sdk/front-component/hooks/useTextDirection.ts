import {
  getLocaleTextDirection,
  type TextDirection,
} from 'twenty-shared/translations';

import { useLocale } from './useLocale';

export const useTextDirection = (): TextDirection =>
  getLocaleTextDirection(useLocale());
