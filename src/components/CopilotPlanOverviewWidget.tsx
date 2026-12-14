import styled from 'styled-components'
import { ZENDESK_PLANS, type PlanId } from '../launchpad/choosePlan'
import CopilotPlanCardWidget from './CopilotPlanCardWidget'

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 12px;
  width: 100%;
  min-width: 0;
`

interface CopilotPlanOverviewWidgetProps {
  recommendedPlanId?: PlanId
}

/**
 * Plan overview using the same Copilot preview cards as head-to-head compare.
 */
export default function CopilotPlanOverviewWidget({
  recommendedPlanId,
}: CopilotPlanOverviewWidgetProps) {
  return (
    <List role="list" aria-label="Zendesk plans">
      {ZENDESK_PLANS.map(plan => {
        const suggested = recommendedPlanId === plan.id

        return (
          <div
            key={plan.id}
            role="listitem"
            aria-label={suggested ? `${plan.name}, Suggested for you` : plan.name}
          >
            <CopilotPlanCardWidget plan={plan} suggested={suggested} />
          </div>
        )
      })}
    </List>
  )
}
