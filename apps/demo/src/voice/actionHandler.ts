import { NavigationContainerRef } from '@react-navigation/native';
import { runInAction } from 'mobx';

import type { ActionResult, VoiceIntent } from '@rn-voice-a11y/core';

import { container } from '@/config/di';
import { TYPES } from '@/config/types';
import { RootStackParamList } from '@/ui/navigation/RootStackParamList';
import { HomeViewModel } from '@/ui/screens/Home/HomeViewModel';

/**
 * Host-app action handler — receives voice intents and executes app-specific logic.
 * This is the bridge between the voice package and the demo app's business logic.
 */
export async function handleVoiceAction(
  intent: VoiceIntent | { action: 'change_greeting'; value: string },
  navigationRef: NavigationContainerRef<RootStackParamList>,
): Promise<ActionResult> {
  const homeViewModel = container.get<HomeViewModel>(TYPES.HomeViewModel);

  switch (intent.action) {
    case 'navigate': {
      const screenName = intent.screen as keyof RootStackParamList;
      if (navigationRef.isReady()) {
        navigationRef.navigate(screenName as never);
        return { message: `Navegando a ${intent.screen}`, success: true };
      }
      return { message: 'Navegación no disponible', success: false };
    }

    case 'tap':
      return handleTap(intent.label, homeViewModel);

    case 'fill':
      return { message: `Escribiría "${intent.value}" en ${intent.field}`, success: true };

    case 'confirm':
      return { message: 'Confirmado', success: true };

    case 'cancel':
      return { message: 'Cancelado', success: true };

    case 'read_screen':
      return handleReadScreen(navigationRef, homeViewModel);

    case 'change_greeting':
      return handleChangeGreeting(intent.value, homeViewModel);

    case 'unknown':
      return { message: `No entendí: "${intent.utterance}"`, success: false };

    default:
      return { message: 'Acción no soportada', success: false };
  }
}

function handleTap(label: string, homeViewModel: HomeViewModel): ActionResult {
  const lower = label.toLowerCase();
  if (lower === 'comenzar' || lower === 'start') {
    homeViewModel.initialize();
    return { message: `Pulsando "${label}"`, success: true };
  }
  return { message: `No encontré el botón "${label}"`, success: false };
}

function handleReadScreen(
  navigationRef: NavigationContainerRef<RootStackParamList>,
  homeViewModel: HomeViewModel,
): ActionResult {
  const route = navigationRef.getCurrentRoute();
  const screenName = route?.name ?? 'desconocida';
  const parts = [`Estás en: ${screenName}`];

  if (screenName === 'Home') {
    if (homeViewModel.isInitializeLoading) {
      parts.push('La pantalla está cargando');
    } else if (homeViewModel.isInitializeError) {
      parts.push(`Hay un error: ${homeViewModel.isInitializeError}`);
    } else if (homeViewModel.isLoaded) {
      parts.push(`Saludo: "${homeViewModel.greeting}"`);
      parts.push('Hay un botón "Comenzar" disponible');
    }
  }

  return { message: parts.join('. '), success: true };
}

function handleChangeGreeting(value: string, homeViewModel: HomeViewModel): ActionResult {
  runInAction(() => {
    homeViewModel.greeting = value;
  });
  return { message: `Saludo cambiado a "${value}"`, success: true };
}
