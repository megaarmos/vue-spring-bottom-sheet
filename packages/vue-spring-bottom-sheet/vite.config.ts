import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      bundleTypes: true,
      include: ['src'],
      tsconfigPath: './tsconfig.json',
    }),
  ],
  build: {
    emptyOutDir: true,
    lib: {
      cssFileName: 'style',
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      fileName: () => 'index.mjs',
      formats: ['es'],
      name: 'VueSpringBottomSheet',
    },
    rollupOptions: {
      external: ['vue'],
    },
    sourcemap: true,
  },
})
