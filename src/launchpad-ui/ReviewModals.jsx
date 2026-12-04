import styled from 'styled-components'

/**
 * Lightweight stubs for the enhancement Launchpad modals.
 * Copilot on the right owns the assisted flows; these keep accordion CTAs usable.
 */

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(47, 49, 48, 0.4);
`

const Dialog = styled.div`
  width: min(440px, 100%);
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 12px 40px rgba(15, 18, 20, 0.18);
`

const Title = styled.h2`
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
  color: #2f3130;
`

const Body = styled.p`
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 20px;
  color: #646864;
`

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`

const Button = styled.button`
  border: none;
  border-radius: 99px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  cursor: pointer;
  background: #2f3130;
  color: #fff;

  &:hover {
    background: #1f2120;
  }
`

function StubModal({ title, body, onClose }) {
  return (
    <Overlay role="presentation" onClick={onClose}>
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={event => event.stopPropagation()}
      >
        <Title>{title}</Title>
        <Body>{body}</Body>
        <Actions>
          <Button type="button" onClick={onClose}>
            Close
          </Button>
        </Actions>
      </Dialog>
    </Overlay>
  )
}

export function ReviewArticlesModal({ onClose }) {
  return (
    <StubModal
      title="Preview knowledge center"
      body="Use Admin Copilot on the right to preview and publish Help center articles."
      onClose={onClose}
    />
  )
}

export function AddKnowledgeModal({ onClose }) {
  return (
    <StubModal
      title="Edit knowledge"
      body="Ask Admin Copilot to help preview your Help center and publish starter articles."
      onClose={onClose}
    />
  )
}

export function AskAgentModal({ onClose }) {
  return (
    <StubModal
      title="Test your AI agent"
      body="Continue in Admin Copilot to walk through going live with your trial agent."
      onClose={onClose}
    />
  )
}

export function ExampleTicketModal({ onClose }) {
  return (
    <StubModal
      title="Reply to sample ticket"
      body="Ask Admin Copilot to try a sample ticket and draft a reply in chat."
      onClose={onClose}
    />
  )
}

export function ConnectExternalEmailModal({ onClose }) {
  return (
    <StubModal
      title="Connect your email"
      body="Ask Admin Copilot to connect your support email for this trial."
      onClose={onClose}
    />
  )
}

export function InviteTeamModal({ onClose }) {
  return (
    <StubModal
      title="Invite team members"
      body="Ask Admin Copilot to bring in your team with an email and role."
      onClose={onClose}
    />
  )
}

export function V4CompletionModal({ onClose, onSeePlans, onKeepExploring }) {
  return (
    <Overlay role="presentation" onClick={onClose}>
      <Dialog role="dialog" aria-modal="true" aria-label="Trial essentials complete" onClick={e => e.stopPropagation()}>
        <Title>Trial essentials complete</Title>
        <Body>Your Launchpad checklist is done. Keep exploring, or ask Admin Copilot to help choose a plan.</Body>
        <Actions>
          <Button type="button" onClick={onKeepExploring || onClose}>
            Keep exploring
          </Button>
          <Button type="button" onClick={onSeePlans || onClose}>
            See plan options
          </Button>
        </Actions>
      </Dialog>
    </Overlay>
  )
}

export function RecommendationModal({ onClose, onNotNow }) {
  return (
    <StubModal
      title="Compare plans"
      body="Ask Admin Copilot Help me choose a plan to get a recommendation from your requirements."
      onClose={onNotNow || onClose}
    />
  )
}
