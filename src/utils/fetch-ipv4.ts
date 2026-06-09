import https from 'node:https'
import http from 'node:http'

export function fetchIPv4(url: string): Promise<Response> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url)
    const mod = parsed.protocol === 'https:' ? https : http

    const req = mod.get(url, { family: 4 }, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk) => chunks.push(chunk))
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf-8')
        resolve(new Response(body, {
          status: res.statusCode,
          headers: Object.fromEntries(Object.entries(res.headers).map(([k, v]) => [k, String(v)])),
        }))
      })
    })

    req.on('error', reject)
    req.setTimeout(10_000, () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })
  })
}
