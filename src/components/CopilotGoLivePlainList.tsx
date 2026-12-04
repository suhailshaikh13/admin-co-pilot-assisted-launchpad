import styled from 'styled-components'
import Markdown from 'react-markdown'
import { QuickPrompt } from '@zendesk-ui/ai-assistant-chat'
import {
  GO_LIVE_TASKS,
  buildGoLiveEssentialsPlainMarkdown,
  progressKeyForTask,
  type GoLiveProgress,
  type GoLiveTaskId,
} from '../launchpad/goLive'

const Root = styled.div`
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
`

interface CopilotGoLivePlainListProps {
  progress: GoLiveProgress
  onSelect: (taskId: GoLiveTaskId, label: string) => void
}

export default function CopilotGoLivePlainList({
  progress,
  onSelect,
}: CopilotGoLivePlainListProps) {
  const remaining = GO_LIVE_TASKS.filter(task => !progress[progressKeyForTask(task.id)])

  return (
    <Root>
      <Markdown>{buildGoLiveEssentialsPlainMarkdown(progress)}</Markdown>
      {remaining.length > 0 && (
        <Chips>
          {remaining.map(task => (
            <QuickPrompt
              key={task.id}
              showIcon={false}
              onClick={() => onSelect(task.id, task.label)}
            >
              {task.label}
            </QuickPrompt>
          ))}
        </Chips>
      )}
    </Root>
  )
}
