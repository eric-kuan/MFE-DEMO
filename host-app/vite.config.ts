import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'hostApp',
      remotes: {
        remoteVue: {
          type: 'module',
          name: 'remoteVue',
          entry: 'http://localhost:5001/remoteEntry.js',
          entryGlobalName: 'remoteVue',
          shareScope: 'default',
        },
        remoteSvelte: {
          type: 'module',
          name: 'remoteSvelte',
          entry: 'http://localhost:5002/remoteEntry.js',
          entryGlobalName: 'remoteSvelte',
          shareScope: 'default',
        },
      },
      shared: {
        vue: {
          singleton: true,
          requiredVersion: '^3.5.0',
        },
        nanostores: {
          singleton: true,
        },
        '@nanostores/vue': {
          singleton: true,
        },
      },
      dts: {
        consumeTypes: {
          family: 6,
        },
      },
    }),
  ],
  server: {
    port: 5003,
    origin: 'http://localhost:5000',
    watch: {
      ignored: ['**/@mf-types/**'],
    },
  },
  build: {
    target: 'chrome89',
  },
})
