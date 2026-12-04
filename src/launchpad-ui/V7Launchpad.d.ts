import type { ReactNode, Ref } from 'react'

export interface V7LaunchpadProps {
  dropInKey?: number
  topSectionReady?: boolean
  firstSlotRef?: Ref<HTMLElement>
  welcomeActive?: boolean
  initialModal?: string | null
  hideCopilot?: boolean
  afterHeader?: ReactNode
  essentialsSectionTitle?: string
  essentialsHeading?: string
  onAllDone?: (() => void) | null
  profile?: unknown
  initialDone?: string[] | null
  /** Task ids marked done from Admin Copilot; merges into the essentials checklist. */
  syncedDone?: string[] | null
  agentViewLabel?: string | null
  onViewAgent?: (() => void) | null
  extraTasks?: Array<{ after: string; task: unknown }> | null
}

export declare function V7Launchpad(props: V7LaunchpadProps): JSX.Element
export default V7Launchpad
