import { POST } from './app/api/play/route.ts'
export default {
 async fetch(request: Request, env: any) {
  if (new URL(request.url).pathname === '/api/play') {
   return request.method === 'POST' ? POST(request) : new Response('POST required', {status:405})
  }
  return env.ASSETS.fetch(request)
 }
}
