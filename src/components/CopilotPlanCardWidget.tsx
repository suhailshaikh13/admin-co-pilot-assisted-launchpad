import styled from 'styled-components'
import ExternalLinkIcon from '@zendesk-ui/assets/icons/20px/external-link-fill.svg?react'
import {
  ZENDESK_BUY_TRIAL_URL,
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

const FeatureList = styled.ul`
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  li {
    font-size: 14px;
    line-height: 20px;
    color: #2f3130;
  }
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

export const PLAN_RECOMMENDATION_LINKS = [
  { label: 'Buy your trial', href: ZENDESK_BUY_TRIAL_URL },
  {
    label: 'Read more: About the Zendesk Suite plan types',
    href: ZENDESK_SUITE_PLANS_HELP_URL,
  },
] as const

interface CopilotPlanCardWidgetProps {
  plan: PlanOption
  title?: string
  features?: string[]
}

export function PlanRecommendationLinks() {
  return (
    <ActionLinks>
      {PLAN_RECOMMENDATION_LINKS.map(link => (
        <ActionLink key={link.href + link.label} href={link.href} target="_blank" rel="noopener noreferrer">
          {link.label}
          <ExternalLinkIcon aria-hidden />
        </ActionLink>
      ))}
    </ActionLinks>
  )
}

export default function CopilotPlanCardWidget({
  plan,
  title = 'Plan',
  features,
}: CopilotPlanCardWidgetProps) {
  const featureItems = features ?? plan.cardFeatures

  return (
    <CopilotPreviewCard title={title}>
      <Body>
        <div>
          <PlanName>{plan.name}</PlanName>
          <Price>{plan.priceShort}</Price>
        </div>
        <FeatureList>
          {featureItems.map(feature => (
            <li key={feature}>{feature}</li>
          ))}
        </FeatureList>
      </Body>
    </CopilotPreviewCard>
  )
}
