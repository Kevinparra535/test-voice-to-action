import { Platform } from 'react-native';

import { VoiceTheme } from '../types';

export const defaultTheme: VoiceTheme = {
  colors: {
    primary: '#2D7EF8',
    error: '#E74446',
    background: '#0A1628',
    surface: 'rgba(255,255,255,0.03)',
    border: 'rgba(255,255,255,0.10)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255,255,255,0.60)',
    textMuted: 'rgba(255,255,255,0.31)',
    inputBackground: 'rgba(255,255,255,0.07)',
    inputBorder: 'rgba(255,255,255,0.09)',
  },
  fonts: {
    heading: { fontFamily: 'System', fontSize: 18, fontWeight: '500' },
    body: { fontFamily: 'System', fontSize: 15 },
    bodyBold: { fontFamily: 'System', fontSize: 15, fontWeight: '600' },
    small: { fontFamily: 'System', fontSize: 13 },
    input: { fontFamily: 'System', fontSize: 15 },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  borderRadius: {
    sm: 8,
    lg: 16,
  },
  fab: {
    size: 60,
    shadow: Platform.select({
      ios: {
        shadowColor: '#2D7EF8',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
      default: {},
    }),
  },
};
