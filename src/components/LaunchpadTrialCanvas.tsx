import styled from 'styled-components'
import { ThemeProvider as GardenThemeProvider } from '@zendeskgarden/react-theming'
import type { LaunchpadStage } from '../launchpad/types'
import { V7Launchpad } from '../launchpad-ui/V7Launchpad.jsx'

const Canvas = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: #fff;

  /* V7Launchpad brings its own page padding; keep the scroll region flush. */
  & > article {
    flex: 1;
    min-height: 100%;
    max-width: none;
  }
`

interface LaunchpadTrialCanvasProps {
  stage?: LaunchpadStage
  /** Launchpad essential ids completed via Admin Copilot. */
  syncedDone?: string[]
}

/**
 * Left-pane Launchpad — ported from trial-launchpad-enhancement V7/V12 checklist UI.
 * Copilot stays in the assisted shell on the right (`hideCopilot`).
 */
export default function LaunchpadTrialCanvas({
  stage = 'idle',
  syncedDone = [],
}: LaunchpadTrialCanvasProps) {
  void stage

  return (
    <Canvas>
      <GardenThemeProvider>
        <V7Launchpad hideCopilot syncedDone={syncedDone} />
      </GardenThemeProvider>
    </Canvas>
  )
}
