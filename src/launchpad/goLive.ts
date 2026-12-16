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
export const SHOW_NEXT_ARTICLE_QUERY = 'Show another article'
export const TEST_AI_AGENT_QUERY = 'Test your AI agent'
export const DRAFT_REPLY_QUERY = 'Draft a reply'
export const APPROVE_SEND_REPLY_QUERY = 'Approve and send'
export const APPROVE_SEND_INVITE_QUERY = 'Approve and send invite'

export const FORWARD_FROM_EMAIL_QUERY = 'Forward from another email'
export const IVE_CONNECTED_SUPPORT_EMAIL_QUERY = 'Confirm connection'
export const CONTINUE_EMAIL_FORWARDING_QUERY = 'Continue with email forwarding'
export const IVE_SET_UP_FORWARDING_QUERY = 'Approve and finish forwarding'
export const BACK_TO_EMAIL_OPTIONS_QUERY = 'Back to email options'
/** Leave the current step and return to the go-live checklist. */
export const SHOW_GO_LIVE_STEPS_QUERY = 'Show go-live steps'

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
 * Demo default: sample ticket is already done from onboarding.
 * It stays in the checklist so people who skipped can still open it by name.
 */
export const INITIAL_GO_LIVE_PROGRESS: GoLiveProgress = {
  ...EMPTY_GO_LIVE_PROGRESS,
  sampleTicket: true,
}

/** Launchpad essentials already complete when the trial canvas loads. */
export const INITIAL_LAUNCHPAD_SYNCED_DONE = ['sample-ticket'] as const

/**
 * Copilot go-live task → left Launchpad essential id.
 * Preview Help center ↔ Add to your knowledge base; sample ticket and team match 1:1.
 * Connect Support Email has no Launchpad twin in this prototype.
 */
