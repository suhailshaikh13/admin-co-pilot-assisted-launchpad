import {
  HELP_CENTER_PREVIEW_BRAND,
  HELP_CENTER_PREVIEW_SITE,
  buildHelpCenterArticles,
  type HelpCenterArticle,
} from './helpCenterArticles'
import { SAMPLE_TICKET } from './sampleTicket'
import { isValidInviteEmail, type TeamInviteRole } from './teamInvite'

/** Copilot go-live task ids. Sample ticket first; Help center / Support email / Team follow. */
export type GoLiveTaskId = 'sample-ticket' | 'help-center' | 'support-email' | 'bring-team'

export interface GoLiveProgress {
  sampleTicket: boolean
  helpCenter: boolean
  supportEmail: boolean
  bringTeam: boolean
}

export type GoLiveAwaiting =
  | null
  | 'article-action'
  | 'ticket-action'
  | 'ticket-reply-action'
  | 'support-email'
  | 'support-email-forward-address'
  | 'support-email-forward-confirm'
  | 'invite-details'
  | 'invite-confirm'

/** Original go-live copy, sequenced with sample ticket first. */
export const GO_LIVE_TASKS: Array<{ id: GoLiveTaskId; label: string; description: string }> = [
  {
    id: 'sample-ticket',
    label: 'Try a sample ticket',
    description: 'Draft a reply and solve a practice ticket',
  },
  {
    id: 'help-center',
    label: 'Preview Help center',
    description: 'Review and publish starter articles for your trial',
  },
  {
    id: 'support-email',
    label: 'Connect Support Email',
    description: 'Link the inbox customers write to',
  },
  {
    id: 'bring-team',
    label: 'Bring in your team',
    description: 'Invite people who will work tickets with you',
  },
]

export const GO_LIVE_QUERY = 'Help to get live quickly'
export const TRY_SAMPLE_TICKET_QUERY = 'Try a sample ticket'
export const PREVIEW_HELP_CENTER_QUERY = 'Preview Help center'
export const CONNECT_SUPPORT_EMAIL_QUERY = 'Connect Support Email'
export const BRING_IN_TEAM_QUERY = 'Bring in your team'
export const PUBLISH_ARTICLE_QUERY = 'Approve and publish'
export const SHOW_NEXT_ARTICLE_QUERY = 'Show next article'
export const DRAFT_REPLY_QUERY = 'Draft a reply'
export const APPROVE_SEND_REPLY_QUERY = 'Approve and send'
export const APPROVE_SEND_INVITE_QUERY = 'Approve and send invite'

export const FORWARD_FROM_EMAIL_QUERY = 'Forward from another email'
export const IVE_CONNECTED_SUPPORT_EMAIL_QUERY = 'Confirm connection'
export const CONTINUE_EMAIL_FORWARDING_QUERY = 'Continue with email forwarding'
export const IVE_SET_UP_FORWARDING_QUERY = 'Approve and finish forwarding'
export const BACK_TO_EMAIL_OPTIONS_QUERY = 'Back to email options'

/** Trial Zendesk support address shown in Connect Support Email. */
export const ZENDESK_SUPPORT_EMAIL = 'support@northwindtrading.zendesk.com'

export const EMAIL_GMAIL_CONNECTOR_URL = '/admin/channels/email/gmail'
export const EMAIL_MICROSOFT_EXCHANGE_URL = '/admin/channels/email/microsoft'
export const EMAIL_ADVANCED_OPTIONS_URL = '/admin/channels/email'

export const EMPTY_GO_LIVE_PROGRESS: GoLiveProgress = {
  sampleTicket: false,
  helpCenter: false,
  supportEmail: false,
  bringTeam: false,
}

/**
 * Copilot go-live task → left Launchpad essential id.
 * Preview Help center ↔ Add to your knowledge base; sample ticket and team match 1:1.
 * Connect Support Email has no Launchpad twin in this prototype.
 */
export const GO_LIVE_TO_LAUNCHPAD_ESSENTIAL: Partial<Record<GoLiveTaskId, string>> = {
  'sample-ticket': 'sample-ticket',
  'help-center': 'knowledge',
  'bring-team': 'team',
}

