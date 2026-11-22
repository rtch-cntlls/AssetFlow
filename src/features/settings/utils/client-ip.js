import { headers } from 'next/headers'

function isValidIp(ip) {
  if (!ip || typeof ip !== 'string') return false
  const trimmed = ip.trim()
  const ipv4Regex = /^(?:\d{1,3}\.){3}\d{1,3}$/
  const ipv6Regex = /^[0-9a-fA-F:]+$/
  return ipv4Regex.test(trimmed) || (trimmed.includes(':') && ipv6Regex.test(trimmed))
}

export async function getClientIpAddress() {
  const headerList = await headers()

  const candidates = [
    headerList.get('cf-connecting-ip'),
    headerList.get('x-vercel-forwarded-for'),
    headerList.get('x-real-ip'),
    headerList.get('x-forwarded-for'),
    headerList.get('x-client-ip'),
  ]

  for (const raw of candidates) {
    if (!raw) continue
    const firstIp = raw.split(',')[0]?.trim()
    if (isValidIp(firstIp)) {
      if (firstIp === '::1' || firstIp === '::ffff:127.0.0.1' || firstIp === '127.0.0.1') {
        return '127.0.0.1 (Local)'
      }
      return firstIp
    }
  }

  return 'Unknown IP'
}