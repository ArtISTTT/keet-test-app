import { describe, expect, it } from 'vitest'
import { timeAgo, timeLeft } from './date.js'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const NOW = Date.UTC(2026, 10, 11, 12, 0, 0)

describe('date utils', () => {
  describe('timeAgo', () => {
    it.each([
      [0, 'just now'],
      [59 * SECOND, 'just now'],
      [MINUTE, '1 min ago'],
      [59 * MINUTE, '59 min ago'],
      [HOUR, '1 h ago'],
      [23 * HOUR, '23 h ago'],
      [DAY, '1 d ago'],
      [29 * DAY, '29 d ago']
    ])('Given an entry created %i ms ago, When formatted, Then it reads "%s"', (age, label) => {
      expect(timeAgo(NOW - age, NOW)).toBe(label)
    })
  })

  describe('timeLeft', () => {
    it.each([
      [1, '1s'],
      [SECOND, '1s'],
      [SECOND + 1, '2s'],
      [59 * SECOND, '59s'],
      [MINUTE, '1 min'],
      [59 * MINUTE, '59 min'],
      [HOUR, '1 h'],
      [23 * HOUR, '23 h']
    ])('Given %i ms left, When formatted, Then it reads "%s"', (left, label) => {
      expect(timeLeft(left)).toBe(label)
    })
  })
})
