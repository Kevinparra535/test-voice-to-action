import 'reflect-metadata';
import { Container } from 'inversify';

import { ActionDispatcherImpl } from '@/data/services/ActionDispatcherImpl';
import { ExpoVoiceServiceImpl } from '@/data/services/ExpoVoiceServiceImpl';
import { ProcessVoiceCommandUseCase } from '@/domain/useCases/ProcessVoiceCommand';
import { HomeViewModel } from '@/ui/screens/Home/HomeViewModel';
import { VoiceViewModel } from '@/ui/viewModels/VoiceViewModel';

import { TYPES } from './types';

const container = new Container();

// ── ViewModels ───────────────────────────────────────────────────────────
// HomeViewModel is singleton so ActionDispatcher can modify the same instance the screen observes
container.bind<HomeViewModel>(TYPES.HomeViewModel).to(HomeViewModel).inSingletonScope();
container.bind<VoiceViewModel>(TYPES.VoiceViewModel).to(VoiceViewModel).inTransientScope();

// ── UseCases (transient) ──────────────────────────────────────────────────
container
  .bind<ProcessVoiceCommandUseCase>(TYPES.ProcessVoiceCommand)
  .to(ProcessVoiceCommandUseCase)
  .inTransientScope();

// ── Repositories (singleton) ──────────────────────────────────────────────
// (bind repositories here as features grow)

// ── Services (singleton) ──────────────────────────────────────────────────
container.bind(TYPES.VoiceService).to(ExpoVoiceServiceImpl).inSingletonScope();
container.bind(TYPES.ActionDispatcher).to(ActionDispatcherImpl).inSingletonScope();

export { container };
