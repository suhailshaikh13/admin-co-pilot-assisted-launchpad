export type PlanId = 'support-team' | 'suite-team' | 'suite-professional' | 'suite-enterprise'

export interface PlanOption {
  id: PlanId
  name: string
  priceLabel: string
  priceShort: string
  priceMonthly: string
  billingNote: string
  summary: string
  tagline: string
  recommendationLead: string
  strongerFitClause: string
  selectIf: string
  highlights: string[]
  cardFeatures: string[]
  compareIncludes: string[]
  bestFor: string
  compareBestFor: string
}

export const ZENDESK_PLANS_URL = 'https://www.zendesk.com/pricing/'
export const ZENDESK_SUITE_PLANS_HELP_URL =
  'https://support.zendesk.com/hc/en-us/articles/4408846875034-About-the-Zendesk-Suite-plan-types'
export const ZENDESK_BUY_TRIAL_URL = 'https://www.zendesk.com/pricing/'

const PLAN_TIER: Record<PlanId, number> = {
  'support-team': 0,
  'suite-team': 1,
  'suite-professional': 2,
  'suite-enterprise': 3,
}

export const ZENDESK_PLANS: PlanOption[] = [
  {
    id: 'support-team',
    name: 'Support Team',
    priceLabel: 'From $19 / agent / month, billed annually',
    priceShort: '$19 per agent / month billed annually',
    priceMonthly: '$19 per agent / month',
    billingNote: 'Billed yearly',
    summary: 'Core email and ticketing for teams that have outgrown a shared inbox.',
    tagline: 'Streamlined email support',
    recommendationLead: 'email and ticketing essentials',
    strongerFitClause: 'straightforward email ticketing',
    selectIf: 'for straightforward email support',
    highlights: [
      'Email and ticketing',
      'Ticket routing and automations',
      'Prebuilt analytics dashboards',
    ],
    cardFeatures: ['Email and ticketing', 'Ticket routing', 'Prebuilt dashboards'],
    compareIncludes: ['Email only', 'Basic email routing'],
    bestFor: 'Small teams focused on email support',
    compareBestFor: 'Straightforward email ticketing',
  },
  {
    id: 'suite-team',
    name: 'Suite Team',
    priceLabel: 'From $55 / agent / month, billed annually',
    priceShort: '$55 per agent / month billed annually',
    priceMonthly: '$55 per agent / month',
    billingNote: 'Billed yearly',
    summary: 'Unify channels and start resolving with AI agents.',
    tagline: 'AI and support across channels',
    recommendationLead: 'AI-powered support across channels',
    strongerFitClause: 'AI and support across channels',
    selectIf: 'if you want AI automation and support across all channels in one workspace',
    highlights: [
      'AI agents and knowledge base',
      'Messaging and live chat',
      'Telephony and omnichannel routing',
    ],
    cardFeatures: ['AI agents', 'Knowledge base', 'Action builder'],
    compareIncludes: ['AI agents', 'Email, chat, voice, and Help Center', 'Omnichannel routing'],
    bestFor: 'Teams ready for omnichannel support with AI',
    compareBestFor: 'AI and every customer channel',
  },
  {
    id: 'suite-professional',
    name: 'Suite Professional',
    priceLabel: 'From $115 / agent / month, billed annually',
    priceShort: '$115 per agent / month billed annually',
    priceMonthly: '$115 per agent / month',
    billingNote: 'Billed yearly',
    summary: 'Optimize operations with advanced automation and AI-driven insights.',
    tagline: 'Advanced automation and AI insights',
    recommendationLead: 'advanced automation and AI-driven insights',
    strongerFitClause: 'advanced automation and AI-driven insights',
    selectIf: 'if you need Admin Copilot, richer routing, and deeper reporting',
    highlights: [
      'Admin Copilot and AI writing tools',
      'Skills-based routing and IVR',
      'App Builder and richer reporting',
    ],
    cardFeatures: ['Admin Copilot', 'Skills-based routing', 'App Builder'],
    compareIncludes: ['Admin Copilot', 'Skills-based routing and IVR', 'App Builder and richer reporting'],
    bestFor: 'Growing teams that need deeper AI and workflow control',
    compareBestFor: 'Growing teams that need deeper AI control',
  },
  {
    id: 'suite-enterprise',
    name: 'Suite Enterprise + Copilot',
    priceLabel: 'Talk to Sales',
    priceShort: 'Talk to Sales',
    priceMonthly: 'Talk to Sales',
    billingNote: 'Custom pricing',
    summary: 'Advanced security, governance, and the most proactive AI assistant.',
    tagline: 'Governance and proactive AI at scale',
    recommendationLead: 'advanced security, governance, and proactive AI',
    strongerFitClause: 'governance, security, and proactive AI at scale',
    selectIf: 'if you need advanced security, approvals, and sandbox controls',
    highlights: [
      'Intelligent Triage and Auto Assist',
      'Approval workflows and custom roles',
      'Sandbox environment',
    ],
    cardFeatures: ['Intelligent Triage', 'Auto Assist', 'Sandbox'],
    compareIncludes: ['Intelligent Triage and Auto Assist', 'Approval workflows and custom roles', 'Sandbox environment'],
    bestFor: 'Larger orgs that need governance at scale',
    compareBestFor: 'Larger orgs that need governance at scale',
  },
]