export const GO_LIVE_TO_LAUNCHPAD_ESSENTIAL: Partial<Record<GoLiveTaskId, string>> = {
  'sample-ticket': 'sample-ticket',
  'help-center': 'knowledge',
  // Connect Support Email ↔ Try a real ticket / connect email on Launchpad.
  'support-email': 'ticket',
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

const CHOOSE_PLAN_ESCAPE_QUERY = 'Help me choose a plan'

/**
 * Max two chips:
 * - Forward action + back (when there is a next step chip)
 * - Back + Help me choose a plan (when waiting on typed input / optional steps)
 * Back defaults to the go-live checklist. Nested steps can pass a local back.
 */
export function withFlowChips(
  primary: string[],
  progress: GoLiveProgress,
  currentTaskId?: GoLiveTaskId,
  options?: { back?: string }
): string {
  const back = options?.back ?? SHOW_GO_LIVE_STEPS_QUERY
  const nextFromPrimary = primary.find(
    chip => chip !== back && chip !== CHOOSE_PLAN_ESCAPE_QUERY
  )
  // Completions pass no currentTaskId so the first remaining step becomes "next".
  const nextFromRemaining =
    !nextFromPrimary && !currentTaskId
      ? remainingGoLiveChips(progress).find(
          label => label !== back && label !== CHOOSE_PLAN_ESCAPE_QUERY
        )
      : undefined
  const next = nextFromPrimary ?? nextFromRemaining

  const chips: string[] = []
  if (next) {
    chips.push(next)
  }
  if (back && back !== next) {
    chips.push(back)
  }
  // Optional steps (e.g. Bring in your team) need a plan escape when there is no forward chip.
  if (!next && !chips.includes(CHOOSE_PLAN_ESCAPE_QUERY)) {
    chips.push(CHOOSE_PLAN_ESCAPE_QUERY)
  }
  return chipsBlock(chips.slice(0, 2))
}

function allDoneLine(): string {
  return `All ${essentialsCountLabel(GO_LIVE_TASKS.length)} are done. Your trial is ready for real customer conversations.`
}

function nextStepLine(remaining: string[]): string {
  return remaining.length > 0
    ? 'Next, continue with the suggested step, or open the go-live checklist to pick another:'
    : allDoneLine()
}

export function buildGoLiveIntroMessage(progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS): string {
  const remaining = remainingGoLiveChips(progress)
  const doneCount = GO_LIVE_TASKS.length - remaining.length
  const allDone = remaining.length === 0

  if (allDone) {
    return `${allDoneLine()}

Open **Agent Workspace** when you want to keep working tickets, or ask if you want help choosing a plan.

<suggestions>
<chip>Help me choose a plan</chip>
</suggestions>`
  }

  const doneLead =
    doneCount > 0
      ? `**${doneCount}** of **${GO_LIVE_TASKS.length}** essentials are already **done**.`
      : `For this walkthrough, none of them are done yet.`

  return `The fastest path to go live is finishing these trial essentials. ${doneLead}

Pick a step to continue, or type the name of the step you want.

<widget>go-live-recommendations</widget>

<suggestions>
<chip>Help me choose a plan</chip>
</suggestions>`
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
    progress.helpCenter
      ? ', or open the go-live checklist to leave this step'
      : isLast
        ? remainingAfterHelpCenter.length > 0
          ? ' to finish this step, or open the go-live checklist to pick another step'
          : ' to finish this step'
        : ' — one publish completes this step. You can still review more drafts after that'
  }.

<widget>article-preview</widget>
${withFlowChips([PUBLISH_ARTICLE_QUERY], progress, 'help-center')}`
}

export function buildArticlePublishedMessage(
  article: HelpCenterArticle,
  publishedCount: number,
  total: number,
  hasMore: boolean,
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  void progress
  if (hasMore) {
    return `**${article.title}** is published on your Help center (${publishedCount} of ${total}).

**Preview Help center** is complete — one published article is enough. Test your AI agent with that knowledge, or review another draft.

<suggestions>
<chip>${TEST_AI_AGENT_QUERY}</chip>
<chip>${SHOW_NEXT_ARTICLE_QUERY}</chip>
</suggestions>`
  }

  return `**${article.title}** is published. That finishes reviewing Help center drafts with **${publishedCount}** article${publishedCount === 1 ? '' : 's'} live for your trial agent.`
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
      ? `You reviewed articles without publishing. Publish anytime from Help center when you are ready.`
      : publishedCount === 1
        ? `**1** article is published on **${HELP_CENTER_PREVIEW_SITE}**. Your trial agent can answer from it right away.`
        : publishedCount >= total
          ? `All **${total}** articles are published on **${HELP_CENTER_PREVIEW_SITE}**. Your trial agent can answer from them right away.`
          : `**${publishedCount}** of **${total}** articles are published on **${HELP_CENTER_PREVIEW_SITE}**.`

  const testChip =
    publishedCount > 0
      ? `\n\n<suggestions>\n<chip>${TEST_AI_AGENT_QUERY}</chip>\n<chip>${remaining[0] ?? SHOW_GO_LIVE_STEPS_QUERY}</chip>\n</suggestions>`
      : withFlowChips([], nextProgress)

  return `**Preview Help center** is complete. ${publishLine}

${nextStepLine(remaining)}${testChip}`
}

export function buildTestAgentOpenedMessage(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS,
  options?: { offerNextArticle?: boolean }
): string {
  if (options?.offerNextArticle) {
    return `The test window is open. Ask a customer question to see how the trial agent answers from your published Help center articles.

<suggestions>
<chip>${SHOW_NEXT_ARTICLE_QUERY}</chip>
<chip>${SHOW_GO_LIVE_STEPS_QUERY}</chip>
</suggestions>`
  }

  return `The test window is open. Ask a customer question to see how the trial agent answers from your published Help center articles.
${withFlowChips([], progress)}`
}

export function buildSampleTicketIntroMessage(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `Here is a sample ticket from your trial inbox. Review the request in the preview below.

Draft a reply when you are ready, or open the go-live checklist to pick another step.

<widget>ticket-preview</widget>
${withFlowChips([DRAFT_REPLY_QUERY], progress, 'sample-ticket')}`
}

export function buildSampleTicketReplyMessage(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `Suggested reply for ticket **#${SAMPLE_TICKET.id}**:

"${SAMPLE_TICKET.defaultReply}"

Review the draft, then approve and send to finish **Try a sample ticket**. Or open the go-live checklist to leave this step.
${withFlowChips([APPROVE_SEND_REPLY_QUERY], progress, 'sample-ticket')}`
}

export function buildSampleTicketReplySentMessage(progress: GoLiveProgress): string {
  const nextProgress: GoLiveProgress = { ...progress, sampleTicket: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `The reply is posted on ticket **#${SAMPLE_TICKET.id}**. **Try a sample ticket** is complete.

${nextStepLine(remaining)}${withFlowChips([], nextProgress)}`
}

export function buildConnectSupportEmailPrompt(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  void progress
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

Use the Admin Center links below to finish setup. To forward from another email instead, reply **${CONTINUE_EMAIL_FORWARDING_QUERY}**. Or open the go-live checklist to pick another step.

[Open Gmail connector](${EMAIL_GMAIL_CONNECTOR_URL})

[Open Microsoft Exchange](${EMAIL_MICROSOFT_EXCHANGE_URL})

[Go to advanced options](${EMAIL_ADVANCED_OPTIONS_URL})
${withFlowChips([], progress, 'support-email')}`
}

