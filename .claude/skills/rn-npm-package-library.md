---
name: rn-npm-package-library
description: >
  Scaffold, develop, test, build, and publish a React Native npm package (library).
  Use when creating monorepo packages, adapter patterns, provider libraries, or any
  publishable RN module. Replaces feature-scaffold-rn when the output is a package,
  not a screen. Includes full build pipeline with tsup, testing strategy for libraries,
  and npm publish/versioning workflow.
---

# Skill — React Native npm Package / Library

## When to use

Use this skill (instead of `feature-scaffold-rn`) when:

- The output is a publishable npm package, not a screen/feature inside an app
- You are working inside a monorepo `packages/*` directory
- You are building adapters, providers, hooks, or utilities meant to be consumed by other apps
- You are migrating an in-app feature into a standalone library

---

## Non-negotiable rules (library contract)

These replace the app-level dependency direction rules for library context:

- **Core packages must never import concrete adapters** — only interfaces/types
- **Adapter packages depend on core interfaces**, never on other adapters
- **No business logic inside packages** — packages provide mechanisms, apps provide decisions
- **No framework lock-in inside core** — core must work with any React Native app (Expo managed, bare, plain RN)
- **peerDependencies for everything the consumer app must own** (`react`, `react-native`, native modules)
- **TypeScript strict mode** — no `any`, no implicit `any`, `strict: true` in every `tsconfig.json`
- **All public API surfaces must be explicitly exported** from `src/index.ts` — nothing leaks by accident

---

## Monorepo structure (Turborepo)

```
/
├── turbo.json
├── package.json                    → workspace root (pnpm/yarn workspaces)
├── packages/
│   ├── core/                       → @rn-voice-a11y/core
│   ├── stt-whisper/                → @rn-voice-a11y/stt-whisper
│   ├── stt-cloud/                  → @rn-voice-a11y/stt-cloud
│   ├── llm-gemini/                 → @rn-voice-a11y/llm-gemini
│   ├── llm-llama/                  → @rn-voice-a11y/llm-llama
│   ├── webview/                    → @rn-voice-a11y/webview
├── apps/
│   ├── example/                    → Expo app for manual integration testing
├── docs/                           → optional
```

### Each package internal structure

```
packages/<name>/
├── src/
│   ├── index.ts                    → single public entry point → export everything public here
│   ├── types.ts                    → all TypeScript interfaces/types exported by this package
│   ├── <feature>/
│   │   ├── index.ts
│   │   ├── <feature>.ts
│   ├── __tests__/                  → unit tests colocated with source
│       ├── <feature>.test.ts
├── package.json
├── tsconfig.json
├── tsconfig.build.json             → extends tsconfig.json, excludes __tests__
├── README.md
```

---

## package.json canonical template (each package)

```json
{
  "name": "@rn-voice-a11y/core",
  "version": "0.1.0",
  "description": "Core provider and interfaces for rn-voice-a11y",
  "main": "./dist/index.js",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist", "src"],
  "sideEffects": false,
  "scripts": {
    "build": "tsup",
    "build:watch": "tsup --watch",
    "typecheck": "tsc --noEmit",
    "lint": "eslint src --ext .ts,.tsx",
    "lint:fix": "eslint src --ext .ts,.tsx --fix",
    "format": "prettier --write src",
    "format:check": "prettier --check src",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "clean": "rm -rf dist"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-native": ">=0.73.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "tsup": "^8.0.0",
    "@types/react": "^18.0.0",
    "@types/react-native": "^0.73.0",
    "jest": "^29.0.0",
    "jest-expo": "~51.0.0",
    "@testing-library/react-native": "^12.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  }
}
```

### Adapter package additions

Adapter packages (e.g. `stt-whisper`, `llm-gemini`) add:

```json
{
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-native": ">=0.73.0",
    "@rn-voice-a11y/core": "workspace:*",
    "whisper.rn": ">=0.3.0"
  }
}
```

Note: native module packages (`whisper.rn`, `llama.rn`) are always `peerDependencies` — the consumer app owns their native linking, not the adapter package.

---

## tsup.config.ts canonical template

```ts
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['react', 'react-native'],  // add peer deps here
  esbuildOptions(options) {
    options.jsx = 'automatic'
  },
})
```