const PLAN_NAME_PATTERNS: Array<{ id: PlanId; pattern: RegExp }> = [
  { id: 'suite-professional', pattern: /suite\s*professional|suite\s*pro\b/gi },
  { id: 'suite-enterprise', pattern: /suite\s*enterprise(?:\s*\+\s*copilot)?|enterprise\s*\+\s*copilot/gi },
  { id: 'suite-team', pattern: /suite\s*team/gi },
  { id: 'support-team', pattern: /support\s*team/gi },
]

export function getPlanById(id: PlanId): PlanOption {
  const plan = ZENDESK_PLANS.find(entry => entry.id === id)
  if (!plan) return ZENDESK_PLANS[1]
  return plan
}

export function isComparePlansOverviewQuery(message: string): boolean {
  const trimmed = message.trim()
  const lower = trimmed.toLowerCase()
  return (
    trimmed === COMPARE_PLANS_QUERY ||
    lower === 'compare different plans' ||
    lower === 'compare suite plans' ||
    lower === 'compare plans' ||
    lower === 'help me compare plans' ||
    lower === 'help me compare different plans'
  )
}

/** Extract ordered plan ids mentioned in free text (longest names first). */
export function extractPlanIdsFromText(text: string): PlanId[] {
  const lower = text.toLowerCase()
  const matches: Array<{ id: PlanId; index: number }> = []

  for (const { id, pattern } of PLAN_NAME_PATTERNS) {
    pattern.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = pattern.exec(lower)) !== null) {
      if (matches.some(entry => entry.id === id)) continue
      matches.push({ id, index: match.index })
    }
  }

  // Loose fallbacks when full plan names are shortened ("compare suite with support")
  if (matches.length < 2) {
    const used = new Set(matches.map(entry => entry.id))
    if (!used.has('suite-team') && !used.has('suite-professional') && !used.has('suite-enterprise')) {
      const suiteOnly = lower.match(/\bsuite\b/)
      if (suiteOnly && suiteOnly.index !== undefined) {
        matches.push({ id: 'suite-team', index: suiteOnly.index })
        used.add('suite-team')
      }
    }
    if (!used.has('support-team')) {
      const supportOnly = lower.match(/\bsupport\b/)
      if (supportOnly && supportOnly.index !== undefined) {
        matches.push({ id: 'support-team', index: supportOnly.index })
      }
    }
  }

  return matches.sort((a, b) => a.index - b.index).map(entry => entry.id)
}

/**
 * Detect a one-on-one compare request such as
 * "compare Support Team with Suite Team" or "Suite Team vs Support Team".
 */
export function parseHeadToHeadCompareRequest(text: string): { planA: PlanId; planB: PlanId } | null {
  const trimmed = text.trim()
  if (!trimmed || isComparePlansOverviewQuery(trimmed)) return null

  const lower = trimmed.toLowerCase()
  const looksLikeCompare =
    /\bcompare\b/.test(lower) ||
    /\bvs\.?\b/.test(lower) ||
    /\bversus\b/.test(lower) ||
    /\bagainst\b/.test(lower)

  if (!looksLikeCompare) return null

  const ids = extractPlanIdsFromText(lower).filter((id, index, all) => all.indexOf(id) === index)
  if (ids.length < 2) return null

  return { planA: ids[0], planB: ids[1] }
}

export function pickRecommendedComparePlan(
  planA: PlanId,
  planB: PlanId,
  preferredId?: PlanId
): PlanId {
  if (preferredId === planA || preferredId === planB) return preferredId
  return PLAN_TIER[planA] >= PLAN_TIER[planB] ? planA : planB
}

/** Infer a plan from one free-text requirements reply. */
export function recommendPlanFromFreeText(answer: string): PlanId {
  const blob = answer.toLowerCase()
  let score = 0

  if (/\b(1|2|3|4|5|few|small|solo)\b/.test(blob)) score += 0
  if (/\b(6|7|8|9|10|12|15|20|dozen)\b/.test(blob)) score += 1
  if (/\b(25|30|36|40|50|75|100|large)\b/.test(blob)) score += 2
  if (/\b(100\+|200|500|enterprise|global|hundreds)\b/.test(blob)) score += 3

  if (/\bemail\b/.test(blob) && !/\b(chat|messaging|phone|voice|social)\b/.test(blob)) score += 0
  if (/\b(chat|messaging|live chat)\b/.test(blob)) score += 1
  if (/\b(phone|voice|call)\b/.test(blob)) score += 2
  if (/\b(social|whatsapp|omnichannel|all channels)\b/.test(blob)) score += 3

  if (/\b(automation|reporting)\b/.test(blob)) score += 1
  if (/\b(ai|agent)\b/.test(blob)) score += 2
  if (/\b(advanced|customization|sandbox|security|governance|compliance)\b/.test(blob)) score += 3

  if (/\b(budget|cheap|affordable|low cost)\b/.test(blob)) score -= 1
  if (/\b(enterprise|unlimited)\b/.test(blob)) score += 2

  if (/\b(security|sandbox|governance|compliance|custom role)\b/.test(blob) || score >= 9) {
    return 'suite-enterprise'
  }
  if (score <= 1 && /\bemail\b/.test(blob) && !/\b(chat|messaging|ai)\b/.test(blob)) {
    return 'support-team'
  }
  if (score <= 4) {
    return 'suite-team'
  }
  if (score <= 7) {
    return 'suite-professional'
  }
  return 'suite-enterprise'
}

