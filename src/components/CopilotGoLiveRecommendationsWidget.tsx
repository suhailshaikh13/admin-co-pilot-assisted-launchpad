import styled from 'styled-components'
import ChevronRightIcon from '@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react'
import RocketFillIcon from '@zendesk-ui/assets/icons/20px/rocket-fill.svg?react'
import {
  GO_LIVE_TASKS,
  progressKeyForTask,
  type GoLiveProgress,
  type GoLiveTaskId,
} from '../launchpad/goLive'

const TASK_FEATURE_LABELS: Record<GoLiveTaskId, string> = {
  'sample-ticket': 'Tickets',
  'help-center': 'Knowledge',
  'support-email': 'Email',
  'bring-team': 'Team',
}

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  width: 100%;
`

const CardButton = styled.button<{ $done?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 20px;
  box-sizing: border-box;
  cursor: ${({ $done }) => ($done ? 'default' : 'pointer')};
  text-align: left;
  font: inherit;
  color: inherit;
  background: ${({ $done }) => ($done ? '#f5faf0' : '#fff')};
  border: 1px solid ${({ $done }) => ($done ? '#cce2b7' : '#eae9e8')};
  border-radius: 12px;
  position: relative;
  overflow: hidden;

  &:disabled {
    opacity: 1;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(64, 108, 196, 0.08);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
  }

  &:hover:not(:disabled)::after {
    opacity: 1;
  }

  &:focus-visible:not(:disabled) {
    outline: none;
    box-shadow:
      0 0 0 1px #fff,
      0 0 0 4px #1f73b7;
  }
`

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  min-width: 0;
  position: relative;
  z-index: 1;
`

const Copy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  min-width: 0;
`

const NextHint = styled.p`
  margin: 0 0 4px;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #406cc4;
`

const Title = styled.p<{ $done?: boolean }>`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${({ $done }) => ($done ? '#646864' : '#2f3130')};
  overflow: hidden;
  text-overflow: ellipsis;
`

const Subtitle = styled.p<{ $done?: boolean }>`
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

const FeatureTag = styled.span<{ $completed?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-sizing: border-box;
  height: 20px;
  padding: 2px 8px;
  border-radius: 16px;
  background: ${({ $completed }) => ($completed ? '#ddf0c9' : '#eae9e8')};
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: ${({ $completed }) => ($completed ? '#4b7d04' : '#2f3130')};
  white-space: nowrap;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }
`

const Chevron = styled.span<{ $hidden?: boolean }>`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 99px;
  color: #646864;
  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};
  position: relative;
  z-index: 1;
  pointer-events: none;

  svg {
    width: 20px;
    height: 20px;
  }
`

interface CopilotGoLiveRecommendationsWidgetProps {
  progress: GoLiveProgress
  onSelect: (taskId: GoLiveTaskId, label: string) => void
}

/**
 * Figma Card Side Sheet (Onboarding) adapted for go-live essentials.
 * Completed cards use a green fill, a Completed tag, and stay disabled.
 */
export default function CopilotGoLiveRecommendationsWidget({
  progress,
  onSelect,
}: CopilotGoLiveRecommendationsWidgetProps) {
  const nextTaskId = GO_LIVE_TASKS.find(task => !progress[progressKeyForTask(task.id)])?.id

  return (
    <List role="list" aria-label="Go-live essentials">
      {GO_LIVE_TASKS.map(task => {
        const done = progress[progressKeyForTask(task.id)]
        const featureLabel = TASK_FEATURE_LABELS[task.id]
        const isNext = !done && task.id === nextTaskId

        return (
          <CardButton
            key={task.id}
            type="button"
            role="listitem"
            $done={done}
            disabled={done}
            aria-disabled={done}
            onClick={() => {
              if (done) return
              onSelect(task.id, task.label)
            }}
            aria-label={
              done
                ? `${task.label}, Completed`
                : isNext
                  ? `${task.label}, Try this next`
                  : `${task.label}, Not started`
            }
          >
            <Content>
              <Copy>
                {isNext && <NextHint>Try this next</NextHint>}
                <Title $done={done}>{task.label}</Title>
                <Subtitle $done={done}>{task.description}</Subtitle>
              </Copy>
              <TagRow>
                {done ? (
                  <FeatureTag $completed>Completed</FeatureTag>
                ) : (
                  <FeatureTag>
                    <RocketFillIcon aria-hidden />
                    {featureLabel}
                  </FeatureTag>
                )}
              </TagRow>
            </Content>
            <Chevron $hidden={done} aria-hidden>
              <ChevronRightIcon />
            </Chevron>
          </CardButton>
        )
      })}
    </List>
  )
}
