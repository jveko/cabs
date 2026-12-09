import { describe, expect, it } from 'vitest'

import { ageOn } from './age'
import {
  CreateActivityInputSchema,
  EmojiSchema,
  ListActivitiesInputSchema,
  ListRequestsInputSchema,
  SaveProfileInputSchema,
} from './schemas'

describe('EmojiSchema', () => {
  it.each(['🏃', '👍🏽', '👨‍👩‍👧', '🇮🇩', '❤️'])('accepts %s', (emoji) => {
    expect(EmojiSchema.safeParse(emoji).success).toBe(true)
  })

  it.each(['', 'a', 'ab', '🏃🏃', 'a🏃', '1'])('rejects %j', (emoji) => {
    expect(EmojiSchema.safeParse(emoji).success).toBe(false)
  })
})

describe('SaveProfileInputSchema', () => {
  const valid = {
    name: 'Alice',
    avatarEmoji: '🏃',
    gender: 'female',
    birthPlace: 'Jakarta',
    birthDate: '1995-04-12',
    interests: ['running'],
  }

  it('coerces a date-input string and defaults bio', () => {
    const parsed = SaveProfileInputSchema.parse(valid)
    expect(parsed.birthDate).toBeInstanceOf(Date)
    expect(parsed.bio).toBe('')
  })

  it('rejects a birth date that is not in the past', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    expect(SaveProfileInputSchema.safeParse({ ...valid, birthDate: tomorrow }).success).toBe(false)
  })

  it.each([
    [[]],
    [['running', 'cycling', 'football', 'basketball', 'badminton', 'hiking']],
    [['running', 'running']],
    [['chess']],
  ])('rejects interests %j', (interests) => {
    expect(SaveProfileInputSchema.safeParse({ ...valid, interests }).success).toBe(false)
  })

  it.each(['name', 'avatarEmoji', 'gender', 'birthPlace', 'birthDate', 'interests'] as const)(
    'requires %s',
    (key) => {
      const { [key]: _omitted, ...rest } = valid
      expect(SaveProfileInputSchema.safeParse(rest).success).toBe(false)
    },
  )

  it('rejects genders outside male and female', () => {
    expect(SaveProfileInputSchema.safeParse({ ...valid, gender: 'other' }).success).toBe(false)
  })
})

describe('ageOn', () => {
  const born = new Date('1995-04-12T00:00:00.000Z')

  it('is one less the day before the birthday', () => {
    expect(ageOn(born, new Date('2026-04-11T12:00:00.000Z'))).toBe(30)
  })

  it('turns over on the birthday', () => {
    expect(ageOn(born, new Date('2026-04-12T12:00:00.000Z'))).toBe(31)
  })
})

describe('ListRequestsInputSchema', () => {
  it('defaults to pending requests', () => {
    expect(ListRequestsInputSchema.parse({ id: 'a' }).status).toBe('pending')
  })
})

describe('CreateActivityInputSchema', () => {
  const valid = {
    title: 'Sunday 10k',
    category: 'running',
    locationName: 'Central Park',
    startsAt: '2027-01-10T07:00:00.000Z',
    capacity: 6,
  }

  it('applies defaults and coerces dates', () => {
    const parsed = CreateActivityInputSchema.parse(valid)
    expect(parsed.description).toBe('')
    expect(parsed.endsAt).toBeNull()
    expect(parsed.startsAt).toBeInstanceOf(Date)
  })

  it('rejects endsAt before startsAt', () => {
    const result = CreateActivityInputSchema.safeParse({
      ...valid,
      endsAt: '2027-01-10T06:00:00.000Z',
    })
    expect(result.success).toBe(false)
  })

  it('rejects unknown categories', () => {
    expect(CreateActivityInputSchema.safeParse({ ...valid, category: 'chess' }).success).toBe(false)
  })
})

describe('ListActivitiesInputSchema', () => {
  it('defaults the page size', () => {
    expect(ListActivitiesInputSchema.parse({}).limit).toBe(20)
  })
})