export function launchpadEssentialForGoLiveTask(taskId: GoLiveTaskId): string | null {
  return GO_LIVE_TO_LAUNCHPAD_ESSENTIAL[taskId] ?? null
}

function essentialsCountLabel(count: number): string {
  return count === 1 ? '1 go-live essential' : `${count} go-live essentials`
}

export function getGoLiveArticles(_businessName = HELP_CENTER_PREVIEW_BRAND): HelpCenterArticle[] {
  void _businessName
  return buildHelpCenterArticles(HELP_CENTER_PREVIEW_BRAND)
}

export function progressKeyForTask(taskId: GoLiveTaskId): keyof GoLiveProgress {
  switch (taskId) {
    case 'sample-ticket':
      return 'sampleTicket'
    case 'help-center':
      return 'helpCenter'
    case 'support-email':
      return 'supportEmail'
    case 'bring-team':
      return 'bringTeam'
  }
}

export function remainingGoLiveChips(progress: GoLiveProgress): string[] {
  return GO_LIVE_TASKS.filter(task => !progress[progressKeyForTask(task.id)]).map(task => task.label)
}

function chipsBlock(chips: string[]): string {
  if (chips.length === 0) {
    return ''
  }
  return `\n\n<suggestions>\n${chips.map(chip => `<chip>${chip}</chip>`).join('\n')}\n</suggestions>`
}

function allDoneLine(): string {
  return `All ${essentialsCountLabel(GO_LIVE_TASKS.length)} are done. Your trial is ready for real customer conversations.`
}

function nextStepLine(remaining: string[]): string {
  return remaining.length > 0 ? 'Next, pick another go-live step:' : allDoneLine()
}

export function buildGoLiveIntroMessage(progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS): string {
  const remaining = remainingGoLiveChips(progress)
  const doneCount = GO_LIVE_TASKS.length - remaining.length
  const allDone = remaining.length === 0

  if (allDone) {
    return `${allDoneLine()}

Open **Agent Workspace** when you want to keep working tickets, or ask if you want help choosing a plan.`
  }

  const doneLead =
    doneCount > 0
      ? `**${doneCount}** of **${GO_LIVE_TASKS.length}** essentials are already **done**.`
      : `For this walkthrough, none of them are done yet.`

  return `The fastest path to go live is finishing these trial essentials. ${doneLead}

Pick a step to continue, or type the name of the step you want.

<widget>go-live-recommendations</widget>`
}

/** Plain-text checklist for reviewing the non-card go-live essentials variant. */
export function buildGoLiveEssentialsPlainMarkdown(progress: GoLiveProgress): string {
  return GO_LIVE_TASKS.map(task => {
    const done = progress[progressKeyForTask(task.id)]
    const status = done ? 'Completed' : 'Not started'
    return `- **${task.label}** (${status}): ${task.description}`
  }).join('\n')
}

export function buildHelpCenterArticleMessage(
  _article: HelpCenterArticle,
  index: number,
  total: number,
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  void _article
  const position = index + 1
  const isLast = position >= total
  const remainingAfterHelpCenter = remainingGoLiveChips({ ...progress, helpCenter: true })

  return `Here is article **${position} of ${total}** drafted for **${HELP_CENTER_PREVIEW_BRAND}** on **${HELP_CENTER_PREVIEW_SITE}**. Expand the preview to read the full draft.

Review the draft below. Approve and publish when it looks right${
    isLast
      ? remainingAfterHelpCenter.length > 0
        ? ', or pick another go-live step to continue'
        : ' to finish this step'
      : ', or move to the next article'
  }.

<widget>article-preview</widget>
${chipsBlock(
  isLast
    ? [PUBLISH_ARTICLE_QUERY, ...remainingAfterHelpCenter]
    : [PUBLISH_ARTICLE_QUERY, SHOW_NEXT_ARTICLE_QUERY]
)}`
}

export function buildArticlePublishedMessage(
  article: HelpCenterArticle,
  publishedCount: number,
  total: number,
  hasMore: boolean
): string {
  if (hasMore) {
    return `**${article.title}** is published on your Help center (${publishedCount} of ${total}).

Ready for the next article.${chipsBlock([SHOW_NEXT_ARTICLE_QUERY])}`
  }

  return `**${article.title}** is published. That finishes **Preview Help center** with **${publishedCount}** article${publishedCount === 1 ? '' : 's'} live for your trial agent.`
}

