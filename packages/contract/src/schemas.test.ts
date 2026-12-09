import { describe, expect, it } from 'vitest'

import { CreateActivityInputSchema, ListActivitiesInputSchema } from './schemas'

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
