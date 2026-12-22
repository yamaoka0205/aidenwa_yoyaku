import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { PRODUCTION_API_BASE } from './src/deployConfig.js'

/** /lp/* は public 配下の静的ファイル専用。未配置時に SPA の index.html を返さない */
function lpStaticGuard(): Plugin {
  return {
    name: 'lp-static-guard',
    configureServer(server) {
      const publicDir = path.resolve(server.config.root, 'public')
      return () => {
        const guard = (
          req: { url?: string },
          res: {
            statusCode: number
            setHeader: (k: string, v: string) => void
            end: (b: string) => void
          },
          next: () => void,
        ) => {
          const raw = decodeURIComponent((req.url ?? '').split('?')[0] ?? '')
          if (!raw.startsWith('/lp/')) return next()
          const filePath = path.join(publicDir, raw.slice(1))
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) return next()
          res.statusCode = 404
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(`Not found: ${raw}`)
        }

        // SPA html fallback より前に差し込む（後段だと HTML が先に返る）
        type Layer = { route: string; handle: (...args: unknown[]) => unknown }
        const stack = (server.middlewares as unknown as { stack: Layer[] }).stack
        const idx = stack.findIndex((layer) => {
          const name = layer.handle?.name ?? ''
          return name === 'viteHtmlFallbackMiddleware' || name === 'htmlFallbackMiddleware'
        })
        const layer = { route: '', handle: guard } as Layer
        if (idx >= 0) stack.splice(idx, 0, layer)
        else server.middlewares.use(guard as never)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_API_BASE_URL || env.BOOKING_API_BASE_URL || PRODUCTION_API_BASE
  return {
    plugins: [react(), lpStaticGuard()],
    server: {
      port: 5173,
      proxy: target
        ? {
            '/api': {
              target: target.replace(/\/$/, ''),
              changeOrigin: true,
              rewrite: (path) => path.replace(/^\/api/, ''),
            },
          }
        : undefined,
    },
  }
})