export function buildChoosePlanIntroMessage(): string {
  return `I'll help you choose between Zendesk Suite for support across multiple channels and Zendesk Support for ticket-based support. To recommend a plan, tell me:

- **Which channels you need:** email, messaging, voice, or social?
- **Which features matter most:** automation, reporting, AI, or advanced customization?
- **How many agents** will use Zendesk
- **What's your approximate budget?**

You can also ask me to compare plans and search for specific features from the plan comparison page in your trial.

[Read more: About the Zendesk Suite plan types](${ZENDESK_SUITE_PLANS_HELP_URL})`
}

export const BUY_YOUR_TRIAL_QUERY = 'Buy your trial'

export function buildPlanRecommendationMessage(plan: PlanOption, _answer: string): string {
  return `**${plan.name}** is **recommended for you**, with ${plan.recommendationLead} at **${plan.priceShort}**. Share more about team size, budget, or must-have features to refine the recommendation.

<widget>plan-recommendation</widget>

<suggestions>
<chip>${BUY_YOUR_TRIAL_QUERY}</chip>
<chip>Compare different plans</chip>
</suggestions>`
}

export function buildComparePlansMessage(recommendedPlanId?: PlanId): string {
  const recommended = recommendedPlanId ? getPlanById(recommendedPlanId) : undefined

  return `Here is a quick look at current Zendesk plans${recommended ? `, with **${recommended.name}** marked as **suggested for you** from your answers` : ''}.

<widget>plan-overview</widget>

Review full details and current rates on the [Zendesk pricing page](${ZENDESK_PLANS_URL}).

To compare two plans side by side, type something like **Compare Suite Team and Support Team**.

[Read more: About the Zendesk Suite plan types](${ZENDESK_SUITE_PLANS_HELP_URL})

<suggestions>
<chip>${BUY_YOUR_TRIAL_QUERY}</chip>
<chip>Compare Suite Team and Support Team</chip>
<chip>Compare Suite Team and Suite Professional</chip>
</suggestions>`
}

/** Plain plan list for reviewing the non-card compare-plans variant. */
export function buildComparePlansPlainMarkdown(recommendedPlanId?: PlanId): string {
  return ZENDESK_PLANS.map(plan => {
    const marker = recommendedPlanId === plan.id ? ' (**suggested for you**)' : ''
    return `**${plan.name}**${marker}
${plan.summary}
${plan.priceLabel}
Best for: ${plan.bestFor}`
  }).join('\n\n')
}

function headToHeadFollowUpChips(planAId: PlanId, planBId: PlanId): string[] {
  const compared = new Set([planAId, planBId])
  const chips: string[] = []

  const pairSuggestions: Array<[PlanId, PlanId]> = [
    ['suite-team', 'support-team'],
    ['suite-team', 'suite-professional'],
    ['suite-professional', 'suite-enterprise'],
    ['support-team', 'suite-professional'],
  ]

  for (const [leftId, rightId] of pairSuggestions) {
    if (compared.has(leftId) && compared.has(rightId)) continue
    const left = getPlanById(leftId)
    const right = getPlanById(rightId)
    chips.push(`Compare ${left.name} and ${right.name}`)
    if (chips.length >= 2) break
  }

  if (chips.length < 2) {
    chips.push(CHOOSE_PLAN_QUERY)
  }

  return chips
}

export function buildHeadToHeadCompareMessage(
  planAId: PlanId,
  planBId: PlanId,
  preferredId?: PlanId
): { payload: string; recommendedPlanId: PlanId; comparePlanIds: [PlanId, PlanId] } {
  const recommendedPlanId = pickRecommendedComparePlan(planAId, planBId, preferredId)
  const recommended = getPlanById(recommendedPlanId)
  const chips = headToHeadFollowUpChips(planAId, planBId)

  return {
    payload: `**${recommended.name}** is **recommended for you** if you need ${recommended.strongerFitClause}.

Here's what each plan includes.

<widget>plan-compare</widget>

<suggestions>
<chip>${BUY_YOUR_TRIAL_QUERY}</chip>
${chips.map(chip => `<chip>${chip}</chip>`).join('\n')}
</suggestions>`,
    recommendedPlanId,
    comparePlanIds: [planAId, planBId],
  }
}

export const COMPARE_PLANS_QUERY = 'Compare different plans'
export const CHOOSE_PLAN_QUERY = 'Help me choose a plan'
