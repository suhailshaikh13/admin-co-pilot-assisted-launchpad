import { useId, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import styled from 'styled-components'
import { sampleAgentAnswer } from '../launchpad/helpCenterArticles'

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
  width: min(480px, 100%);
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 12px 40px rgba(15, 18, 20, 0.18);
`

const Title = styled.h2`
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
  color: #2f3130;
`

const Subtitle = styled.p`
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 20px;
  color: #646864;
`

const Suggestions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`

const SuggestionChip = styled.button`
  border: 1px solid #dcdcda;
  border-radius: 99px;
  padding: 6px 12px;
  background: #fff;
  font-size: 13px;
  font-weight: 600;
  line-height: 18px;
  color: #2f3130;
  cursor: pointer;

  &:hover {
    background: rgba(47, 49, 48, 0.06);
  }
`

const Composer = styled.div`
  display: flex;
  gap: 8px;
  align-items: stretch;
`

const Input = styled.input`
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #dcdcda;
  border-radius: 8px;
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;

  &:focus {
    outline: 2px solid #406cc4;
    outline-offset: 1px;
  }
`

const AskButton = styled.button`
  border: none;
  border-radius: 99px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  cursor: pointer;
  background: #2f3130;
  color: #fff;
  flex-shrink: 0;

  &:hover {
    background: #1f2120;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`

const Transcript = styled.div`
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const Bubble = styled.div<{ $role: 'user' | 'agent' }>`
  align-self: ${({ $role }) => ($role === 'user' ? 'flex-end' : 'flex-start')};
  max-width: 90%;
  padding: 10px 12px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 20px;
  background: ${({ $role }) => ($role === 'user' ? '#2f3130' : '#f8f7f6')};
  color: ${({ $role }) => ($role === 'user' ? '#fff' : '#2f3130')};
`

const Empty = styled.p`
  margin: 16px 0 0;
  font-size: 13px;
  line-height: 18px;
  color: #646864;
`

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
`

const CloseButton = styled.button`
  border: none;
  border-radius: 99px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  cursor: pointer;
  background: transparent;
  color: #2f3130;

  &:hover {
    background: rgba(47, 49, 48, 0.08);
  }
`

const SUGGESTED_QUESTIONS = [
  'How long does shipping take?',
  'What is your return policy?',
  'How do I track my order?',
] as const

interface Turn {
  role: 'user' | 'agent'
  text: string
}

interface CopilotTestAgentModalProps {
  businessName: string
  publishedTitles: string[]
  onClose: () => void
}

export default function CopilotTestAgentModal({
  businessName,
  publishedTitles,
  onClose,
}: CopilotTestAgentModalProps) {
  const titleId = useId()
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])

  const hasKnowledge = publishedTitles.length > 0
  const emptyHint = useMemo(
    () =>
      hasKnowledge
        ? 'Ask a question a customer might send. The trial agent answers from your published articles.'
        : 'Publish at least one Help center article so the trial agent has knowledge to answer from.',
    [hasKnowledge]
  )

  const ask = (raw: string) => {
    const text = raw.trim()
    if (!text || !hasKnowledge) return
    const answer =
      sampleAgentAnswer(businessName, publishedTitles) ??
      'Publish a Help center article so the trial agent can answer from your knowledge base.'
    setTurns(prev => [...prev, { role: 'user', text }, { role: 'agent', text: answer }])
    setQuestion('')
  }

  return createPortal(
    <Overlay role="presentation" onClick={onClose}>
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={event => event.stopPropagation()}
      >
        <Title id={titleId}>Test your AI agent</Title>
        <Subtitle>
          {hasKnowledge
            ? `Answering from ${publishedTitles.length} published article${publishedTitles.length === 1 ? '' : 's'}.`
            : 'No published articles yet.'}
        </Subtitle>

        {hasKnowledge && (
          <Suggestions>
            {SUGGESTED_QUESTIONS.map(item => (
              <SuggestionChip key={item} type="button" onClick={() => ask(item)}>
                {item}
              </SuggestionChip>
            ))}
          </Suggestions>
        )}

        <Composer>
          <Input
            value={question}
            onChange={event => setQuestion(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                ask(question)
              }
            }}
            placeholder="Ask a customer question"
            disabled={!hasKnowledge}
            aria-label="Customer question"
          />
          <AskButton type="button" disabled={!hasKnowledge || !question.trim()} onClick={() => ask(question)}>
            Ask
          </AskButton>
        </Composer>

        {turns.length === 0 ? (
          <Empty>{emptyHint}</Empty>
        ) : (
          <Transcript aria-live="polite">
            {turns.map((turn, index) => (
              <Bubble key={`${turn.role}-${index}`} $role={turn.role}>
                {turn.text}
              </Bubble>
            ))}
          </Transcript>
        )}

        <Actions>
          <CloseButton type="button" onClick={onClose}>
            Close
          </CloseButton>
        </Actions>
      </Dialog>
    </Overlay>,
    document.body
  )
}
