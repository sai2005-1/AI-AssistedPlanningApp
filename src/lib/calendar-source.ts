import 'server-only'

import { lookup } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'

export const MAX_CALENDAR_BYTES = 5_000_000
const blocked = new BlockList()
for (const [address, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3],
] as const)
  blocked.addSubnet(address, prefix, 'ipv4')
const globalV6 = new BlockList()
globalV6.addSubnet('2000::', 3, 'ipv6')
for (const [address, prefix] of [
  ['2001::', 23],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['3fff::', 20],
] as const)
  blocked.addSubnet(address, prefix, 'ipv6')

export function isPublicCalendarAddress(address: string) {
  const family = isIP(address)
  if (family === 4) return !blocked.check(address, 'ipv4')
  // A conservative global-unicast policy also rejects mapped/compatible IPv4,
  // NAT64, link-local, ULA, multicast and transition tunnels.
  return (
    family === 6 && globalV6.check(address, 'ipv6') && !blocked.check(address, 'ipv6')
  )
}

function validateURL(url: URL) {
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    (url.port && url.port !== (url.protocol === 'https:' ? '443' : '80'))
  ) {
    throw new Error(
      'Use an HTTP or HTTPS calendar URL without credentials or a custom port.',
    )
  }
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase()
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Local network calendar URLs are not supported.')
  }
  return host
}

async function bounded<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const abort = () => reject(new Error('Calendar request timed out.'))
    signal.addEventListener('abort', abort, { once: true })
    promise
      .then(resolve, reject)
      .finally(() => signal.removeEventListener('abort', abort))
  })
}

async function readURL(initial: URL) {
  const signal = AbortSignal.timeout(20_000)
  let url = initial
  for (let hop = 0; hop < 4; hop++) {
    const host = validateURL(url)
    const answers = isIP(host)
      ? [{ address: host, family: isIP(host) }]
      : await bounded(lookup(host, { all: true, verbatim: true }), signal)
    if (
      !answers.length ||
      answers.some(({ address }) => !isPublicCalendarAddress(address))
    ) {
      throw new Error('Private or reserved network calendar URLs are not supported.')
    }
    const selected = answers[0]
    // The original URL preserves Host and HTTPS certificate/SNI validation. A
    // custom lookup pins the actual socket to the vetted answer, with no pool,
    // proxy, second DNS lookup, or automatic redirects.
    const result = await bounded(
      new Promise<{ location?: string; text?: string }>((resolve, reject) => {
        const request = (url.protocol === 'https:' ? httpsRequest : httpRequest)(
          url,
          {
            agent: false,
            family: selected.family,
            signal,
            headers: {
              Accept: 'text/calendar,text/plain;q=0.9',
              'User-Agent': 'Signal Calendar Importer',
            },
            lookup: (_hostname, _options, callback) =>
              callback(null, selected.address, selected.family),
          },
          (response) => {
            const status = response.statusCode ?? 0
            if ([301, 302, 303, 307, 308].includes(status)) {
              const location = response.headers.location
              response.destroy()
              if (!location)
                reject(new Error('Calendar server returned an invalid redirect.'))
              else resolve({ location })
              return
            }
            if (status < 200 || status >= 300) {
              response.destroy()
              reject(new Error(`Calendar server returned ${status}.`))
              return
            }
            const chunks: Buffer[] = []
            let size = 0
            const tooLarge = () => {
              response.destroy()
              reject(new Error('Calendar response is larger than 5 MB.'))
            }
            if (Number(response.headers['content-length']) > MAX_CALENDAR_BYTES) {
              tooLarge()
              return
            }
            response.on('data', (chunk: Buffer) => {
              size += chunk.length
              if (size > MAX_CALENDAR_BYTES) tooLarge()
              else chunks.push(chunk)
            })
            response.on('error', reject)
            response.on('aborted', () =>
              reject(new Error('Calendar response was interrupted.')),
            )
            response.on('end', () =>
              resolve({ text: Buffer.concat(chunks).toString('utf8') }),
            )
          },
        )
        request.on('error', reject)
        request.end()
      }),
      signal,
    )
    if (result.location) {
      const next = new URL(result.location, url)
      if (url.protocol === 'https:' && next.protocol !== 'https:')
        throw new Error('Calendar redirect must retain HTTPS.')
      url = next
    } else return result.text ?? ''
  }
  throw new Error('Calendar feed redirected too many times.')
}

export async function readCalendarSource(formData: FormData) {
  const file = formData.get('file')
  const urlValue = String(formData.get('url') ?? '').trim()
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_CALENDAR_BYTES)
      throw new Error('Choose an .ics file smaller than 5 MB.')
    const text = await file.text()
    return {
      isCanvas: /canvas|instructure/i.test(`${file.name}\n${text.slice(0, 2000)}`),
      source: 'ics-file' as const,
      text,
    }
  }
  if (!urlValue) throw new Error('Choose an .ics file or enter a calendar URL.')
  const url = new URL(urlValue.replace(/^webcal:\/\//i, 'https://'))
  const isCanvas =
    /(^|\.)instructure\.com$/i.test(url.hostname) || /canvas/i.test(url.hostname)
  const text = await readURL(url)
  if (/<(?:!doctype\s+)?html/i.test(text)) {
    throw new Error(
      isCanvas
        ? 'Canvas returned a web page instead of a calendar. Copy the Calendar Feed link from Canvas Calendar settings, not the browser page URL.'
        : 'That URL returned a web page instead of an .ics calendar.',
    )
  }
  return { isCanvas, source: 'ics-url' as const, text }
}
