# @rn-voice-a11y

> AI-powered voice accessibility layer for React Native apps. On-device processing, zero changes to your existing business logic.

## Overview

`@rn-voice-a11y` is a modular monorepo that provides voice-driven interaction for any React Native app. Users can navigate screens, tap buttons, fill inputs, and read screen content — all through voice commands.

**Key principles:**

- **Zero business logic changes** — wrap your app with `<VoiceProvider>`, provide an `onAction` callback, done
- **On-device processing** — audio and transcriptions never leave the device
- **Closed intent schema** — the LLM can only execute actions you explicitly allow
- **Adapter architecture** — swap STT engines, LLMs, and TTS independently

## Packages

| Package | Description | Status |
|---|---|---|
| [`@rn-voice-a11y/core`](packages/core/) | Provider, pipeline, UI components, built-in regex parser | Implemented |
| [`@rn-voice-a11y/stt-cloud`](packages/stt-cloud/) | Cloud STT via `expo-speech-recognition` | Implemented |
| [`@rn-voice-a11y/stt-whisper`](packages/stt-whisper/) | On-device STT via `whisper.rn` | Shell |
| [`@rn-voice-a11y/llm-gemini`](packages/llm-gemini/) | Gemini Nano via Android AICore | Shell |
| [`@rn-voice-a11y/llm-llama`](packages/llm-llama/) | Phi-3 / Llama 3.2 via `llama.rn` | Shell |
| [`@rn-voice-a11y/webview`](packages/webview/) | Voice control for WebView screens | Implemented |

## Quick Start

### 1. Install

```bash
# Core (required)
npm install @rn-voice-a11y/core

# Pick one STT adapter
npm install @rn-voice-a11y/stt-whisper whisper.rn
# or
npm install @rn-voice-a11y/stt-cloud expo-speech-recognition

# Optional: LLM adapter (defaults to built-in regex parser)
npm install @rn-voice-a11y/llm-gemini
```

### 2. Wrap your app

```tsx
import { VoiceProvider } from '@rn-voice-a11y/core';
import { WhisperAdapter } from '@rn-voice-a11y/stt-whisper';

export default function App() {
  return (
    <VoiceProvider
      stt={new WhisperAdapter({ model: 'base.es' })}
      onAction={async (intent) => {
        // Your app decides what to do with each intent
        switch (intent.action) {
          case 'navigate':
            navigation.navigate(intent.screen);
            return { message: `Going to ${intent.screen}`, success: true };
          case 'tap':
            // find and press the button
            return { message: `Tapping ${intent.label}`, success: true };
          default:
            return { message: 'Unknown action', success: false };
        }
      }}
    >
      <YourApp />
    </VoiceProvider>
  );
}
```

That's it. A floating mic button (VoiceFAB) and voice overlay appear automatically.

### 3. Optional: customize theme

```tsx
<VoiceProvider
  stt={myStt}
  onAction={myHandler}
  theme={{
    colors: { primary: '#FF6B00', background: '#1A1A2E' },
    fab: { size: 56 },
  }}
>
```

## Architecture

```
User speaks
    ↓
STTAdapter.start()          ← stt-whisper, stt-cloud, or custom
    ↓
STTAdapter.onFinal(text)
    ↓
LLMAdapter.interpret()      ← RegexIntentParser (built-in), Gemini Nano, Llama, or custom
    ↓
VoiceIntent                 ← { action: 'navigate', screen: 'Home' }
    ↓
onAction(intent)            ← YOUR callback (business logic stays in your app)
    ↓
ActionResult                ← { message: 'Going to Home', success: true }
    ↓
TTSAdapter.speak()          ← ExpoTTSAdapter (built-in) or custom
```

## Monorepo Development

### Prerequisites

- Node.js >= 18
- pnpm >= 9 (`npm install -g pnpm`)
- For the demo app: Expo CLI (`npx expo`)

### Setup

```bash
git clone <repo-url>
cd rn-voice-a11y
pnpm install
```

### Common commands

