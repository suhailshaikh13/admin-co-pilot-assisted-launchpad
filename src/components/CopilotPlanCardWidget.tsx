import styled from 'styled-components'
import ExternalLinkIcon from '@zendesk-ui/assets/icons/20px/external-link-fill.svg?react'
import {
  ZENDESK_BUY_TRIAL_URL,
  ZENDESK_PLANS_URL,
  ZENDESK_SUITE_PLANS_HELP_URL,
  type PlanOption,
} from '../launchpad/choosePlan'
import CopilotPreviewCard from './CopilotPreviewCard'

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  min-width: 0;
`

const PlanName = styled.p`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
  color: #2f3130;
`

const Price = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 18px;
  color: #646864;
`

const Summary = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;
`

const BestFor = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 18px;
  color: #646864;
`

const FeatureList = styled.ul`
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const FeatureItem = styled.li`
  font-size: 13px;
  line-height: 18px;
  color: #2f3130;
`

const SuggestedTag = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: flex-start;
  box-sizing: border-box;
  height: 20px;
  padding: 2px 8px;
  border-radius: 16px;
  background: #eae9e8;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #2f3130;
  white-space: nowrap;
`

const ActionLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`

const ActionLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: #406cc4;
  text-decoration: none;

  svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }

  &:hover {
    text-decoration: underline;
  }
`

export const COMPARE_PLANS_LINKS = [
  { label: 'Zendesk pricing page', href: ZENDESK_PLANS_URL },
  {
    label: 'Read more: About the Zendesk Suite plan types',
    href: ZENDESK_SUITE_PLANS_HELP_URL,
  },
] as const

interface CopilotPlanCardWidgetProps {
  plan: PlanOption
  title?: string
  suggested?: boolean
}

function PlanActionLinks({
  links,
}: {
  links: ReadonlyArray<{ label: string; href: string }>
}) {
  return (
    <ActionLinks>
      {links.map(link => (
        <ActionLink key={link.href + link.label} href={link.href} target="_blank" rel="noopener noreferrer">
          {link.label}
          <ExternalLinkIcon aria-hidden />
        </ActionLink>
      ))}
    </ActionLinks>
  )
}

/** Recommendation CTAs: buy the suggested plan, plus trial (Suite Professional). */
export function PlanRecommendationLinks({ planName }: { planName: string }) {
  return (
    <PlanActionLinks
      links={[
        { label: `Buy ${planName}`, href: ZENDESK_PLANS_URL },
        { label: 'Buy your trial', href: ZENDESK_BUY_TRIAL_URL },
        {
          label: 'Read more: About the Zendesk Suite plan types',
          href: ZENDESK_SUITE_PLANS_HELP_URL,
        },
      ]}
    />
  )
}

export function ComparePlansLinks() {
  return <PlanActionLinks links={COMPARE_PLANS_LINKS} />
}

/** Buy either compared plan, plus a details link. */
export function PlanCompareDetailLinks({
  planAName,
  planBName,
}: {
  planAName: string
  planBName: string
}) {
  return (
    <PlanActionLinks
      links={[
        { label: `Buy ${planAName}`, href: ZENDESK_PLANS_URL },
        { label: `Buy ${planBName}`, href: ZENDESK_PLANS_URL },
        {
          label: `Read more: ${planAName} and ${planBName} details`,
          href: ZENDESK_PLANS_URL,
        },
      ]}
    />
  )
}

export default function CopilotPlanCardWidget({
  plan,
  title = 'Plan',
  suggested = false,
}: CopilotPlanCardWidgetProps) {
  return (
    <CopilotPreviewCard title={title}>
      <Body>
        <div>
          <PlanName>{plan.name}</PlanName>
          <Price>{plan.priceShort}</Price>
        </div>
        <Summary>{plan.summary}</Summary>
        <BestFor>Best for {plan.bestFor.charAt(0).toLowerCase() + plan.bestFor.slice(1)}</BestFor>
        <FeatureList aria-label={`${plan.name} includes`}>
          {plan.cardFeatures.map(feature => (
            <FeatureItem key={feature}>{feature}</FeatureItem>
          ))}
        </FeatureList>
        {suggested && <SuggestedTag>Suggested for you</SuggestedTag>}
      </Body>
    </CopilotPreviewCard>
  )
}
