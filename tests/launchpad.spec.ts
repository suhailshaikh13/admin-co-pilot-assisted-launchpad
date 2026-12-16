import { test, expect } from '@playwright/test'

test.describe('Launchpad trial experience', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
  })

  test('shows trial workspace and launchpad copilot', async ({ page }) => {
    await expect(page.getByText('See what your trial can do for Swift Finance')).toBeVisible()
    await expect(page.getByText('1 of 5 completed')).toBeVisible()
    await expect(page.getByText('Try a sample ticket')).toBeVisible()
    await expect(page.getByText('Ask your AI agent questions')).toBeVisible()
    await expect(page.getByText('Add to your knowledge base')).toBeVisible()
    await expect(page.getByText('Try a real ticket')).toBeVisible()
    await expect(page.getByText('Bring in your team').first()).toBeVisible()
    await expect(page.getByText('How can I help?')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help to get live quickly' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toBeVisible()
  })

  test('help to get live quickly shows checklist then article preview flow', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(page.getByText(/fastest path to go live/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByLabel(/Try a sample ticket, Completed/i)).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Preview Help center, Not started/i })
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Connect Support Email, Not started/i })
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Bring in your team, Not started/i })
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toBeVisible()

    await page.getByRole('button', { name: /Preview Help center, Not started/i }).click()
    await expect(page.getByText(/article 1 of 3/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Shipping and delivery for Northwind Trading')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Edit article' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Approve and publish' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Show go-live steps' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Show another article' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Approve and publish' }).click()
    await expect(page.getByText(/Preview Help center.*complete/i)).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByRole('button', { name: 'Test your AI agent' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Show another article' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Connect Support Email' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Test your AI agent' }).click()
    await expect(page.getByRole('dialog', { name: 'Test your AI agent' })).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(page.getByRole('dialog', { name: 'Test your AI agent' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Show another article' }).click()
    await expect(page.getByText(/article 2 of 3/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('button', { name: 'Approve and publish' })).toBeVisible()
  })

  test('help me choose a plan recommends immediately with plan card', async ({ page }) => {
    await page.getByRole('button', { name: 'Help me choose a plan' }).click()

    await expect(page.getByText(/recommended for you/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Plan')).toBeVisible()
    await expect(page.getByText('Suite Team')).toBeVisible()
    await expect(
      page.getByText(/Unify channels and start resolving with AI agents/i)
    ).toBeVisible()
    await expect(page.getByText(/Best for teams ready for omnichannel support with AI/i)).toBeVisible()
    await expect(page.getByText('AI agents')).toBeVisible()
    await expect(page.getByRole('link', { name: 'View more' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Buy Suite Team' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Buy your trial' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Buy your trial' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Compare different plans' })).toBeVisible()

    await page.getByRole('button', { name: 'Compare different plans' }).click()
    await expect(page.getByText(/quick look at current Zendesk plans/i)).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByLabel(/Suite Team, Suggested for you/i)).toBeVisible()
    await expect(page.getByText('Suggested for you')).toBeVisible()
    await expect(page.getByText(/compare two plans side by side/i)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Compare Suite Team and Support Team' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help to get live quickly' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Compare Suite Team and Suite Professional' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Compare Suite Team and Support Team' }).click()
    await expect(page.getByText(/recommended for you/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Recommended plan')).toBeVisible()
    await expect(page.getByText(/Select Suite Team/i)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Buy Suite Team' }).last()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Buy Support Team' }).last()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Ask a question' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'View plans' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Compare Suite Team and Suite Professional/i })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Compare different plans' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help to get live quickly' })).toBeVisible()
  })

  test('typed head-to-head plan compare shows side-by-side cards', async ({ page }) => {
    await page.getByRole('button', { name: 'Help me choose a plan' }).click()
    await expect(page.getByText(/recommended for you/i)).toBeVisible({ timeout: 15000 })

    const input = page.getByPlaceholder('Ask admin copilot')
    await input.fill('compare support team with suite team')
    await page.getByRole('button', { name: 'Send' }).click()

    await expect(page.getByText(/recommended for you/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Recommended plan')).toBeVisible()
    await expect(page.getByText('Suite Team').first()).toBeVisible()
    await expect(page.getByText('Support Team').first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'View plans' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Buy Suite Team' }).last()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Buy Support Team' }).last()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Compare different plans' })).toBeVisible()
  })

  test('try a sample ticket starts completed and can still be opened by typing', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(page.getByLabel(/Try a sample ticket, Completed/i)).toBeVisible({
      timeout: 15000,
    })
    await expect(
      page.getByRole('button', { name: /Try a sample ticket, Not started/i })
    ).toHaveCount(0)

    const input = page.getByPlaceholder('Ask admin copilot')
    await input.fill('Try a sample ticket')
    await page.getByRole('button', { name: 'Send' }).click()
    await expect(page.getByRole('button', { name: 'Draft a reply' })).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByRole('button', { name: 'Mark this ticket as solved' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Draft a reply' }).click()
    await expect(page.getByRole('button', { name: 'Approve and send' })).toBeVisible({
      timeout: 15000,
    })

    await page.getByRole('button', { name: 'Approve and send' }).click()
    await expect(page.getByText(/Try a sample ticket.*complete/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByLabel(/Try a sample ticket, Completed/i)).toBeVisible()
  })

  test('go-live mid-flow shows next action plus exit without scrolling', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(
      page.getByRole('button', { name: /Preview Help center, Not started/i })
    ).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: /Preview Help center, Not started/i }).click()
    await expect(page.getByRole('button', { name: 'Approve and publish' })).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByRole('button', { name: 'Show go-live steps' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Show another article' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Show go-live steps' }).click()
    await expect(page.getByText(/fastest path to go live/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByLabel(/Try a sample ticket, Completed/i)).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Preview Help center, Not started/i })
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toBeVisible()
  })

  test('completed go-live steps stay completed when reopening the checklist', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(
      page.getByRole('button', { name: /Bring in your team, Not started/i })
    ).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: /Bring in your team, Not started/i }).click()

    const input = page.getByPlaceholder('Ask admin copilot')
    await input.fill('alex@swiftfinance.io, Agent')
    await page.getByRole('button', { name: 'Send' }).click()
    await expect(page.getByText(/Ready to invite/i)).toBeVisible({ timeout: 15000 })
    await page.getByRole('button', { name: 'Approve and send invite' }).click()
    await expect(page.getByText(/Bring in your team.*complete/i)).toBeVisible({ timeout: 15000 })

    await page.getByRole('button', { name: 'Show go-live steps' }).click()
    await expect(page.getByLabel(/Try a sample ticket, Completed/i)).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByLabel(/Bring in your team, Completed/i)).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Preview Help center, Not started/i })
    ).toBeVisible()
  })

  test('bring in your team uses conversational invite flow', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(
      page.getByRole('button', { name: /Bring in your team, Not started/i })
    ).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: /Bring in your team, Not started/i }).click()

    await expect(page.getByText(/Invite a teammate in one reply/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/email, role/i)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Show go-live steps' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toBeVisible()

    const input = page.getByPlaceholder('Ask admin copilot')
    await input.fill('alex@swiftfinance.io, Agent')
    await page.getByRole('button', { name: 'Send' }).click()

    await expect(page.getByText(/Ready to invite/i)).toBeVisible({ timeout: 15000 })
    await page.getByRole('button', { name: 'Approve and send invite' }).click()
    await expect(page.getByText(/Invite sent to/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Bring in your team.*complete/i)).toBeVisible()
  })
})