```bash
# Build all packages
pnpm turbo build

# Run all tests
pnpm turbo test

# Run tests with coverage
pnpm turbo test:coverage

# Lint all packages
pnpm turbo lint

# Typecheck all packages
pnpm turbo typecheck

# Full validation (typecheck + lint + test + build)
pnpm validate
```

### Working on a single package

```bash
# Build only core
pnpm turbo build --filter=@rn-voice-a11y/core

# Test only core in watch mode
cd packages/core && pnpm test:watch

# Build core and everything that depends on it
pnpm turbo build --filter=@rn-voice-a11y/core...
```

### Running the demo app

```bash
cd apps/demo

# Start Expo dev server
pnpm start

# Run on Android
pnpm android

# Run on iOS
pnpm ios

# Run demo tests
pnpm test
```

## Project Structure

```
rn-voice-a11y/
├── packages/
│   ├── core/               ← VoiceProvider, VoiceViewModel, VoiceFAB, VoiceOverlay
│   ├── stt-cloud/          ← ExpoSTTAdapter (expo-speech-recognition)
│   ├── stt-whisper/        ← WhisperAdapter (whisper.rn)
│   ├── llm-gemini/         ← GeminiNanoAdapter (Android AICore)
│   ├── llm-llama/          ← LlamaAdapter (llama.rn)
│   └── webview/            ← WebViewVoiceAdapter (DOM injection)
├── apps/
│   └── demo/               ← Expo app that consumes core as a workspace dep
├── turbo.json              ← Turborepo pipeline config
├── pnpm-workspace.yaml     ← Workspace definition
└── tsconfig.base.json      ← Shared TypeScript config
```

## Publishing

This project uses [Changesets](https://github.com/changesets/changesets) for versioning.

### Create a changeset

After finishing a feature or fix:

```bash
pnpm changeset
# → Select affected packages
# → Select bump type: patch / minor / major
# → Write a summary (becomes the CHANGELOG entry)
```

### Publish

```bash
# Version packages (updates package.json versions + CHANGELOGs)
pnpm changeset version

# Commit the version bump
git add . && git commit -m "chore: version packages"

# Validate and publish to npm
pnpm release
```

### CI/CD

The `.github/workflows/release.yml` workflow runs on push to `main`:
1. Installs dependencies
2. Runs `pnpm validate` (typecheck + lint + test + build)
3. Publishes changed packages via `changeset publish`

## Creating a Custom Adapter

### Custom STT

```typescript
import type { STTAdapter } from '@rn-voice-a11y/core';

export class MySTTAdapter implements STTAdapter {
  onPartial?: (text: string, confidence: number) => void;
  onFinal: (text: string) => void = () => {};
  onError: (err: Error) => void = () => {};

  async start(): Promise<void> {
    // Initialize your STT engine
    // Call this.onPartial() for interim results
    // Call this.onFinal() when done
  }

  async stop(): Promise<void> {
    // Stop recording and trigger final result
  }
}
```

### Custom LLM

```typescript
import type { LLMAdapter, ScreenContext, VoiceIntent } from '@rn-voice-a11y/core';

export class MyLLMAdapter implements LLMAdapter {
  onToken?: (token: string) => void;

  async interpret(utterance: string, context?: ScreenContext): Promise<VoiceIntent> {
    // Send utterance + context to your model
    // Parse the response into a VoiceIntent
    // Optionally stream tokens via this.onToken()
    return { action: 'navigate', screen: 'Home' };
  }
}
```

## Intent Types

The `VoiceIntent` discriminated union defines all possible voice actions:

| Action | Payload | Description |
|---|---|---|
| `navigate` | `{ screen: string }` | Navigate to a screen |
| `tap` | `{ label: string }` | Tap a button by label |
| `fill` | `{ field: string, value: string }` | Fill an input field |
| `confirm` | — | Confirm current action |
| `cancel` | — | Cancel / go back |
| `read_screen` | — | Read current screen content aloud |
| `unknown` | `{ utterance: string }` | Unrecognized command |

## License

MIT
