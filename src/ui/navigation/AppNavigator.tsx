import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import VoiceAccessibilityProvider from '@/ui/providers/VoiceAccessibilityProvider';
import HomeScreen from '@/ui/screens/Home/HomeScreen';

import { RootStackParamList } from './RootStackParamList';

const Stack = createStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function AppNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer ref={navigationRef}>
        <VoiceAccessibilityProvider navigationRef={navigationRef}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
          </Stack.Navigator>
        </VoiceAccessibilityProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
