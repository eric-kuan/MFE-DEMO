import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readFileSync, existsSync } from 'fs'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    // 手動 serve @mf-types.zip（Vite 8 相容性 workaround）
    {
      name: 'serve-mf-types-zip',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/@mf-types.zip') {
            const zipPath = resolve(__dirname, 'dist/.dev-server.zip')
            if (existsSync(zipPath)) {
              const data = readFileSync(zipPath)
              res.setHeader('Content-Type', 'application/zip')
              res.setHeader('Content-Length', data.length)
              res.end(data)
              return
            }
          }
          next()
        })
      },
    },
    svelte(),
    federation({
      name: 'remoteSvelte',
      filename: 'remoteEntry.js',
      remotes: {
        remoteVue: {
          type: 'module',
          name: 'remoteVue',
          entry: 'http://localhost:5001/remoteEntry.js',
          entryGlobalName: 'remoteVue',
          shareScope: 'default',
        },
      },
      exposes: {
        './TeamMembers': './src/lib/TeamMembersMount.ts',
        './NanoCounter': './src/lib/NanoCounterMount.ts',
        './ProjectCard': './src/lib/ProjectCardMount.ts',
        './ProjectItems': './src/lib/ProjectItemsMount.ts',
      },
      shared: {
        nanostores: {
          singleton: true,
        },
      },
      dts: {
        generateTypes: {
          tsConfigPath: './tsconfig.app.json',
        },
        consumeTypes: {
          family: 6,
        },
        displayErrorInTerminal: true,
      },
    }),
  ],
  server: {
    port: 5002,
    origin: 'http://localhost:5002',
    watch: {
      ignored: ['**/@mf-types/**'],
    },
  },
  build: {
    target: 'chrome89',
  },
})
