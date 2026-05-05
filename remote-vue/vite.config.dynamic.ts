import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'dynamicRemote',
      filename: 'remoteEntry.js',
      exposes: {
        './DynamicWidget': './src/components/DynamicWidget.ts',
      },
      shared: {
        vue: {
          singleton: true,
          requiredVersion: '^3.5.0',
        },
      },
      dts: false,
    }),
  ],
  server: {
    port: 5004,
    origin: 'http://localhost:5004',
  },
  build: {
    target: 'chrome89',
  },
})
