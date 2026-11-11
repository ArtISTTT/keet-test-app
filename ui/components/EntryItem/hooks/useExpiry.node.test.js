import { describe, expect, it } from 'vitest'
import { useExpiry } from './useExpiry.js'

const CREATED_AT = Date.UTC(2026, 10, 11, 12, 0, 0)
const MINUTE = 60 * 1000

const expiringEntry = {
  key: 'entry-1',
  text: 'wifi password',
  createdAt: CREATED_AT,
  expiresAt: CREATED_AT + MINUTE
}

describe('useExpiry', () => {
  it('Given an entry kept forever, When evaluated, Then it does not expire', () => {
    expect(useExpiry({ ...expiringEntry, expiresAt: null }, CREATED_AT)).toEqual({
      expires: false
    })
  })

  it('Given a one-minute entry just created, When evaluated, Then the whole lifetime is left', () => {
    expect(useExpiry(expiringEntry, CREATED_AT)).toEqual({
      expires: true,
      left: MINUTE,
      urgent: false,
      percent: 100
    })
  })

  it('Given a one-minute entry at half its lifetime, When evaluated, Then half is left', () => {
    expect(useExpiry(expiringEntry, CREATED_AT + MINUTE / 2)).toEqual({
      expires: true,
      left: MINUTE / 2,
      urgent: false,
      percent: 50
    })
  })

  it('Given a one-minute entry with ten seconds left, When evaluated, Then it is urgent', () => {
    expect(useExpiry(expiringEntry, CREATED_AT + MINUTE - 10000)).toEqual({
      expires: true,
      left: 10000,
      urgent: true,
      percent: (10000 / MINUTE) * 100
    })
  })

  it('Given an entry past its expiry, When evaluated, Then nothing is left and it never goes negative', () => {
    expect(useExpiry(expiringEntry, CREATED_AT + 2 * MINUTE)).toEqual({
      expires: true,
      left: 0,
      urgent: true,
      percent: 0
    })
  })
})