export function buildHelpCenterCompleteMessage(
  progress: GoLiveProgress,
  publishedCount: number,
  total: number
): string {
  const nextProgress: GoLiveProgress = { ...progress, helpCenter: true }
  const remaining = remainingGoLiveChips(nextProgress)
  const publishLine =
    publishedCount === 0
      ? `You reviewed all **${total}** articles without publishing. Publish anytime from Help center when you are ready.`
      : publishedCount === total
        ? `All **${total}** articles are published on **${HELP_CENTER_PREVIEW_SITE}**. Your trial agent can answer from them right away.`
        : `**${publishedCount}** of **${total}** articles are published on **${HELP_CENTER_PREVIEW_SITE}**.`

  return `**Preview Help center** is complete. ${publishLine}

${nextStepLine(remaining)}${chipsBlock(remaining)}`
}

export function buildSampleTicketIntroMessage(): string {
  return `Here is a sample ticket from your trial inbox. Review the request in the preview below.

Draft a reply in this chat when you are ready.

<widget>ticket-preview</widget>
${chipsBlock([DRAFT_REPLY_QUERY])}`
}

export function buildSampleTicketReplyMessage(): string {
  return `Suggested reply for ticket **#${SAMPLE_TICKET.id}**:

"${SAMPLE_TICKET.defaultReply}"

Review the draft, then approve and send to finish **Try a sample ticket**.
${chipsBlock([APPROVE_SEND_REPLY_QUERY])}`
}

