import 'reflect-metadata';
import { Container } from 'inversify';

import { HomeViewModel } from '@/ui/screens/Home/HomeViewModel';

import { TYPES } from './types';

const container = new Container();

// ── ViewModels ───────────────────────────────────────────────────────────
// HomeViewModel is singleton so actionHandler can access the same instance
container.bind<HomeViewModel>(TYPES.HomeViewModel).to(HomeViewModel).inSingletonScope();

export { container };
