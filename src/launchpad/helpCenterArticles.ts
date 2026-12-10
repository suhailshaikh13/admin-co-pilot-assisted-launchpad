export const HELP_CENTER_PREVIEW_BRAND = 'Northwind Trading'
export const HELP_CENTER_PREVIEW_SITE = 'northwindtrading.com'

export type ArticleStatus = 'unpublished' | 'published'

export interface HelpCenterArticle {
  id: string
  slug: string
  title: string
  excerpt: string
  /** Short teaser for compact lists. */
  previewLines: string
  /** Full Help center article body shown in the Copilot preview card. */
  body: string
  category: string
}

export interface HelpCenterCompletionSummary {
  businessName: string
  siteLabel: string
  articles: Array<HelpCenterArticle & { status: ArticleStatus }>
}

export function helpCenterArticleUrl(slug: string): string {
  return `https://${HELP_CENTER_PREVIEW_SITE}/hc/en-us/articles/${slug}`
}

export function inferSiteLabel(businessName: string): string {
  const slug = businessName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug ? `${slug}.com` : 'your-site.com'
}

export function buildHelpCenterArticles(businessName: string): HelpCenterArticle[] {
  const brand = businessName.trim() || 'your business'
  return [
    {
      id: 'shipping',
      slug: 'shipping-and-delivery',
      title: `Shipping and delivery for ${brand}`,
      excerpt:
        'Processing times, carriers, and how customers track an order after checkout.',
      previewLines:
        'Orders ship within 1–2 business days after payment clears. We email a tracking link as soon as the carrier scans the package.',
      category: 'Orders & shipping',
      body: `## Overview

When you shop with **${brand}**, we aim to get your order moving quickly and keep you updated at every step. This article covers processing times, shipping methods, tracking, and what to do if a package is delayed.

## Order processing

- Orders placed before **2:00 p.m. local warehouse time** on a business day usually leave the same day or next business day.
- Orders ship within **1–2 business days** after payment clears.
- Weekend and holiday orders begin processing on the next business day.
- You will receive an order confirmation email as soon as checkout completes.

If payment is under review, shipping starts after the payment clears. That can add one extra business day in rare cases.

## Shipping methods

At checkout you can choose:

1. **Standard shipping** — typically **3–7 business days** after the order ships for most U.S. addresses.
2. **Expedited shipping** — typically **2–3 business days** after the order ships where available.
3. **Overnight shipping** — available for select ZIP codes and eligible products.

International delivery times vary by destination and customs. Duties or import taxes may apply and are the customer’s responsibility unless noted at checkout.

## Tracking your package

We email a tracking link as soon as the carrier scans the package. You can also:

- Open **Order history** in your ${brand} account
- Select the order and open **Track shipment**
- Contact support with your order number if tracking has not updated for **48 hours** after the ship notice

Carrier scans can lag behind actual movement, especially early in transit.

## Delays and missing packages

If your delivery estimate has passed:

1. Check the tracking page for exceptions (weather, address issues, or local delays).
2. Confirm the shipping address on your confirmation email.
3. Wait **one additional business day** for carrier updates when storms or peak seasons apply.
4. Contact ${brand} support with your order number so we can open a carrier investigation.

We will help locate the package or arrange a replacement or refund based on what the carrier reports.

## Need more help?

Message us from your account or email support. Include your order number and the best way to reach you. We typically respond within **one business day**.`,
    },
    {
      id: 'returns',
      slug: 'returns-exchanges-warranty',
      title: `Returns, exchanges, and warranty`,
      excerpt:
        'Return window, condition requirements, and how customers start a return or warranty claim.',
      previewLines:
        'Most items can be returned within 30 days if they are unused and in original packaging. Start a return from your order history.',
      category: 'Policies',
      body: `## Return policy at a glance

Most ${brand} products can be returned within **30 days** of delivery when they are unused, in original packaging, and include all accessories.

Some items are final sale and cannot be returned. Final-sale products are labeled on the product page and on your order confirmation.

## What qualifies for a return

Eligible returns generally require:

- Request started within **30 days** of delivery
- Item unused and in sellable condition
- Original packaging and tags where applicable
- Proof of purchase (order number or receipt)

Items damaged by misuse, missing parts you removed, or products marked final sale are not eligible for a standard return.

## How to start a return

1. Sign in to your ${brand} account and open **Order history**.
2. Select the order and choose **Start a return**.
3. Pick the items and a return reason.
4. Print the prepaid label when one is offered, or follow the instructions for drop-off.
5. Keep your return tracking number until the refund is issued.

If you checked out as a guest, reply to your confirmation email with your order number and the items you want to return. Our team will send return instructions.

## Exchanges

Want a different size or color?

- Start a return for the original item, then place a new order for the replacement, **or**
- Contact support and ask for an exchange when stock is available

Exchanges depend on inventory. If the new item is out of stock, we will help with a refund or backorder option.

## Refunds

After we receive and inspect the return:

- Refunds usually post within **5–10 business days**
- The refund goes to the original payment method
- Shipping charges are refunded only when the return is due to our error or a defective item

Store credit may be offered as a faster option in some cases.

## Warranty claims

Select products include a manufacturer or ${brand} limited warranty covering defects in materials or workmanship.

To start a warranty claim:

1. Contact support with your order number and photos of the issue.
2. Describe when the problem started and how the product was used.
3. Follow the troubleshooting steps we send (if any).
4. If approved, we will repair, replace, or refund according to the warranty terms.

Warranty does not cover normal wear, accidents, or unauthorized modifications.

## Still need help?

Email support or message us from your account. Include your order number so we can locate the purchase quickly.`,
    },
    {
      id: 'getting-started',
      slug: 'getting-started',
      title: `Getting started with ${brand}`,
      excerpt:
        'Account setup, accepted payment methods, and the fastest way to reach your support team.',
      previewLines:
        'Create an account to save addresses and track orders. We accept major cards and PayPal. For help, message us from your account.',
      category: 'Getting started',
      body: `## Welcome to ${brand}

This guide helps new customers create an account, place a first order, and find support when they need it.

## Create your account

1. Go to ${HELP_CENTER_PREVIEW_SITE} and select **Create account**.
2. Enter your email and choose a password.
3. Confirm your email from the message we send.
4. Add a default shipping address so checkout is faster next time.

You can also continue as a guest, then create an account later from your order confirmation email.

## Place your first order

1. Browse products and add items to your cart.
2. Review quantities and any delivery options.
3. Enter shipping and billing details.
4. Choose a payment method and place the order.
5. Save your confirmation email — it includes your order number and next steps.

## Payment methods

We accept:

- Major credit and debit cards
- PayPal
- Other methods shown at checkout for your region

Your payment provider may show a temporary authorization before the charge finalizes. That is normal and usually clears after the order ships or the authorization expires.

## Track orders and manage your profile

From your account you can:

- View **Order history** and shipment tracking
- Update shipping addresses
- Manage email preferences
- Reorder previous purchases when available

## Contact support

The fastest ways to reach us:

1. Message us from your ${brand} account
2. Email support with your order number in the subject line
3. Reply to an order confirmation or shipping email

We typically respond within **one business day**. For urgent delivery issues, include tracking details and the best phone number to reach you.

## Tips for a smooth start

- Keep packaging until you confirm everything arrived in good condition
- Add support@{HELP_CENTER_PREVIEW_SITE.replace('.com', '')}.com to your contacts so order emails are not filtered
- Review our shipping and returns articles if you need timelines or policy details

Thanks for choosing ${brand}. We’re glad you’re here.`,
    },
  ]
}

export function sampleAgentAnswer(
  businessName: string,
  publishedTitles: string[]
): string | null {
  if (publishedTitles.length === 0) return null
  const brand = businessName.trim() || 'our store'
  if (publishedTitles.some(t => /return|warranty/i.test(t))) {
    return `Most returns are accepted within 30 days if items are unused and in original packaging. Customers can start a return from their ${brand} account or by replying to their order confirmation email.`
  }
  if (publishedTitles.some(t => /shipping/i.test(t))) {
    return `Standard shipping typically leaves our warehouse in 1–2 business days. You'll get a tracking link by email once the order ships.`
  }
  return `Thanks for reaching out to ${brand}. Published help articles cover orders, returns, and getting started — ask me anything in those topics.`
}