export function buildSampleTicketReplySentMessage(progress: GoLiveProgress): string {
  const nextProgress: GoLiveProgress = { ...progress, sampleTicket: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `The reply is posted on ticket **#${SAMPLE_TICKET.id}**. **Try a sample ticket** is complete.

${nextStepLine(remaining)}${chipsBlock(remaining)}`
}

export function buildConnectSupportEmailPrompt(): string {
  return `**Step 1 of 2: Turn customer emails into tickets**

Connect the inbox customers already use, for example help@yourcompany.com. This doesn't change current workflows. If Zendesk isn't the right fit, the data is deleted securely.

**Choose how to connect**

**1. Gmail connector**
New Gmail messages become tickets. You can also import the last 300 emails.

**2. Microsoft Exchange**
New Microsoft messages become tickets. You can also import the last 300 emails.

**3. Forward from another email**
Forward mail from an external account into Zendesk. Continue in chat to finish setup.

**4. Zendesk email**
Share **${ZENDESK_SUPPORT_EMAIL}** with customers. Messages create tickets in Agent Workspace.

After you finish setup in Admin Center, confirm the connection here.

[Open Gmail connector](${EMAIL_GMAIL_CONNECTOR_URL})
[Open Microsoft Exchange](${EMAIL_MICROSOFT_EXCHANGE_URL})
[Go to advanced options](${EMAIL_ADVANCED_OPTIONS_URL})
${chipsBlock([IVE_CONNECTED_SUPPORT_EMAIL_QUERY, CONTINUE_EMAIL_FORWARDING_QUERY])}`
}

export function buildConnectSupportEmailDoneMessage(progress: GoLiveProgress): string {
  const nextProgress: GoLiveProgress = { ...progress, supportEmail: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `**Connect Support Email** is complete.

${nextStepLine(remaining)}${chipsBlock(remaining)}`
}

export function buildForwardEmailAskAddressMessage(): string {
  return `**Step 2 of 2: Set up email forwarding**

Share the support email customers already write to, for example help@yourcompany.com.
${chipsBlock([BACK_TO_EMAIL_OPTIONS_QUERY])}`
}

export function buildForwardEmailSetupMessage(customerEmail: string): string {
  return `**Step 2 of 2: Set up email forwarding**

1. **Enter your current support email**
   Using **${customerEmail}**.

2. **Sign in to your email account (outside Zendesk) and set up forwarding**
   Open provider settings, find forwarding or filters, and point support mail at Zendesk.

3. **Add this address as the forwarding email**
   **${ZENDESK_SUPPORT_EMAIL}**

When those steps are done, approve to finish forwarding.
${chipsBlock([IVE_SET_UP_FORWARDING_QUERY, BACK_TO_EMAIL_OPTIONS_QUERY])}`
}

export function buildForwardEmailCompleteMessage(
  progress: GoLiveProgress,
  customerEmail: string
): string {
  const nextProgress: GoLiveProgress = { ...progress, supportEmail: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `Email forwarding is set up for **${customerEmail}**. Messages forwarded to **${ZENDESK_SUPPORT_EMAIL}** create tickets automatically.

**Connect Support Email** is complete.

${nextStepLine(remaining)}${chipsBlock(remaining)}`
}

export function buildForwardEmailInvalidAddressMessage(): string {
  return `That does not look like a valid email address. Enter an address like help@${HELP_CENTER_PREVIEW_SITE}.
${chipsBlock([BACK_TO_EMAIL_OPTIONS_QUERY])}`
}

export function buildBringInTeamPrompt(): string {
  return `Invite a teammate in one reply using this format:

\`email, role\`

Example: alex@${HELP_CENTER_PREVIEW_SITE}, Agent

**Roles**
- **Admin**: full account settings access
- **Agent**: work tickets and talk to customers
- **Light agent**: private comments only, no public replies`
}

export function buildBringInTeamConfirmMessage(email: string, role: TeamInviteRole): string {
  return `Ready to invite **${email}** as **${role}**.

Approve and send the invite when this looks right.
${chipsBlock([APPROVE_SEND_INVITE_QUERY])}`
}

export function buildBringInTeamSuccessMessage(
  email: string,
  role: TeamInviteRole,
  progress: GoLiveProgress
): string {
  const nextProgress: GoLiveProgress = { ...progress, bringTeam: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `Invite sent to **${email}** as **${role}**. They will get an email with next steps to join your account.

**Bring in your team** is complete.

${nextStepLine(remaining)}${chipsBlock(remaining)}`
}

export function buildBringInTeamInvalidDetailsMessage(): string {
  return `That invite format is not valid. Reply with \`email, role\`, for example alex@${HELP_CENTER_PREVIEW_SITE}, Agent.

**Roles**
- **Admin**
- **Agent**
- **Light agent**`
}

export function parseBringInTeamDetails(
  message: string
): { email: string; role: TeamInviteRole } | null {
  const trimmed = message.trim()
  const commaParts = trimmed.split(',').map(part => part.trim()).filter(Boolean)

  let email = ''
  let roleText = ''

  if (commaParts.length >= 2) {
    email = commaParts[0]
    roleText = commaParts.slice(1).join(' ').trim()
  } else {
    const match = trimmed.match(/^(\S+)\s+(.+)$/)
    if (!match) return null
    email = match[1]
    roleText = match[2].trim()
  }

  if (!isValidInviteEmail(email)) return null

  const roleLower = roleText.toLowerCase()
  if (roleLower === 'admin') return { email, role: 'Admin' }
  if (roleLower === 'agent') return { email, role: 'Agent' }
  if (roleLower === 'light agent' || roleLower === 'lightagent') return { email, role: 'Light agent' }

  return null
}

export function isValidSupportEmail(email: string): boolean {
  return isValidInviteEmail(email)
}

export function matchGoLiveTask(message: string): GoLiveTaskId | null {
  const lower = message.trim().toLowerCase()
  if (lower === TRY_SAMPLE_TICKET_QUERY.toLowerCase() || lower.includes('sample ticket')) {
    return 'sample-ticket'
  }
  if (
    lower === PREVIEW_HELP_CENTER_QUERY.toLowerCase() ||
    lower.includes('preview help center') ||
    lower.includes('help center')
  ) {
    return 'help-center'
  }
  if (
    lower === CONNECT_SUPPORT_EMAIL_QUERY.toLowerCase() ||
    lower.includes('connect support email') ||
    lower.includes('support email')
  ) {
    return 'support-email'
  }
  if (lower === BRING_IN_TEAM_QUERY.toLowerCase() || lower.includes('bring in your team')) {
    return 'bring-team'
  }
  return null
}

export function isGoLiveEntryQuery(message: string): boolean {
  const lower = message.trim().toLowerCase()
  return (
    message.trim() === GO_LIVE_QUERY ||
    lower === 'go live quickly' ||
    lower.includes('get live quickly') ||
    lower.includes('go live quickly')
  )
}

