import { useContext } from 'react';

import { VoiceTheme } from '../types';
import { defaultTheme } from '../theme/defaultTheme';

import { VoiceThemeContext } from './VoiceContext';

/** Access the VoiceTheme from any component inside VoiceProvider */
export function useVoiceTheme(): VoiceTheme {
  const ctx = useContext(VoiceThemeContext);
  return ctx ?? defaultTheme;
}
