import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: [
    'react',
    'react-native',
    'mobx',
    'mobx-react-lite',
    'expo-speech',
    '@expo/vector-icons',
  ],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
