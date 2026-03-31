import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  external: [
    'react',
    'react-native',
    'expo-speech-recognition',
    '@rn-voice-a11y/core',
  ],
  clean: true,
});
