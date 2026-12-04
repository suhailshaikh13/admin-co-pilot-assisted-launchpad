import styled from 'styled-components'
import { getPlanById, type PlanId, type PlanOption } from '../launchpad/choosePlan'
import CopilotPlanCardWidget from './CopilotPlanCardWidget'

const Root = styled.div`
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const Summary = styled.div`
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const SummaryLine = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;
`

function orderedPlans(
  planAId: PlanId,
  planBId: PlanId,
  recommendedPlanId: PlanId
): [PlanOption, PlanOption] {
  const planA = getPlanById(planAId)
  const planB = getPlanById(planBId)
  if (planA.id === recommendedPlanId) return [planA, planB]
  if (planB.id === recommendedPlanId) return [planB, planA]
  return [planA, planB]
}

interface CopilotPlanCompareWidgetProps {
  planAId: PlanId
  planBId: PlanId
  recommendedPlanId: PlanId
}

export default function CopilotPlanCompareWidget({
  planAId,
  planBId,
  recommendedPlanId,
}: CopilotPlanCompareWidgetProps) {
  const [primary, secondary] = orderedPlans(planAId, planBId, recommendedPlanId)

  return (
    <Root>
      <CopilotPlanCardWidget
        plan={primary}
        title="Recommended plan"
        features={primary.compareIncludes}
      />
      <CopilotPlanCardWidget plan={secondary} features={secondary.compareIncludes} />
      <Summary>
        <SummaryLine>
          Select <strong>{primary.name}</strong> {primary.selectIf}.
        </SummaryLine>
        <SummaryLine>
          Select <strong>{secondary.name}</strong> {secondary.selectIf}.
        </SummaryLine>
      </Summary>
    </Root>
  )
}