export function buildConnectSupportEmailDoneMessage(progress: GoLiveProgress): string {
  const nextProgress: GoLiveProgress = { ...progress, supportEmail: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `**Connect Support Email** is complete.

${nextStepLine(remaining)}${withFlowChips([], nextProgress)}`
}

export function buildForwardEmailAskAddressMessage(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `**Step 2 of 2: Set up email forwarding**

Share the support email customers already write to, for example help@yourcompany.com.

Reply with that address, or go back to email options.
${withFlowChips([], progress, 'support-email', { back: BACK_TO_EMAIL_OPTIONS_QUERY })}`
}

export function buildForwardEmailSetupMessage(
  customerEmail: string,
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `**Step 2 of 2: Set up email forwarding**

1. **Enter your current support email**
   Using **${customerEmail}**.

2. **Sign in to your email account (outside Zendesk) and set up forwarding**
   Open provider settings, find forwarding or filters, and point support mail at Zendesk.

3. **Add this address as the forwarding email**
   **${ZENDESK_SUPPORT_EMAIL}**

When those steps are done, approve to finish forwarding. Or go back to email options.
${withFlowChips([IVE_SET_UP_FORWARDING_QUERY], progress, 'support-email', {
  back: BACK_TO_EMAIL_OPTIONS_QUERY,
})}`
}

export function buildForwardEmailCompleteMessage(
  progress: GoLiveProgress,
  customerEmail: string
): string {
  const nextProgress: GoLiveProgress = { ...progress, supportEmail: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `Email forwarding is set up for **${customerEmail}**. Messages forwarded to **${ZENDESK_SUPPORT_EMAIL}** create tickets automatically.

**Connect Support Email** is complete.

${nextStepLine(remaining)}${withFlowChips([], nextProgress)}`
}

export function buildForwardEmailInvalidAddressMessage(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `That does not look like a valid email address. Enter an address like help@${HELP_CENTER_PREVIEW_SITE}.
${withFlowChips([], progress, 'support-email', { back: BACK_TO_EMAIL_OPTIONS_QUERY })}`
}

export function buildBringInTeamPrompt(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `Invite a teammate in one reply using this format:

\`email, role\`

Example: alex@${HELP_CENTER_PREVIEW_SITE}, Agent

**Roles**
- **Admin**: full account settings access
- **Agent**: work tickets and talk to customers
- **Light agent**: private comments only, no public replies

Reply with the invite details, or open the go-live checklist to pick another step.
${withFlowChips([], progress, 'bring-team')}`
}

export function buildBringInTeamConfirmMessage(
  email: string,
  role: TeamInviteRole,
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `Ready to invite **${email}** as **${role}**.

Approve and send the invite when this looks right. Or open the go-live checklist to leave this step.
${withFlowChips([APPROVE_SEND_INVITE_QUERY], progress, 'bring-team')}`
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

${nextStepLine(remaining)}${withFlowChips([], nextProgress)}`
}

export function buildBringInTeamInvalidDetailsMessage(
  progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS
): string {
  return `That invite format is not valid. Reply with \`email, role\`, for example alex@${HELP_CENTER_PREVIEW_SITE}, Agent.

**Roles**
- **Admin**
- **Agent**
- **Light agent**
${withFlowChips([], progress, 'bring-team')}`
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