For adapter packages, also externalize the native module:

```ts
external: ['react', 'react-native', 'whisper.rn', '@rn-voice-a11y/core'],
```

---

## turbo.json (root)

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": []
    },
    "test:coverage": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "lint": {
      "outputs": []
    },
    "typecheck": {
      "dependsOn": ["^build"],
      "outputs": []
    },
    "clean": {
      "cache": false
    }
  }
}
```

---

## Interface / contract rules (core package)

All public interfaces live in `packages/core/src/types.ts` and are re-exported from `packages/core/src/index.ts`.

### Mandatory contract pattern

```ts
// types.ts → core package

export interface STTAdapter {
  start(): Promise<void>
  stop(): Promise<void>
  onChunk: (text: string, confidence: number) => void
  onFinal: (text: string) => void
  onError: (err: Error) => void
}

export interface LLMAdapter {
  interpret(utterance: string, context: ScreenContext): Promise<void>
  onToken: (token: string) => void
  onIntent: (intent: VoiceIntent) => void
}

export interface VoiceProviderConfig {
  stt: STTAdapter
  llm: LLMAdapter
  intents: IntentSchema
  webview?: WebViewAdapter
  onAction: (intent: VoiceIntent) => Promise<ActionResult>
}
```

### Adapter implementation pattern (any adapter package)

```ts
// packages/stt-whisper/src/WhisperAdapter.ts
import type { STTAdapter } from '@rn-voice-a11y/core'

export class WhisperAdapter implements STTAdapter {
  onChunk: STTAdapter['onChunk'] = () => {}
  onFinal: STTAdapter['onFinal'] = () => {}
  onError: STTAdapter['onError'] = () => {}

  constructor(private options: WhisperAdapterOptions) {}

  async start(): Promise<void> { /* ... */ }
  async stop(): Promise<void> { /* ... */ }
}
```

Rules:
- Adapter class names are PascalCase and end in `Adapter` (e.g. `WhisperAdapter`, `GeminiNanoAdapter`)
- Every adapter has its own `Options` type exported from `src/index.ts`
- Adapters must not throw to consumers — surface errors via `onError` callback
- Adapters must be instantiable without a React context (plain `new WhisperAdapter(options)`)

---

## Testing strategy for packages

Library testing has three levels. All three are mandatory.

### Level 1 — Unit tests (jest, no native modules)

Location: `packages/<name>/src/__tests__/`

Test pure logic in isolation. Mock all external dependencies including native modules.

```ts
// packages/core/src/__tests__/intentParser.test.ts
import { parseIntent } from '../engine/intentParser'

describe('intentParser', () => {
  it('maps navigate token to navigate intent', () => {
    const result = parseIntent('ir a transferencias', mockSchema)
    expect(result).toEqual({ action: 'navigate', screen: 'transferencias' })
  })

  it('returns unknown intent when utterance does not match schema', () => {
    const result = parseIntent('texto aleatorio', mockSchema)
    expect(result.action).toBe('unknown')
  })
})
```

Mock native modules globally in `jest.setup.ts`:

```ts
// jest.setup.ts (root or per-package)
jest.mock('whisper.rn', () => ({
  WhisperContext: jest.fn().mockImplementation(() => ({
    transcribe: jest.fn().mockResolvedValue({ result: 'texto transcrito' }),
  })),
}))

jest.mock('react-native', () =>
  require('@react-native/jest-preset/setup/setup.js')
)
```

### Level 2 — Adapter contract tests

Verify that each adapter correctly implements the core interface contract.

```ts
// packages/stt-whisper/src/__tests__/WhisperAdapter.contract.test.ts
import { WhisperAdapter } from '../WhisperAdapter'
import type { STTAdapter } from '@rn-voice-a11y/core'

