import { test, expect } from '@playwright/test'

test.describe('Launchpad trial experience', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
  })

  test('shows trial workspace and launchpad copilot', async ({ page }) => {
    await expect(page.getByText('Set up your trial essentials')).toBeVisible()
    await expect(page.getByText('1 of 5 completed')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Go to Agent Workspace' })).toBeVisible()
    await expect(page.getByText('Launch your trial')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help to get live quickly' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toBeVisible()
  })

  test('help to get live quickly shows checklist then article preview flow', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(page.getByText(/fastest path to go live/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Preview Help center/i).first()).toBeVisible()
    await expect(page.getByText(/Try a sample ticket/i).first()).toBeVisible()
    await expect(page.getByText(/Connect Support Email/i).first()).toBeVisible()
    await expect(page.getByText(/Bring in your team/i).first()).toBeVisible()

    await page.getByRole('button', { name: 'Preview Help center' }).click()
    await expect(page.getByText(/article 1 of 3/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Shipping and delivery for Northwind Trading')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Publish this article' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Show next article' })).toBeVisible()

    await page.getByRole('button', { name: 'Publish this article' }).click()
    await expect(page.getByText(/is published on your Help center/i)).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: 'Show next article' }).click()
    await expect(page.getByText(/article 2 of 3/i)).toBeVisible({ timeout: 15000 })
  })

  test('help me choose a plan asks requirements then recommends with plan card', async ({ page }) => {
    await page.getByRole('button', { name: 'Help me choose a plan' }).click()
    await expect(page.getByText(/choose between Zendesk Suite/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Which channels you need/i)).toBeVisible()
    await expect(page.getByRole('link', { name: /About the Zendesk Suite plan types/i })).toBeVisible()

    const input = page.getByPlaceholder('Ask admin copilot')
    await input.fill('Email, Messaging, automation, reporting, 36 agents')
    await page.getByRole('button', { name: 'Send' }).click()

    await expect(page.getByText(/good starting point/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Plan')).toBeVisible()
    await expect(page.getByText('Suite Team')).toBeVisible()
    await expect(page.getByRole('link', { name: 'View more' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Buy your trial' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Compare different plans' })).toBeVisible()

    await page.getByRole('button', { name: 'Compare different plans' }).click()
    await expect(page.getByText(/quick look at current Zendesk plans/i)).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByRole('button', { name: 'Help to get live quickly' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Help me choose a plan' })).toHaveCount(0)
  })

  test('try a sample ticket drafts reply in conversation', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await page.getByRole('button', { name: 'Try a sample ticket' }).click({ timeout: 15000 })

    await expect(page.getByText('Unable to log in after password reset')).toBeVisible({
      timeout: 15000,
    })
    await expect(page.getByRole('button', { name: 'Draft a reply' })).toBeVisible()

    await page.getByRole('button', { name: 'Draft a reply' }).click()
    await expect(page.getByText(/Suggested reply for ticket/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Approve and send reply/i)).toBeVisible()

    await page.getByRole('button', { name: 'Approve and send reply' }).click()
    await expect(page.getByText(/reply is posted/i)).toBeVisible({ timeout: 15000 })

    await page.getByRole('button', { name: 'Mark this ticket as solved' }).click()
    await expect(page.getByText(/Try a sample ticket.*complete|is solved/i)).toBeVisible({
      timeout: 15000,
    })
  })

  test('bring in your team uses conversational invite flow', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(page.getByRole('button', { name: 'Bring in your team' }).first()).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: 'Bring in your team' }).click()

    await expect(page.getByText(/email address of the teammate/i)).toBeVisible({ timeout: 15000 })

    const input = page.getByPlaceholder('Ask admin copilot')
    await input.fill('alex@swiftfinance.io')
    await page.getByRole('button', { name: 'Send' }).click()

    await expect(page.getByText(/Which role should they have/i)).toBeVisible({ timeout: 15000 })
    await page.getByRole('button', { name: 'Agent' }).click()
    await expect(page.getByText(/Invite sent to/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Bring in your team.*complete/i)).toBeVisible()
  })
})
