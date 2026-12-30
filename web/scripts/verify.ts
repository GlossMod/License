import { preview } from 'vite'

const server = await preview({preview: {port: 4174, strictPort: true}})
try {
  process.argv.splice(2, 0, 'http://localhost:4174/')
  await import('./check-site.ts')
} finally {
  await server.close()
}
