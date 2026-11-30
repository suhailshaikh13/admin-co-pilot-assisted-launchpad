import styled from 'styled-components'
import { SAMPLE_TICKET } from '../launchpad/sampleTicket'
import CopilotPreviewCard from './CopilotPreviewCard'

const TicketTitle = styled.p`
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
  color: #2f3130;
`

const Meta = styled.p`
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 16px;
  color: #646864;
`

const Description = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;
`

export default function CopilotTicketPreviewWidget() {
  return (
    <CopilotPreviewCard title="Ticket">
      <TicketTitle>{SAMPLE_TICKET.subject}</TicketTitle>
      <Meta>
        #{SAMPLE_TICKET.id} · {SAMPLE_TICKET.channel}
      </Meta>
      <Description>{SAMPLE_TICKET.summary}</Description>
    </CopilotPreviewCard>
  )
}