describe('WhisperAdapter → STTAdapter contract', () => {
  let adapter: STTAdapter

  beforeEach(() => {
    adapter = new WhisperAdapter({ model: 'base.es' })
  })

  it('implements STTAdapter interface', () => {
    expect(typeof adapter.start).toBe('function')
    expect(typeof adapter.stop).toBe('function')
    expect(typeof adapter.onChunk).toBe('function')
    expect(typeof adapter.onFinal).toBe('function')
    expect(typeof adapter.onError).toBe('function')
  })

  it('calls onChunk with transcribed text and confidence', async () => {
    const onChunk = jest.fn()
    adapter.onChunk = onChunk
    await adapter.start()
    // simulate chunk from mocked whisper.rn
    expect(onChunk).toHaveBeenCalledWith(expect.any(String), expect.any(Number))
  })

  it('calls onError and does not throw when native module fails', async () => {
    const onError = jest.fn()
    adapter.onError = onError
    // force failure via mock
    require('whisper.rn').WhisperContext.mockImplementationOnce(() => {
      throw new Error('native init failed')
    })
    await adapter.start()
    expect(onError).toHaveBeenCalledWith(expect.any(Error))
  })
})
```

### Level 3 — Integration test in example app

Location: `apps/example/`

The example app is a minimal Expo bare app that installs all packages via workspace references and runs a real device/simulator test.

```ts
// apps/example/src/__tests__/VoiceProvider.integration.test.tsx
import React from 'react'
import { render, act } from '@testing-library/react-native'
import { VoiceProvider } from '@rn-voice-a11y/core'
import { MockSTTAdapter, MockLLMAdapter } from '../mocks'

describe('VoiceProvider integration', () => {
  it('renders children without crashing', () => {
    const { getByTestId } = render(
      <VoiceProvider
        stt={new MockSTTAdapter()}
        llm={new MockLLMAdapter()}
        intents={{ navigate: ['inicio'] }}
        onAction={jest.fn()}
      >
        <View testID="child" />
      </VoiceProvider>
    )
    expect(getByTestId('child')).toBeTruthy()
  })
})
```

### jest.config.js per package

```js
// packages/core/jest.config.js
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterFramework: ['<rootDir>/../../jest.setup.ts'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.ts',        // re-export barrel → no logic to cover
    '!src/types.ts',        // pure interfaces → no runtime behavior
  ],
  coverageThreshold: {
    global: {
      lines: 80,
      functions: 80,
      branches: 75,
    },
  },
}
```

### Minimum test checklist per package

**Core package:**
- [ ] `intentParser` → happy path + unknown intent + schema violation
- [ ] `actionDispatcher` → native mode dispatch + WebView mode dispatch + unknown action
- [ ] `screenContext` → returns current route + returns accessibility tree nodes
- [ ] `VoiceProvider` → renders children, passes config to context, handles missing optional props
- [ ] Pipeline orchestration → STT chunk triggers LLM, LLM token triggers TTS queue

**Each adapter package:**
- [ ] Implements full interface contract (contract test)
- [ ] `start()` initializes native module without throwing
- [ ] `stop()` releases resources
- [ ] `onError` called (not thrown) when native module fails
- [ ] Options passed to constructor are respected

**WebView package:**
- [ ] `inject()` calls `injectJavaScript` on the ref
- [ ] `onMessage` parses action result correctly
- [ ] Falls back gracefully when WebView ref is null

---

## Build pipeline

### Local build (single package)

```bash
cd packages/core
pnpm run build          # tsup → dist/
pnpm run typecheck      # tsc --noEmit
pnpm run test:coverage  # jest --coverage
```

### Full monorepo build (Turborepo)

```bash
# From root
pnpm turbo build        # builds all packages in dependency order
pnpm turbo test         # runs all tests
pnpm turbo lint         # lints all packages
pnpm turbo typecheck    # typechecks all packages
```

### Pre-publish validation script (run before every release)

Add to root `package.json`:

```json
{
  "scripts": {
    "validate": "turbo typecheck lint test:coverage build",
    "release": "pnpm validate && changeset publish"
  }
}
```

---

## Versioning and publish workflow (Changesets)

Use `@changesets/cli` for versioning. This replaces manual `npm version` bumps.

### Setup

```bash
pnpm add -D @changesets/cli -w
pnpm changeset init
```

`.changeset/config.json`:

```json
{
  "changelog": "@changesets/cli/changelog",
  "commit": false,
  "linked": [],
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependencies": "patch",
  "ignore": ["example"]
}
```

### Release flow

```bash
# 1. After finishing a feature/fix → create a changeset
pnpm changeset
# → select packages affected
# → select bump type: patch / minor / major
# → write summary (becomes CHANGELOG entry)

