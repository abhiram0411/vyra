import { onRequest } from './account.ts'

const origin = 'https://yourverse-workspace.pages.dev'
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'private, no-store',
  Vary: 'Origin',
}

// The handler verifies every bearer token with Supabase Auth before it touches
// admin APIs. The public project key alone never grants access.
Deno.serve(async (request: Request) => {
  if (request.headers.get('Origin') !== origin) return new Response(null, { status: 403 })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  const result = await onRequest({
    request,
    env: {
      SITE_ORIGIN: origin,
      SUPABASE_URL: Deno.env.get('SUPABASE_URL'),
      SUPABASE_SECRET_KEY: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    },
  })
  return new Response(null, { status: result.status, headers: cors })
})
