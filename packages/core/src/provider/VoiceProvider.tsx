import React, { useMemo } from 'react';

import VoiceFAB from '../components/VoiceFAB';
import VoiceOverlay from '../components/VoiceOverlay';
import { RegexIntentParser } from '../pipeline/RegexIntentParser';
import { VoicePipeline } from '../pipeline/VoicePipeline';
import { defaultTheme } from '../theme/defaultTheme';
import { ExpoTTSAdapter } from '../tts/ExpoTTSAdapter';
import { VoiceProviderConfig, VoiceTheme } from '../types';
import { deepMerge } from '../utils/deepMerge';
import { VoiceViewModel } from '../viewmodel/VoiceViewModel';

import { VoiceContext, VoiceThemeContext } from './VoiceContext';

interface VoiceProviderProps extends VoiceProviderConfig {
  children: React.ReactNode;
}

/**
 * Root provider for the voice accessibility layer.
 * Wraps your app to enable voice interaction via VoiceFAB + VoiceOverlay.
 *
 * No Inversify, no navigation refs — the host app handles business logic via onAction.
 */
export function VoiceProvider({
  stt,
  llm,
  tts,
  onAction,
  theme,
  locale,
  children,
}: VoiceProviderProps) {
  const pipeline = useMemo(
    () =>
      new VoicePipeline(
        stt,
        llm ?? new RegexIntentParser(),
        tts ?? new ExpoTTSAdapter(locale),
      ),
    [stt, llm, tts, locale],
  );

  const vm = useMemo(() => new VoiceViewModel(pipeline, onAction), [pipeline, onAction]);

  const mergedTheme = useMemo(
    () => deepMerge(defaultTheme, theme as Partial<VoiceTheme> | undefined),
    [theme],
  );

  return (
    <VoiceThemeContext.Provider value={mergedTheme}>
      <VoiceContext.Provider value={vm}>
        {children}
        <VoiceFAB />
        <VoiceOverlay />
      </VoiceContext.Provider>
    </VoiceThemeContext.Provider>
  );
}
