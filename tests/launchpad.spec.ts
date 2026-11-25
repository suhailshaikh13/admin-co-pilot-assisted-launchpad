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

  test('help to get live quickly shows onboarding actions', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(page.getByText(/fastest way to go live/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('button', { name: 'Preview Help center' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Try a sample ticket' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Connect Support Email' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Bring in your team' })).toBeVisible()
  })

  test('help me choose a plan shows plan scaffold', async ({ page }) => {
    await page.getByRole('button', { name: 'Help me choose a plan' }).click()
    await expect(page.getByText(/help you choose a plan/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByRole('button', { name: 'Compare Suite plans' })).toBeVisible()
  })

  test('preview help center generates articles and completes journey', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await page.getByRole('button', { name: 'Preview Help center' }).click({ timeout: 15000 })

    await expect(page.getByText(/Northwind Trading/i).first()).toBeVisible({ timeout: 10000 })
    await expect(page.getByText(/Shipping and delivery for Northwind Trading/i).first()).toBeVisible({
      timeout: 10000,
    })

    await page.getByRole('button', { name: 'Select all' }).click()
    await page.getByRole('button', { name: 'Publish selected' }).click()
    await expect(page.getByText('Agent preview')).toBeVisible()
    await page.getByRole('button', { name: 'Finish preview' }).click()

    await expect(page.getByText(/Help center preview saved/i)).toBeVisible({ timeout: 5000 })
    await expect(page.getByText(/All three articles are/i)).toBeVisible()
  })

  test('try a sample ticket supports reply and solve flow', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await page.getByRole('button', { name: 'Try a sample ticket' }).click({ timeout: 15000 })

    await expect(page.getByText('Sample ticket #1')).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Unable to log in after password reset')).toBeVisible()

    await page.getByRole('button', { name: 'Yes, draft a reply' }).click()
    await expect(page.getByRole('button', { name: 'Approve and send' })).toBeVisible({ timeout: 8000 })

    await page.getByRole('button', { name: 'Make the tone warmer' }).click()
    await expect(page.getByLabel('Suggested reply').last()).toContainText('locked out', { timeout: 8000 })

    await page.getByRole('button', { name: 'Approve and send' }).click()
    await expect(page.getByText('The reply has been posted to the ticket.')).toBeVisible({ timeout: 8000 })
    await expect(page.getByRole('link', { name: /View ticket #1/i })).toBeVisible()

    await page.getByRole('button', { name: 'Solve this ticket' }).click()
    await expect(page.getByText(/Ticket #1 is solved/i)).toBeVisible({ timeout: 8000 })
  })

  test('bring in your team opens copilot-led invite flow', async ({ page }) => {
    await page.getByRole('button', { name: 'Help to get live quickly' }).click()
    await expect(page.getByRole('button', { name: 'Bring in your team' })).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: 'Bring in your team' }).click()

    await expect(page.getByText('Team invites').first()).toBeVisible({ timeout: 15000 })
    await expect(page.getByLabel('Email')).toHaveValue('alex@swiftfinance.io')

    await page.getByRole('button', { name: 'Invite' }).click()
    await expect(page.getByText('Invites sent')).toBeVisible({ timeout: 5000 })
    await expect(page.getByText(/You're all set/i)).toBeVisible({ timeout: 5000 })
  })
})
