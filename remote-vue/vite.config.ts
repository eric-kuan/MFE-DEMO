import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readFileSync, existsSync } from 'fs'
import vue from '@vitejs/plugin-vue'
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
    vue(),
    federation({
      name: 'remoteVue',
      filename: 'remoteEntry.js',
      exposes: {
        './TaskList': './src/components/TaskList.ts',
        './StatusCard': './src/components/StatusCard.ts',
        './SharedStore': './src/stores/shared.ts',
        './NanoCounter': './src/components/NanoCounter.ts',
        './ProjectCard': './src/components/ProjectCard.ts',
        './NavDemo': './src/components/NavDemo.ts',
        './Announcement': './src/components/Announcement.ts',
        './DailyReport': './src/components/DailyReport.ts',
        './version': './src/version.ts',
        './SystemInfo': './src/components/SystemInfo.ts',
        './UserList': './src/components/UserList.ts',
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
        generateTypes: {
          compilerInstance: 'vue-tsc',
          tsConfigPath: './tsconfig.app.json',
        },
        displayErrorInTerminal: true,
      },
    }),
  ],
  server: {
    port: 5001,
    origin: 'http://localhost:5001',
  },
  build: {
    target: 'chrome89',
  },
})
