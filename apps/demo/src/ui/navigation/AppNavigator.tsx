import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useCallback } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { VoiceProvider } from '@rn-voice-a11y/core';
import type { ActionResult, VoiceIntent } from '@rn-voice-a11y/core';

import HomeScreen from '@/ui/screens/Home/HomeScreen';
import { handleVoiceAction } from '@/voice/actionHandler';
import { demoSTTAdapter } from '@/voice/sttSetup';

import { RootStackParamList } from './RootStackParamList';

const Stack = createStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function AppNavigator() {
  const onAction = useCallback(
    async (intent: VoiceIntent): Promise<ActionResult> => {
      return handleVoiceAction(intent, navigationRef);
    },
    [],
  );

  return (
    <SafeAreaProvider>
      <NavigationContainer ref={navigationRef}>
        <VoiceProvider stt={demoSTTAdapter} onAction={onAction} locale="es-CO">
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
          </Stack.Navigator>
        </VoiceProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
