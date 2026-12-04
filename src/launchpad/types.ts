export type LaunchpadStage = 'idle' | 'progress' | 'live'

/** Entry-point quick prompts for assisted Launchpad flows (build on these). */
export const LAUNCHPAD_GET_LIVE_QUERY = 'Help to get live quickly'
export const LAUNCHPAD_CHOOSE_PLAN_QUERY = 'Help me choose a plan'
export const LAUNCHPAD_COMPARE_PLANS_QUERY = 'Compare different plans'
export const LAUNCHPAD_COMPARE_PLANS_ALT_QUERY = 'Help me compare plans'

/** @deprecated Use LAUNCHPAD_GET_LIVE_QUERY */
export const LAUNCHPAD_GO_LIVE_QUERY = LAUNCHPAD_GET_LIVE_QUERY
