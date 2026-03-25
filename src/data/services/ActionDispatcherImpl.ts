import { inject, injectable } from 'inversify';
import { runInAction } from 'mobx';
import { NavigationContainerRef } from '@react-navigation/native';

import { TYPES } from '@/config/types';
import { VoiceIntent } from '@/domain/models/VoiceIntent';
import { ActionDispatcher } from '@/domain/services/ActionDispatcher';
import { RootStackParamList } from '@/ui/navigation/RootStackParamList';
import { HomeViewModel } from '@/ui/screens/Home/HomeViewModel';

@injectable()
export class ActionDispatcherImpl implements ActionDispatcher {
  private navigationRef: NavigationContainerRef<RootStackParamList> | null = null;

  constructor(
    @inject(TYPES.HomeViewModel) private homeViewModel: HomeViewModel,
  ) {}

  setNavigationRef(ref: NavigationContainerRef<RootStackParamList>): void {
    this.navigationRef = ref;
  }

  async execute(intent: VoiceIntent): Promise<string> {
    switch (intent.action) {
      case 'navigate': {
        const screenName = intent.screen as keyof RootStackParamList;
        if (this.navigationRef?.isReady()) {
          this.navigationRef.navigate(screenName as never);
          return `Navegando a ${intent.screen}`;
        }
        return `Navegación no disponible`;
      }
      case 'tap':
        return this.handleTap(intent.label);
      case 'fill':
        return `Escribiría "${intent.value}" en ${intent.field}`;
      case 'confirm':
        return `Confirmado`;
      case 'cancel':
        return `Cancelado`;
      case 'read_screen':
        return this.handleReadScreen();
      case 'change_greeting':
        return this.handleChangeGreeting(intent.value);
      case 'unknown':
        return `No entendí: "${intent.utterance}"`;
    }
  }

  private handleTap(label: string): string {
    const lower = label.toLowerCase();
    if (lower === 'comenzar' || lower === 'start') {
      this.homeViewModel.initialize();
      return `Pulsando "${label}"`;
    }
    return `No encontré el botón "${label}"`;
  }

  private handleReadScreen(): string {
    const route = this.navigationRef?.getCurrentRoute();
    const screenName = route?.name ?? 'desconocida';
    const parts = [`Estás en: ${screenName}`];

    if (screenName === 'Home') {
      if (this.homeViewModel.isInitializeLoading) {
        parts.push('La pantalla está cargando');
      } else if (this.homeViewModel.isInitializeError) {
        parts.push(`Hay un error: ${this.homeViewModel.isInitializeError}`);
      } else if (this.homeViewModel.isLoaded) {
        parts.push(`Saludo: "${this.homeViewModel.greeting}"`);
        parts.push('Hay un botón "Comenzar" disponible');
      }
    }

    return parts.join('. ');
  }

  private handleChangeGreeting(value: string): string {
    runInAction(() => {
      this.homeViewModel.greeting = value;
    });
    return `Saludo cambiado a "${value}"`;
  }
}
