import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import styled from 'styled-components'
import type { HelpCenterArticle } from '../launchpad/helpCenterArticles'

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
  width: min(560px, 100%);
  max-height: min(840px, calc(100vh - 48px));
  display: flex;
  flex-direction: column;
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
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 20px;
  color: #646864;
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
  min-height: 0;
`

const Label = styled.label`
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  color: #2f3130;
`

const Input = styled.input`
  box-sizing: border-box;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dcdcda;
  border-radius: 8px;
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;
  background: #fff;

  &:focus {
    outline: 2px solid #406cc4;
    outline-offset: 1px;
  }
`

const TextArea = styled.textarea`
  box-sizing: border-box;
  width: 100%;
  min-height: 220px;
  max-height: 360px;
  padding: 10px 12px;
  border: 1px solid #dcdcda;
  border-radius: 8px;
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;
  background: #fff;
  resize: vertical;
  font-family: inherit;

  &:focus {
    outline: 2px solid #406cc4;
    outline-offset: 1px;
  }
`

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`

const Button = styled.button<{ $primary?: boolean }>`
  border: none;
  border-radius: 99px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  cursor: pointer;
  background: ${({ $primary }) => ($primary ? '#2f3130' : 'transparent')};
  color: ${({ $primary }) => ($primary ? '#fff' : '#2f3130')};

  &:hover {
    background: ${({ $primary }) => ($primary ? '#1f2120' : 'rgba(47, 49, 48, 0.08)')};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`

interface CopilotEditArticleModalProps {
  article: HelpCenterArticle
  onClose: () => void
  onSave: (next: Pick<HelpCenterArticle, 'title' | 'body'>) => void
}

export default function CopilotEditArticleModal({
  article,
  onClose,
  onSave,
}: CopilotEditArticleModalProps) {
  const titleId = useId()
  const bodyId = useId()
  const [title, setTitle] = useState(article.title)
  const [body, setBody] = useState(article.body)

  useEffect(() => {
    setTitle(article.title)
    setBody(article.body)
  }, [article])

  const canSave = title.trim().length > 0 && body.trim().length > 0

  return createPortal(
    <Overlay role="presentation" onClick={onClose}>
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={event => event.stopPropagation()}
      >
        <Title id={titleId}>Edit article</Title>
        <Subtitle>Update this Help center draft before you publish it for your trial agent.</Subtitle>
        <Field>
          <Label htmlFor={`${titleId}-input`}>Title</Label>
          <Input
            id={`${titleId}-input`}
            value={title}
            onChange={event => setTitle(event.target.value)}
            autoFocus
          />
        </Field>
        <Field>
          <Label htmlFor={bodyId}>Body</Label>
          <TextArea
            id={bodyId}
            value={body}
            onChange={event => setBody(event.target.value)}
            aria-label="Article body"
          />
        </Field>
        <Actions>
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            $primary
            disabled={!canSave}
            onClick={() => {
              if (!canSave) return
              onSave({ title: title.trim(), body: body.trim() })
            }}
          >
            Save draft
          </Button>
        </Actions>
      </Dialog>
    </Overlay>,
    document.body
  )
}