# 2. When ready to release → version + publish
pnpm changeset version   # bumps versions and updates CHANGELOGs
git add . && git commit -m "chore: version packages"
pnpm release             # runs validate then changeset publish
```

### npm publish config per package

Each package needs `publishConfig` in `package.json`:

```json
{
  "publishConfig": {
    "access": "public",
    "registry": "https://registry.npmjs.org/"
  }
}
```

For private/enterprise registry (Davivienda internal):

```json
{
  "publishConfig": {
    "access": "restricted",
    "registry": "https://npm.pkg.github.com/"
  }
}
```

### CI workflow (GitHub Actions)

```yaml
# .github/workflows/release.yml
name: Release

on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          registry-url: 'https://registry.npmjs.org'
          cache: 'pnpm'

      - run: pnpm install --frozen-lockfile

      - name: Validate
        run: pnpm turbo typecheck lint test:coverage build

      - name: Publish
        run: pnpm changeset publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## README.md template (core package)

````md
# @rn-voice-a11y/core

> AI-powered voice accessibility layer for React Native apps. On-device, zero changes to existing business logic.

## Install

```bash
npm install @rn-voice-a11y/core
# + one STT adapter:
npm install @rn-voice-a11y/stt-whisper whisper.rn
# + one LLM adapter:
npm install @rn-voice-a11y/llm-gemini
```

## Usage

```tsx
import { VoiceProvider } from '@rn-voice-a11y/core'
import { WhisperAdapter } from '@rn-voice-a11y/stt-whisper'
import { GeminiNanoAdapter } from '@rn-voice-a11y/llm-gemini'

export default function App() {
  return (
    <VoiceProvider
      stt={new WhisperAdapter({ model: 'base.es' })}
      llm={new GeminiNanoAdapter({ schema: myIntents })}
      onAction={async (intent) => MyNavigator.execute(intent)}
    >
      <YourApp />
    </VoiceProvider>
  )
}
```

## Adapters

| Package | Description |
|---|---|
| `@rn-voice-a11y/stt-whisper` | On-device STT via whisper.rn |
| `@rn-voice-a11y/stt-cloud` | Cloud STT fallback (Azure / Google) |
| `@rn-voice-a11y/llm-gemini` | Gemini Nano via Android AICore |
| `@rn-voice-a11y/llm-llama` | Phi-3 / Llama 3.2 via llama.rn |
| `@rn-voice-a11y/webview` | WebView screen support |

## Custom adapter

```ts
import type { STTAdapter } from '@rn-voice-a11y/core'

export class MyCustomSTT implements STTAdapter {
  onChunk = () => {}
  onFinal = () => {}
  onError = () => {}
  async start() { /* ... */ }
  async stop() { /* ... */ }
}
```
````

---

## Output format (must follow)

When scaffolding or modifying packages, return:

1. **File list** — all files to create or edit with their full paths
2. **Code blocks** — complete file content per file (or minimal diffs for edits)
3. **package.json changes** — explicit diff for any `dependencies` / `peerDependencies` / `exports` changes
4. **Test files** — unit + contract tests for every new class/function
5. **Build validation steps**:
   ```bash
   pnpm turbo build --filter=@rn-voice-a11y/<name>
   pnpm turbo test --filter=@rn-voice-a11y/<name>
   pnpm turbo typecheck --filter=@rn-voice-a11y/<name>
   ```
6. **Changeset entry** — what bump type and summary to use for the changeset

---

## Quick reference — rules that differ from app skills

| Topic | App skill rule | Package skill rule |
|---|---|---|
| DI | Inversify `@injectable` + `container.get` | No DI container → adapters are `new Adapter(options)` |
| State | MobX `makeAutoObservable` | No global state → pipeline state lives in Provider via `useRef` / `useReducer` |
| Exports | Internal, no explicit API surface | Everything public must go through `src/index.ts` |
| peerDeps | N/A | All framework deps + native modules = peerDependencies |
| Build | Metro (app bundler) | tsup → CJS + ESM + .d.ts |
| Tests | jest-expo, covers screens + VMs | jest-expo, covers logic + adapter contracts + integration |
| Versioning | App deploys | Changesets → npm publish |
| Native modules | Linked once in app | Always peerDependency, never bundled |
