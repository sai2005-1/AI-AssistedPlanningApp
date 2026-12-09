import { EventEmitter } from 'node:events'
import { Readable } from 'node:stream'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const mocks = vi.hoisted(() => ({ lookup: vi.fn(), request: vi.fn() }))
vi.mock('node:dns/promises', () => ({ lookup: mocks.lookup }))
vi.mock('node:http', () => ({ request: mocks.request }))
vi.mock('node:https', () => ({ request: mocks.request }))
import {
  isPublicCalendarAddress,
  readCalendarSource,
  MAX_CALENDAR_BYTES,
} from './calendar-source'

function form(url = 'https://school.instructure.com/feeds/private.ics') {
  const data = new FormData()
  data.set('url', url)
  return data
}
function response(status = 200, chunks = ['BEGIN:VCALENDAR'], headers = {}) {
  const stream = Readable.from(chunks.map((c) => Buffer.from(c)))
  Object.assign(stream, { statusCode: status, headers })
  mocks.request.mockImplementationOnce((_url, _options, callback) => {
    const req = new EventEmitter()
    Object.assign(req, { end: () => callback(stream) })
    return req
  })
  return stream
}
beforeEach(() => {
  vi.resetAllMocks()
  mocks.lookup.mockResolvedValue([{ address: '93.184.216.34', family: 4 }])
})
describe('calendar network policy (no real network)', () => {
  it.each([
    '0.0.0.0',
    '127.0.0.1',
    '10.0.0.1',
    '100.64.0.1',
    '169.254.169.254',
    '192.0.2.1',
    '198.18.0.1',
    '224.0.0.1',
    '255.255.255.255',
    '::',
    '::1',
    '::ffff:127.0.0.1',
    '::ffff:7f00:1',
    'fc00::1',
    'fe80::1',
    '2001:db8::1',
    '2002:7f00:1::',
    '64:ff9b::7f00:1',
  ])('rejects reserved address %s', (address) =>
    expect(isPublicCalendarAddress(address)).toBe(false),
  )
  it.each(['93.184.216.34', '2606:4700:4700::1111'])(
    'allows public unicast %s',
    (address) => expect(isPublicCalendarAddress(address)).toBe(true),
  )
  it.each([
    'file:///etc/passwd',
    'ftp://example.com/feed',
    'https://user:pass@example.com/feed',
    'http://localhost/feed',
    'http://example.local/feed',
    'https://example.com:8080/feed',
    'http://2130706433/feed',
  ])('rejects URL %s before transport', async (url) => {
    await expect(readCalendarSource(form(url))).rejects.toThrow()
    expect(mocks.request).not.toHaveBeenCalled()
  })
  it('rejects mixed DNS answers before transport', async () => {
    mocks.lookup.mockResolvedValue([
      { address: '93.184.216.34', family: 4 },
      { address: '10.0.0.1', family: 4 },
    ])
    await expect(readCalendarSource(form())).rejects.toThrow('Private')
    expect(mocks.request).not.toHaveBeenCalled()
  })
  it('pins the actual lookup and preserves original HTTPS hostname', async () => {
    response()
    expect(
      await readCalendarSource(form('webcal://school.instructure.com/feed')),
    ).toMatchObject({ isCanvas: true, text: 'BEGIN:VCALENDAR' })
    mocks.lookup.mockResolvedValue([{ address: '127.0.0.1', family: 4 }])
    const [url, options] = mocks.request.mock.calls[0]
    const callback = vi.fn()
    options.lookup(url.hostname, {}, callback)
    expect(callback).toHaveBeenCalledWith(null, '93.184.216.34', 4)
    expect(url.hostname).toBe('school.instructure.com')
    expect(options.agent).toBe(false)
    expect(options.family).toBe(4)
    expect(options.rejectUnauthorized).not.toBe(false)
    expect(mocks.lookup).toHaveBeenCalledTimes(1)
  })
  it.each([
    'http://example.com/feed',
    'file:///etc/passwd',
    'https://user:pass@example.com/feed',
    'https://127.0.0.1/feed',
  ])('rejects redirect to %s', async (location) => {
    const stream = response(302, [], { location })
    await expect(readCalendarSource(form())).rejects.toThrow()
    expect(stream.destroyed).toBe(true)
    expect(mocks.request).toHaveBeenCalledTimes(1)
  })
  it('validates changed DNS answers on a relative redirect', async () => {
    response(302, [], { location: '/next' })
    mocks.lookup
      .mockResolvedValueOnce([{ address: '93.184.216.34', family: 4 }])
      .mockResolvedValueOnce([{ address: '10.0.0.1', family: 4 }])
    await expect(readCalendarSource(form())).rejects.toThrow('Private')
  })
  it('follows a legitimate public redirect', async () => {
    response(302, [], { location: '/next' })
    response()
    expect((await readCalendarSource(form())).text).toBe('BEGIN:VCALENDAR')
  })
  it('stops redirect loops', async () => {
    for (let i = 0; i < 4; i++) response(302, [], { location: '/next' })
    await expect(readCalendarSource(form())).rejects.toThrow('too many')
  })
  it.each([{}, { 'content-length': '1' }])(
    'destroys oversized multibyte streams with headers %j',
    async (headers) => {
      const stream = response(200, ['é'.repeat(MAX_CALENDAR_BYTES / 2), 'é'], headers)
      await expect(readCalendarSource(form())).rejects.toThrow('5 MB')
      expect(stream.destroyed).toBe(true)
    },
  )
  it('bounds stalled DNS', async () => {
    vi.useFakeTimers()
    // AbortSignal.timeout uses native timers; stub only the signal factory.
    const controller = new AbortController()
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal)
    mocks.lookup.mockReturnValue(new Promise(() => {}))
    const pending = readCalendarSource(form())
    controller.abort()
    await expect(pending).rejects.toThrow('timed out')
    vi.restoreAllMocks()
    vi.useRealTimers()
  })
  it('preserves local ICS upload without network', async () => {
    const data = new FormData()
    data.set('file', new File(['BEGIN:VCALENDAR'], 'canvas.ics'))
    expect(await readCalendarSource(data)).toMatchObject({
      source: 'ics-file',
      isCanvas: true,
    })
    expect(mocks.request).not.toHaveBeenCalled()
  })
})

