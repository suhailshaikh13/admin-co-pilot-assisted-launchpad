import styled from 'styled-components'
import ChevronRightIcon from '@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react'
import {
  GO_LIVE_TASKS,
  progressKeyForTask,
  type GoLiveProgress,
  type GoLiveTaskId,
} from '../launchpad/goLive'

const List = styled.div`
  margin-top: 12px;
  width: 100%;
  border: 1px solid #dedddb;
  border-radius: 16px;
  overflow: hidden;
  background: #fff;
`

const CardButton = styled.button`
  display: flex;
  position: relative;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  cursor: pointer;
  text-align: left;
  background: #fff;
  border: none;
  font: inherit;
  color: inherit;

  & + & {
    border-top: 1px solid #eae8e7;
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

  &:hover::after {
    opacity: 1;
  }

  &:focus-visible {
    z-index: 1;
    outline: none;
    box-shadow: inset 0 0 0 3px #406cc4, inset 0 0 0 4px #fff;
  }
`

const CardStatic = styled.div<{ $done?: boolean }>`
  display: flex;
  position: relative;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  text-align: left;
  background: ${({ $done }) => ($done ? '#f5faf0' : '#fff')};

  & + &,
  ${CardButton} + &,
  & + ${CardButton} {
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

const Title = styled.p<{ $done?: boolean }>`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${({ $done }) => ($done ? '#646864' : '#2f3130')};
`

const Subtitle = styled.p`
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

const CompletedTag = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: 20px;
  padding: 0 8px;
  border-radius: 16px;
  background: #ddf0c9;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #4b7d04;
  white-space: nowrap;
`

const Chevron = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  color: #646864;

  svg {
    width: 16px;
    height: 16px;
  }
`

interface CopilotGoLiveRecommendationsWidgetProps {
  progress: GoLiveProgress
  onSelect: (taskId: GoLiveTaskId, label: string) => void
}

/**
 * Admin Copilot recommendation cards for go-live essentials.
 * Completed steps use a subtle green wash, a Completed tag in the tag row, and are not actionable.
 */
export default function CopilotGoLiveRecommendationsWidget({
  progress,
  onSelect,
}: CopilotGoLiveRecommendationsWidgetProps) {
  return (
    <List role="list" aria-label="Go-live essentials">
      {GO_LIVE_TASKS.map(task => {
        const done = progress[progressKeyForTask(task.id)]
        const body = (
          <Row>
            <Content>
              <Copy>
                <Title $done={done}>{task.label}</Title>
                <Subtitle>{task.description}</Subtitle>
              </Copy>
              {done && (
                <TagRow>
                  <CompletedTag>Completed</CompletedTag>
                </TagRow>
              )}
            </Content>
            {!done && (
              <Chevron aria-hidden>
                <ChevronRightIcon />
              </Chevron>
            )}
          </Row>
        )

        if (done) {
          return (
            <CardStatic
              key={task.id}
              $done
              role="listitem"
              aria-label={`${task.label}, Completed`}
            >
              {body}
            </CardStatic>
          )
        }

        return (
          <CardButton
            key={task.id}
            type="button"
            role="listitem"
            onClick={() => onSelect(task.id, task.label)}
            aria-label={`${task.label}, Not started`}
          >
            {body}
          </CardButton>
        )
      })}
    </List>
  )
}
