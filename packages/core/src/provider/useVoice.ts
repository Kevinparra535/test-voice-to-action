import { useContext } from 'react';

import { VoiceViewModel } from '../viewmodel/VoiceViewModel';

import { VoiceContext } from './VoiceContext';

/** Access the VoiceViewModel from any component inside VoiceProvider */
export function useVoice(): VoiceViewModel {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error('useVoice must be used within a <VoiceProvider>');
  }
  return ctx;
}
