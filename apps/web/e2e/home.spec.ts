import { expect, test } from '@playwright/test'

test('landing page pitches the product and shows featured meetups', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: /Make a plan/ })).toBeVisible()
  await expect(page.getByRole('link', { name: "See what's on" })).toBeVisible()
  await expect(page.getByTestId('activity-card')).toHaveCount(3)
})

test('explore lists the seeded upcoming activities', async ({ page }) => {
  await page.goto('/explore')

  await expect(page.getByRole('heading', { name: 'Find your people.' })).toBeVisible()
  await expect(page.getByTestId('activity-list')).toBeVisible()
  await expect(page.getByTestId('activity-card')).toHaveCount(4)
  await expect(page.getByText('Sunday morning 10k')).toBeVisible()
})

// QA: core journeys to cover as frontend lands them (see docs/HACKATHON.md).
test.fixme('browse: filter by category shows only matching activities', async () => {})
test.fixme('detail: shows participants and seats left', async () => {})
test.fixme('join: joining updates the count; leaving reverts it', async () => {})
test.fixme('host: create an activity and see it in the list', async () => {})
