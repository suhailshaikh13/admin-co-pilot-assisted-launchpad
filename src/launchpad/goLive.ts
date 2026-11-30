import {
  HELP_CENTER_PREVIEW_BRAND,
  HELP_CENTER_PREVIEW_SITE,
  buildHelpCenterArticles,
  type HelpCenterArticle,
} from './helpCenterArticles'
import { SAMPLE_TICKET } from './sampleTicket'
import { isValidInviteEmail, type TeamInviteRole } from './teamInvite'

export type GoLiveTaskId = 'help-center' | 'sample-ticket' | 'support-email' | 'bring-team'

export interface GoLiveProgress {
  helpCenter: boolean
  sampleTicket: boolean
  supportEmail: boolean
  bringTeam: boolean
}

export type GoLiveAwaiting =
  | null
  | 'article-action'
  | 'ticket-action'
  | 'ticket-reply-action'
  | 'support-email'
  | 'invite-email'
  | 'invite-role'

export const GO_LIVE_TASKS: Array<{ id: GoLiveTaskId; label: string; description: string }> = [
  {
    id: 'help-center',
    label: 'Preview Help center',
    description: 'Review and publish starter articles for your trial',
  },
  {
    id: 'sample-ticket',
    label: 'Try a sample ticket',
    description: 'Draft a reply and solve a practice ticket',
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
export const PREVIEW_HELP_CENTER_QUERY = 'Preview Help center'
export const TRY_SAMPLE_TICKET_QUERY = 'Try a sample ticket'
export const CONNECT_SUPPORT_EMAIL_QUERY = 'Connect Support Email'
export const BRING_IN_TEAM_QUERY = 'Bring in your team'
export const PUBLISH_ARTICLE_QUERY = 'Publish this article'
export const SHOW_NEXT_ARTICLE_QUERY = 'Show next article'
export const DRAFT_REPLY_QUERY = 'Draft a reply'
export const APPROVE_SEND_REPLY_QUERY = 'Approve and send reply'
export const MARK_TICKET_SOLVED_QUERY = 'Mark this ticket as solved'

export const EMPTY_GO_LIVE_PROGRESS: GoLiveProgress = {
  helpCenter: false,
  sampleTicket: false,
  supportEmail: false,
  bringTeam: false,
}

export function getGoLiveArticles(_businessName = HELP_CENTER_PREVIEW_BRAND): HelpCenterArticle[] {
  void _businessName
  return buildHelpCenterArticles(HELP_CENTER_PREVIEW_BRAND)
}

export function progressKeyForTask(taskId: GoLiveTaskId): keyof GoLiveProgress {
  switch (taskId) {
    case 'help-center':
      return 'helpCenter'
    case 'sample-ticket':
      return 'sampleTicket'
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

function checklistLines(progress: GoLiveProgress): string {
  return GO_LIVE_TASKS.map(task => {
    const done = progress[progressKeyForTask(task.id)]
    const status = done ? 'Done' : 'Not started'
    return `- **${task.label}** (${status}): ${task.description}`
  }).join('\n')
}

export function buildGoLiveIntroMessage(progress: GoLiveProgress = EMPTY_GO_LIVE_PROGRESS): string {
  const remaining = remainingGoLiveChips(progress)
  const allDone = remaining.length === 0

  if (allDone) {
    return `All four go-live essentials are done. Your trial is ready for real customer conversations.

Open **Agent Workspace** when you want to keep working tickets, or ask if you want help choosing a plan.`
  }

  return `The fastest path to go live is finishing these trial essentials. For this walkthrough, none of them are done yet:

${checklistLines(progress)}

Pick a step to start, or type the name of the step you want.${chipsBlock(remaining)}`
}

export function buildHelpCenterArticleMessage(
  _article: HelpCenterArticle,
  index: number,
  total: number
): string {
  void _article
  const position = index + 1
  const isLast = position >= total

  return `Here is article **${position} of ${total}** drafted for **${HELP_CENTER_PREVIEW_BRAND}** on **${HELP_CENTER_PREVIEW_SITE}**. Expand the preview to read the full draft.

Publish it to your Help center when it looks right${isLast ? ', or skip it to finish this step' : ', or move to the next article'}.

<widget>article-preview</widget>
${chipsBlock(
    isLast
      ? [PUBLISH_ARTICLE_QUERY, 'Skip and finish Help center']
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

${remaining.length > 0 ? 'Next, pick another go-live step:' : 'All four go-live essentials are done.'}${chipsBlock(remaining)}`
}

export function buildSampleTicketIntroMessage(): string {
  return `Here is a sample ticket from your trial inbox. Review the request in the preview below.

Draft a reply in this chat, or mark the ticket as solved when you are ready.

<widget>ticket-preview</widget>
${chipsBlock([DRAFT_REPLY_QUERY, MARK_TICKET_SOLVED_QUERY])}`
}

export function buildSampleTicketReplyMessage(): string {
  return `Suggested reply for ticket **#${SAMPLE_TICKET.id}**:

"${SAMPLE_TICKET.defaultReply}"

Approve and send this to the customer, or mark the ticket as solved if no reply is needed.
${chipsBlock([APPROVE_SEND_REPLY_QUERY, MARK_TICKET_SOLVED_QUERY])}`
}

export function buildSampleTicketReplySentMessage(): string {
  return `The reply is posted on ticket **#${SAMPLE_TICKET.id}**.

Mark the ticket as solved when the customer issue is resolved.
${chipsBlock([MARK_TICKET_SOLVED_QUERY])}`
}

export function buildSampleTicketSolvedMessage(progress: GoLiveProgress): string {
  const nextProgress: GoLiveProgress = { ...progress, sampleTicket: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `Ticket **#${SAMPLE_TICKET.id}** is solved. **Try a sample ticket** is complete.

${remaining.length > 0 ? 'Next, pick another go-live step:' : 'All four go-live essentials are done.'}${chipsBlock(remaining)}`
}

export function buildConnectSupportEmailPrompt(): string {
  return `Share the support email address you want customers to use. For example: support@${HELP_CENTER_PREVIEW_SITE}.`
}

export function buildConnectSupportEmailSuccessMessage(
  email: string,
  progress: GoLiveProgress
): string {
  const nextProgress: GoLiveProgress = { ...progress, supportEmail: true }
  const remaining = remainingGoLiveChips(nextProgress)

  return `**${email}** is connected as your support email for this trial. Inbound messages to that address create tickets in Agent Workspace.

**Connect Support Email** is complete.

${remaining.length > 0 ? 'Next, pick another go-live step:' : 'All four go-live essentials are done.'}${chipsBlock(remaining)}`
}

export function buildConnectSupportEmailInvalidMessage(): string {
  return `That does not look like a valid email address. Enter an address like support@${HELP_CENTER_PREVIEW_SITE}.`
}

export function buildBringInTeamEmailPrompt(): string {
  return `Share the email address of the teammate you want to invite.`
}

export function buildBringInTeamRolePrompt(email: string): string {
  return `**${email}** is ready to invite. Which role should they have?

- **Admin**: full account settings access
- **Agent**: work tickets and talk to customers
- **Light agent**: private comments only, no public replies
${chipsBlock(['Admin', 'Agent', 'Light agent'])}`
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

${remaining.length > 0 ? 'Next, pick another go-live step:' : 'All four go-live essentials are done.'}${chipsBlock(remaining)}`
}

export function buildBringInTeamInvalidEmailMessage(): string {
  return `That does not look like a valid email address. Enter an address like alex@${HELP_CENTER_PREVIEW_SITE}.`
}

export function isValidSupportEmail(email: string): boolean {
  return isValidInviteEmail(email)
}

export function matchGoLiveTask(message: string): GoLiveTaskId | null {
  const lower = message.trim().toLowerCase()
  if (lower === PREVIEW_HELP_CENTER_QUERY.toLowerCase() || lower.includes('preview help center')) {
    return 'help-center'
  }
  if (lower === TRY_SAMPLE_TICKET_QUERY.toLowerCase() || lower.includes('sample ticket')) {
    return 'sample-ticket'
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

export function isTeamRoleChip(message: string): message is TeamInviteRole {
  const trimmed = message.trim()
  return trimmed === 'Admin' || trimmed === 'Agent' || trimmed === 'Light agent'
}
