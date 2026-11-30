export type PlanId = 'support-team' | 'suite-team' | 'suite-professional' | 'suite-enterprise'

export interface PlanOption {
  id: PlanId
  name: string
  priceLabel: string
  priceShort: string
  summary: string
  recommendationLead: string
  highlights: string[]
  cardFeatures: string[]
  bestFor: string
}

export const ZENDESK_PLANS_URL = 'https://www.zendesk.com/pricing/'
export const ZENDESK_SUITE_PLANS_HELP_URL =
  'https://support.zendesk.com/hc/en-us/articles/4408846875034-About-the-Zendesk-Suite-plan-types'
export const ZENDESK_BUY_TRIAL_URL = 'https://www.zendesk.com/pricing/'

export const ZENDESK_PLANS: PlanOption[] = [
  {
    id: 'support-team',
    name: 'Support Team',
    priceLabel: 'From $19 / agent / month, billed annually',
    priceShort: '$19 per agent / month billed annually',
    summary: 'Core email and ticketing for teams that have outgrown a shared inbox.',
    recommendationLead: 'email and ticketing essentials',
    highlights: [
      'Email and ticketing',
      'Ticket routing and automations',
      'Prebuilt analytics dashboards',
    ],
    cardFeatures: ['Email and ticketing', 'Ticket routing', 'Prebuilt dashboards'],
    bestFor: 'Small teams focused on email support',
  },
  {
    id: 'suite-team',
    name: 'Suite Team',
    priceLabel: 'From $55 / agent / month, billed annually',
    priceShort: '$55 per agent / month billed annually',
    summary: 'Unify channels and start resolving with AI agents.',
    recommendationLead: 'AI-powered support across channels',
    highlights: [
      'AI agents and knowledge base',
      'Messaging and live chat',
      'Telephony and omnichannel routing',
    ],
    cardFeatures: ['AI agents', 'Knowledge base', 'Action builder'],
    bestFor: 'Teams ready for omnichannel support with AI',
  },
  {
    id: 'suite-professional',
    name: 'Suite Professional',
    priceLabel: 'From $115 / agent / month, billed annually',
    priceShort: '$115 per agent / month billed annually',
    summary: 'Optimize operations with advanced automation and AI-driven insights.',
    recommendationLead: 'advanced automation and AI-driven insights',
    highlights: [
      'Admin Copilot and AI writing tools',
      'Skills-based routing and IVR',
      'App Builder and richer reporting',
    ],
    cardFeatures: ['Admin Copilot', 'Skills-based routing', 'App Builder'],
    bestFor: 'Growing teams that need deeper AI and workflow control',
  },
  {
    id: 'suite-enterprise',
    name: 'Suite Enterprise + Copilot',
    priceLabel: 'Talk to Sales',
    priceShort: 'Talk to Sales',
    summary: 'Advanced security, governance, and the most proactive AI assistant.',
    recommendationLead: 'advanced security, governance, and proactive AI',
    highlights: [
      'Intelligent Triage and Auto Assist',
      'Approval workflows and custom roles',
      'Sandbox environment',
    ],
    cardFeatures: ['Intelligent Triage', 'Auto Assist', 'Sandbox'],
    bestFor: 'Larger orgs that need governance at scale',
  },
]

export function getPlanById(id: PlanId): PlanOption {
  const plan = ZENDESK_PLANS.find(entry => entry.id === id)
  if (!plan) return ZENDESK_PLANS[1]
  return plan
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

export function buildPlanRecommendationMessage(plan: PlanOption, _answer: string): string {
  return `**${plan.name}** is a good starting point, with ${plan.recommendationLead} at **${plan.priceShort}**. Share more about team size, budget, or must-have features to refine the recommendation.

<widget>plan-recommendation</widget>

<suggestions>
<chip>Compare different plans</chip>
<chip>Help to get live quickly</chip>
</suggestions>`
}

export function buildComparePlansMessage(recommendedPlanId?: PlanId): string {
  const recommended = recommendedPlanId ? getPlanById(recommendedPlanId) : undefined
  const lines = ZENDESK_PLANS.map(plan => {
    const marker = recommended?.id === plan.id ? ' (suggested for you)' : ''
    return `**${plan.name}**${marker}
${plan.summary}
${plan.priceLabel}
Best for: ${plan.bestFor}`
  }).join('\n\n')

  return `Here is a quick look at current Zendesk plans${recommended ? `, with **${recommended.name}** marked from your answers` : ''}.

${lines}

Review full details and current rates on the [Zendesk pricing page](${ZENDESK_PLANS_URL}).

[Read more: About the Zendesk Suite plan types](${ZENDESK_SUITE_PLANS_HELP_URL})

<suggestions>
<chip>Help to get live quickly</chip>
</suggestions>`
}

export const COMPARE_PLANS_QUERY = 'Compare different plans'
export const CHOOSE_PLAN_QUERY = 'Help me choose a plan'
