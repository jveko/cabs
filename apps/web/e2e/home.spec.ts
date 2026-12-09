import { expect, test } from '@playwright/test'

test('home lists upcoming seeded activities', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Upcoming activities' })).toBeVisible()
  await expect(page.getByTestId('activity-card')).toHaveCount(4)
  await expect(page.getByText('Indie night at the park')).toBeVisible()
})

// QA: core journeys to cover as frontend lands them (see docs/HACKATHON.md).
test.fixme('browse: filter by category shows only matching activities', async () => {})
test.fixme('detail: shows participants and seats left', async () => {})
test.fixme('join: joining updates the count; leaving reverts it', async () => {})
test.fixme('host: create an activity and see it in the list', async () => {})
