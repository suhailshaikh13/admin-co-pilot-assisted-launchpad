import styled from 'styled-components'

const Screen = styled.article`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px;
  box-sizing: border-box;
`

const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  line-height: 36px;
  color: #2f3130;
`

const Body = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: #646864;
`

/** Minimal stand-in when the checklist is finished and the user keeps exploring. */
export function V7PostTrialLaunchpadScreen() {
  return (
    <Screen aria-label="Post-trial Launchpad">
      <Title>You are set up for your trial</Title>
      <Body>
        Essentials are complete. Use Admin Copilot on the right if you want help getting live or
        choosing a plan.
      </Body>
    </Screen>
  )
}
