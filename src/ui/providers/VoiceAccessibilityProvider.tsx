import { NavigationContainerRef } from '@react-navigation/native';
import { observer } from 'mobx-react-lite';
import React, { createContext, useContext, useEffect, useMemo } from 'react';

import { container } from '@/config/di';
import { TYPES } from '@/config/types';
import { ActionDispatcherImpl } from '@/data/services/ActionDispatcherImpl';
import VoiceFAB from '@/ui/components/VoiceFAB';
import VoiceOverlay from '@/ui/components/VoiceOverlay';
import { RootStackParamList } from '@/ui/navigation/RootStackParamList';
import { VoiceViewModel } from '@/ui/viewModels/VoiceViewModel';

const VoiceContext = createContext<VoiceViewModel | null>(null);

export const useVoice = () => {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error('useVoice must be used within VoiceAccessibilityProvider');
  return ctx;
};

interface Props {
  navigationRef: NavigationContainerRef<RootStackParamList>;
  children: React.ReactNode;
}

const VoiceAccessibilityProvider = observer(({ navigationRef, children }: Props) => {
  const vm = useMemo(() => container.get<VoiceViewModel>(TYPES.VoiceViewModel), []);

  useEffect(() => {
    const dispatcher = container.get<ActionDispatcherImpl>(TYPES.ActionDispatcher);
    dispatcher.setNavigationRef(navigationRef);
  }, [navigationRef]);

  return (
    <VoiceContext.Provider value={vm}>
      {children}
      <VoiceFAB sessionState={vm.sessionState} onPress={() => vm.handleFabPress()} />
      <VoiceOverlay vm={vm} />
    </VoiceContext.Provider>
  );
});

export default VoiceAccessibilityProvider;
