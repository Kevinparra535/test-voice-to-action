# Project Memory

## Project: test-voice-to-action

RN + Expo + TypeScript + React Navigation project scaffolded from scratch
following the architecture defined in `.github/skills/`.

### Stack
- Expo ~52.0 / React Native 0.76.7 / React 18.3.1
- TypeScript ~5.3 with `experimentalDecorators` + `emitDecoratorMetadata`
- React Navigation v7 (Stack)
- MobX 6.x + mobx-react-lite
- Inversify 6.x + reflect-metadata
- Axios
- Inter font via @expo-google-fonts/inter
- Jest + jest-expo (testing)
- ESLint (flat config) + Prettier

### Architecture
- **MVVM + Clean Architecture** defined in `.github/skills/clean-architecture-rn/SKILL.md`
- **Feature scaffold** pattern in `.github/skills/feature-scaffold-rn/SKILL.md`
- **Design system tokens** defined in `.github/skills/design-system-rn/SKILLmd`

### Key folder structure
```
src/
  config/        ← types.ts (DI symbols) + di.ts (container)
  domain/
    entities/
    repositories/
    useCases/    ← UseCase.ts (base) + one folder per use case
  data/
    models/      ← fromJson/toJson/toDomain
    services/
    repositories/
  ui/
    components/  ← GradientView, PrimaryButton, AppTextInput
    navigation/  ← AppNavigator, RootStackParamList
    screens/     ← <Feature>/<Feature>Screen.tsx + <Feature>ViewModel.ts
    styles/      ← Colors, Fonts, Spacings, BorderRadius, Shadows, FontsScale
    utils/       ← Logger, colorUtils
  __test__/
    setupTests.ts
    ui/viewModels/
```

### DI pattern
- Symbols in `src/config/types.ts`
- Bindings in `src/config/di.ts`
- `reflect-metadata` imported first in `index.ts` and `setupTests.ts`
- ViewModels: transient | Services/Repos: singleton | UseCases: transient
- Screen instantiates VM via: `useMemo(() => container.get<VM>(TYPES.VM), [])`

### Babel config (critical for Inversify decorators)
Order matters:
1. `babel-plugin-transform-typescript-metadata` (FIRST)
2. `@babel/plugin-proposal-decorators` with `{ legacy: true }`
3. `module-resolver` for `@/` → `./src`

### Coverage exclusions policy
Non-behavioral files excluded from Jest coverage:
- `ui/styles/**`, `ui/components/**`, `ui/navigation/**`
- `ui/screens/**/*Screen.tsx` (thin UI layer)
- `config/**` (DI wiring/symbols)
- `domain/useCases/UseCase.ts` (pure interface)
- `ui/utils/Logger.ts`, `ui/utils/colorUtils.ts`

Target: ≥70% global on business logic files (ViewModels, UseCases, Repos, Services).

### Scripts
- `npm start` / `npm run ios` / `npm run android`
- `npm test` / `npm run test:coverage`
- `npm run lint` / `npm run lint:fix`
- `npm run format` / `npm run format:check`
