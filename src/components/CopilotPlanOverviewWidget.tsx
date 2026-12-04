import styled from 'styled-components'
import { ZENDESK_PLANS, type PlanId } from '../launchpad/choosePlan'

const List = styled.div`
  margin-top: 12px;
  width: 100%;
  border: 1px solid #dedddb;
  border-radius: 16px;
  overflow: hidden;
  background: #fff;
`

const Card = styled.div<{ $suggested?: boolean }>`
  display: flex;
  position: relative;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  text-align: left;
  background: ${({ $suggested }) => ($suggested ? '#f5f8ff' : '#fff')};

  & + & {
    border-top: 1px solid #eae8e7;
  }
`

const Row = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 20px;
  position: relative;
  z-index: 1;
  box-sizing: border-box;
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

const Subtitle = styled.p`
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #646864;
`

const Meta = styled.p`
  margin: 4px 0 0;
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
  padding: 0 8px;
  border-radius: 16px;
  background: #e4e8f6;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #304073;
  white-space: nowrap;
`

interface CopilotPlanOverviewWidgetProps {
  recommendedPlanId?: PlanId
}

/**
 * Plan overview cards for Compare different plans.
 * Suggested plan uses the same recommendation-card tag treatment as go-live action items.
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
            <Row>
              <Content>
                <Copy>
                  <Title>{plan.name}</Title>
                  <Subtitle>{plan.summary}</Subtitle>
                  <Meta>{plan.priceLabel}</Meta>
                  <Meta>Best for: {plan.bestFor}</Meta>
                </Copy>
                {suggested && (
                  <TagRow>
                    <SuggestedTag>Suggested for you</SuggestedTag>
                  </TagRow>
                )}
              </Content>
            </Row>
          </Card>
        )
      })}
    </List>
  )
}
