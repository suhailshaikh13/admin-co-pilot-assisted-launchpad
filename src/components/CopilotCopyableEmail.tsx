import { useCallback, useState } from 'react'
import styled from 'styled-components'
import { IconButton, Tooltip } from '@zendesk-ui/react-components'
import CopyStrokeIcon from '@zendeskgarden/svg-icons/src/16/copy-stroke.svg?react'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const Row = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  vertical-align: middle;
`

const EmailText = styled.strong`
  font-weight: 600;
  word-break: break-all;
`

interface CopilotCopyableEmailProps {
  email: string
  onCopied?: (email: string) => void
}

export function isCopyableEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

export default function CopilotCopyableEmail({ email, onCopied }: CopilotCopyableEmailProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      onCopied?.(email)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }, [email, onCopied])

  return (
    <Row>
      <EmailText>{email}</EmailText>
      <Tooltip content={copied ? 'Copied' : 'Copy email'} placement="top">
        <IconButton size="small" aria-label={`Copy ${email}`} onClick={handleCopy}>
          <CopyStrokeIcon />
        </IconButton>
      </Tooltip>
    </Row>
  )
}
