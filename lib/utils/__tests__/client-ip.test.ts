import { describe, it, expect } from 'vitest'
import { getClientIp, UNIDENTIFIED_CLIENT } from '@/lib/utils/client-ip'

function headers(init: Record<string, string>): Headers {
  return new Headers(init)
}

describe('getClientIp', () => {
  it('reads a single x-forwarded-for value', () => {
    expect(getClientIp(headers({ 'x-forwarded-for': '203.0.113.7' }))).toBe('203.0.113.7')
  })

  it('takes the leftmost entry of a proxy chain', () => {
    // Each hop appends, so the original client is first. Taking the last
    // entry would bucket every visitor behind the final proxy together.
    expect(
      getClientIp(headers({ 'x-forwarded-for': '203.0.113.7, 70.41.3.18, 150.172.238.178' })),
    ).toBe('203.0.113.7')
  })

  it('trims surrounding whitespace', () => {
    expect(getClientIp(headers({ 'x-forwarded-for': '  203.0.113.7 , 70.41.3.18' }))).toBe(
      '203.0.113.7',
    )
  })

  it('handles IPv6', () => {
    expect(getClientIp(headers({ 'x-forwarded-for': '2001:db8::8a2e:370:7334' }))).toBe(
      '2001:db8::8a2e:370:7334',
    )
  })

  it('falls back to x-real-ip when x-forwarded-for is absent', () => {
    expect(getClientIp(headers({ 'x-real-ip': '198.51.100.4' }))).toBe('198.51.100.4')
  })

  it('falls back to x-real-ip when x-forwarded-for is empty', () => {
    expect(
      getClientIp(headers({ 'x-forwarded-for': '', 'x-real-ip': '198.51.100.4' })),
    ).toBe('198.51.100.4')
  })

  it('falls back when the leftmost x-forwarded-for entry is blank', () => {
    // A malformed header like ", 70.41.3.18" must not yield an empty bucket
    // key — the RPC rejects empty p_ip_hash input as invalid.
    expect(
      getClientIp(headers({ 'x-forwarded-for': ', 70.41.3.18', 'x-real-ip': '198.51.100.4' })),
    ).toBe('198.51.100.4')
  })

  it('returns the sentinel when no address header is present', () => {
    // Happens in local `next dev`, where nothing proxies the request.
    expect(getClientIp(headers({}))).toBe(UNIDENTIFIED_CLIENT)
  })

  it('never returns an empty string', () => {
    const cases: Record<string, string>[] = [
      {},
      { 'x-forwarded-for': '' },
      { 'x-real-ip': '   ' },
      { 'x-forwarded-for': ' , ' },
    ]
    for (const init of cases) {
      expect(getClientIp(headers(init)).length).toBeGreaterThan(0)
    }
  })

  it('prefers x-forwarded-for over x-real-ip when both are usable', () => {
    expect(
      getClientIp(headers({ 'x-forwarded-for': '203.0.113.7', 'x-real-ip': '198.51.100.4' })),
    ).toBe('203.0.113.7')
  })
})
