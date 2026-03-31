import { createContext } from 'react';

import { VoiceViewModel } from '../viewmodel/VoiceViewModel';
import { VoiceTheme } from '../types';

export const VoiceContext = createContext<VoiceViewModel | null>(null);
export const VoiceThemeContext = createContext<VoiceTheme | null>(null);
