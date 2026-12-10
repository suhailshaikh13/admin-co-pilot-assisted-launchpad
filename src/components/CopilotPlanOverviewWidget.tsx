import styled from 'styled-components'
import { ZENDESK_PLANS, type PlanId } from '../launchpad/choosePlan'

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  width: 100%;
`

const Card = styled.div<{ $suggested?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 20px;
  box-sizing: border-box;
  text-align: left;
  background: #fff;
  border: 1px solid #eae9e8;
  border-radius: 12px;
`

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  min-width: 0;
`

const Copy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  min-width: 0;
`

const Title = styled.p`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #2f3130;
`

const Meta = styled.p`
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #646864;
`

const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
`

const SuggestedTag = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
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

interface CopilotPlanOverviewWidgetProps {
  recommendedPlanId?: PlanId
}

/**
 * Plan overview using the same recommendation card shell as go-live essentials.
 */
export default function CopilotPlanOverviewWidget({
  recommendedPlanId,
}: CopilotPlanOverviewWidgetProps) {
  return (
    <List role="list" aria-label="Zendesk plans">
      {ZENDESK_PLANS.map(plan => {
        const suggested = recommendedPlanId === plan.id

        return (
          <Card
            key={plan.id}
            $suggested={suggested}
            role="listitem"
            aria-label={suggested ? `${plan.name}, Suggested for you` : plan.name}
          >
            <Content>
              <Copy>
                <Title>{plan.name}</Title>
                <Meta>{plan.priceLabel}</Meta>
              </Copy>
              {suggested && (
                <TagRow>
                  <SuggestedTag>Suggested for you</SuggestedTag>
                </TagRow>
              )}
            </Content>
          </Card>
        )
      })}
    </List>
  )
}