describe('Stage 3 independent network regressions', () => {
  it('rejects empty DNS answers without opening a connection', async () => {
    mocks.lookup.mockResolvedValue([])
    await expect(readCalendarSource(form())).rejects.toThrow('Private or reserved')
    expect(mocks.request).not.toHaveBeenCalled()
  })
  it('pins a public IPv6 answer with an explicit IPv6 family', async () => {
    mocks.lookup.mockResolvedValue([{ address: '2606:4700:4700::1111', family: 6 }])
    response()
    await readCalendarSource(form())
    const options = mocks.request.mock.calls[0][1]
    const callback = vi.fn()
    options.lookup('school.instructure.com', {}, callback)
    expect(options.family).toBe(6)
    expect(callback).toHaveBeenCalledWith(null, '2606:4700:4700::1111', 6)
  })
  it.each([
    'http://0x7f000001/feed',
    'http://0177.0.0.1/feed',
    'http://[::ffff:192.168.1.1]/feed',
  ])('rejects normalized destination %s', async (url) => {
    await expect(readCalendarSource(form(url))).rejects.toThrow()
    expect(mocks.request).not.toHaveBeenCalled()
  })
  it('keeps one total deadline across redirects and aborts a stalled response', async () => {
    const controller = new AbortController()
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal)
    try {
      response(302, [], { location: '/second' })
      const body = new Readable({ read() {} })
      Object.assign(body, { statusCode: 200, headers: {} })
      mocks.request.mockImplementationOnce((_url, _options, callback) => {
        const request = new EventEmitter()
        Object.assign(request, {
          end: () => {
            callback(body)
            queueMicrotask(() => controller.abort())
          },
        })
        return request
      })
      await expect(readCalendarSource(form())).rejects.toThrow('timed out')
      expect(timeout).toHaveBeenCalledExactlyOnceWith(20_000)
      expect(
        mocks.request.mock.calls.every((call) => call[1].signal === controller.signal),
      ).toBe(true)
      body.destroy()
    } finally {
      timeout.mockRestore()
    }
  })
  it('rejects a scheme change even when the initial URL uses HTTP', async () => {
    response(302, [], { location: 'ftp://example.test/calendar' })
    await expect(
      readCalendarSource(form('http://example.test/calendar')),
    ).rejects.toThrow('HTTP or HTTPS')
    expect(mocks.request).toHaveBeenCalledTimes(1)
  })
  it('accepts the exact byte boundary without a misleading character limit', async () => {
    response(200, ['x'.repeat(MAX_CALENDAR_BYTES)])
    expect((await readCalendarSource(form())).text.length).toBe(MAX_CALENDAR_BYTES)
  })
  it('rejects an oversized upload before any network request', async () => {
    const data = new FormData()
    data.set('file', new File(['x'.repeat(MAX_CALENDAR_BYTES + 1)], 'synthetic.ics'))
    await expect(readCalendarSource(data)).rejects.toThrow('5 MB')
    expect(mocks.request).not.toHaveBeenCalled()
  })
  it('rejects missing redirect locations and provider failure statuses', async () => {
    response(302, [])
    await expect(readCalendarSource(form())).rejects.toThrow('invalid redirect')
    response(500, [])
    await expect(readCalendarSource(form())).rejects.toThrow('500')
  })
})
