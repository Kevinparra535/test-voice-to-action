---
name: demo-app-monorepo
description: >
  Standards and conventions for the demo/example app that lives inside the @rn-voice-a11y monorepo
  at apps/demo/. Use when modifying the demo app, adding new screens, or wiring new adapters.
  This skill bridges the gap between the package-level rules (rn-npm-package-library) and
  the app-level rules (clean-architecture-rn, feature-scaffold-rn, design-system-rn).
---

# Skill — Demo App in Monorepo (`apps/demo/`)

## When to use

Use this skill when:

- Modifying anything inside `apps/demo/`
- Adding new screens or features to the demo app
- Wiring a new adapter package (`stt-whisper`, `llm-gemini`, etc.) into the demo
- Updating the `onAction` handler with new intent types
- Troubleshooting integration between `@rn-voice-a11y/core` and the demo app

---

## Non-negotiable rules

- The demo app **consumes** `@rn-voice-a11y/core` as a workspace dependency — never import internal package paths
- Voice logic (VoiceViewModel, VoiceFAB, VoiceOverlay, pipeline) lives in `packages/core/` — **not** in the demo
- The demo app provides its own `onAction` callback — the package never touches business logic
- The demo app provides its own STT adapter instance — the package never imports `expo-speech-recognition`
- Follow app-level Clean Architecture rules from `clean-architecture-rn` for non-voice code (HomeViewModel, etc.)
- Follow `design-system-rn` rules for non-voice UI components (screens, design tokens, etc.)

---

## Directory structure (`apps/demo/`)

```
apps/demo/
├── App.tsx                         → root component (font loading)
├── index.ts                        → entry point (reflect-metadata import)
├── app.json                        → Expo config
├── package.json                    → workspace deps including @rn-voice-a11y/core
├── babel.config.js                 → module-resolver + decorators
├── metro.config.js                 → Expo metro config
├── tsconfig.json                   → extends root, experimentalDecorators for Inversify
├── src/
│   ├── config/
│   │   ├── types.ts                → DI symbols (app-only, no voice symbols)
│   │   └── di.ts                   → Inversify container (app VMs only)
│   ├── domain/
│   │   ├── entities/               → app domain entities
│   │   ├── repositories/           → app repository contracts
│   │   └── useCases/
│   │       └── UseCase.ts          → base interface
│   ├── data/
│   │   ├── models/
│   │   ├── services/
│   │   └── repositories/
│   ├── ui/
│   │   ├── screens/                → app screens (HomeScreen, etc.)
│   │   ├── components/             → app-only components (GradientView, PrimaryButton, etc.)
│   │   ├── navigation/
│   │   │   ├── AppNavigator.tsx    → wraps Stack with <VoiceProvider>
│   │   │   └── RootStackParamList.ts
│   │   ├── styles/                 → design system tokens (Colors, Fonts, etc.)
│   │   └── utils/                  → Logger, colorUtils
│   ├── voice/                      → ★ voice integration layer (demo-specific)
│   │   ├── actionHandler.ts        → onAction callback: intents → app actions
│   │   └── sttSetup.ts             → STT adapter instance for this demo
│   └── __test__/
│       ├── setupTests.ts
│       └── ui/viewModels/
│           └── HomeViewModel.test.ts
```

---

## Voice integration pattern

### `VoiceProvider` in AppNavigator

```tsx
import { VoiceProvider } from '@rn-voice-a11y/core';
import type { ActionResult, VoiceIntent } from '@rn-voice-a11y/core';

export default function AppNavigator() {
  const onAction = useCallback(
    async (intent: VoiceIntent): Promise<ActionResult> => {
      return handleVoiceAction(intent, navigationRef);
    },
    [],
  );

  return (
    <NavigationContainer ref={navigationRef}>
      <VoiceProvider stt={demoSTTAdapter} onAction={onAction} locale="es-CO">
        <Stack.Navigator>...</Stack.Navigator>
      </VoiceProvider>
    </NavigationContainer>
  );
}
```

### `actionHandler.ts` — host-app business logic

This file is the **only bridge** between the voice package and the app's business logic.

Rules:
- Import `VoiceIntent` and `ActionResult` types from `@rn-voice-a11y/core`
- Import app-specific ViewModels and navigation refs directly
- Handle ALL intent types including app-specific custom intents
- Return `ActionResult` with `message` (for TTS) and `success` boolean
- Never import voice internals (VoiceViewModel, VoicePipeline, etc.)

### `sttSetup.ts` — adapter instantiation

- Create and export the STT adapter instance used by `VoiceProvider`
- For development: use a mock or expo-speech-recognition adapter
- For production: switch to `@rn-voice-a11y/stt-whisper` or similar

---

## Adding a new adapter to the demo

When a new adapter package (e.g., `@rn-voice-a11y/stt-whisper`) is ready:

1. Add workspace dep in `apps/demo/package.json`: `"@rn-voice-a11y/stt-whisper": "workspace:*"`
2. Update `src/voice/sttSetup.ts` to instantiate the new adapter
3. No changes needed in `AppNavigator.tsx` or `actionHandler.ts` (adapter swap is transparent)

---

## Adding a new intent type

When the app needs to handle a new voice action:

1. Check if the intent type exists in `@rn-voice-a11y/core` types — if not, use `unknown` or contribute to core
2. Add a new `case` in `src/voice/actionHandler.ts`
3. Wire the action to app ViewModels/navigation as needed
4. Add test coverage in `__test__/`

---

## Testing the demo app

```bash
# From monorepo root
pnpm turbo test --filter=@rn-voice-a11y/demo

# Or from apps/demo/
cd apps/demo && pnpm test
```

- Demo app tests cover **app-specific logic only** (HomeViewModel, etc.)
- Voice logic tests live in `packages/core/`
- The `actionHandler.ts` can be tested separately with mocked VMs and nav refs

---

## Dependency rules

| Import from | Allowed in demo? | Notes |
|---|---|---|
| `@rn-voice-a11y/core` | Yes (types + VoiceProvider + hooks) | Only public API |
| `@rn-voice-a11y/stt-*` | Yes (adapter instances) | For sttSetup.ts |
| `@rn-voice-a11y/llm-*` | Yes (adapter instances) | Optional LLM override |
| `@rn-voice-a11y/webview` | Yes (for WebView screens) | If demo has WebViews |
| Core internals (`pipeline/*`, `viewmodel/*`) | **No** | Use public API only |
| Other app packages | **No** | Demo is self-contained |

---

## Lint + format

Same as app-level rules:
- `pnpm lint` and `pnpm format:check` must pass
- Follow `.prettierrc` and `eslint.config.js` in `apps/demo/`
- Coverage threshold: 70% for app logic
