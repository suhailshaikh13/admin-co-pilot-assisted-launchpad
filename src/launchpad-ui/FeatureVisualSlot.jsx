import styled from 'styled-components';
import aiAgentAnimation from './assets/ai-agent-animation.gif';
import knowledgeAnimation from './assets/knowledge-animation.gif';
import copilotTicketAnimation from './assets/copilot-ticket-animation.gif';
import retailSkillsAnimation from './assets/retail-skills-animation.gif';

// Bundle the task animations with the app. Public GIF URLs are relative to the
// page, so they 404 on nested routes like /ai-summit-labs/.
export const ANIMATION_SRC = aiAgentAnimation;
export const ANIMATION_ALT =
  'AI agent chat conversation resolving into a completed checklist';

export const BUBBLES_KNOWLEDGE_SRC = knowledgeAnimation;
export const BUBBLES_KNOWLEDGE_ALT =
  'Knowledge sources connecting to keep AI and team answers consistent';

export const TICKETS_ANIMATION_SRC = copilotTicketAnimation;
export const TICKETS_ANIMATION_ALT =
  'Agent drafting a ticket reply with AI assistance';

export const RETAIL_SKILLS_SRC = retailSkillsAnimation;
export const RETAIL_SKILLS_ALT =
  'AI agent recommending products in a shopper conversation';

const VisualPanel = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  min-height: 254px;
  padding: 24px;
  background: transparent;
  border-radius: 0 12px 12px 0;
  box-sizing: border-box;
  overflow: hidden;
`;

const FeatureAnimation = styled.img`
  display: block;
  max-height: 100%;
  max-width: min(420px, 100%);
  width: auto;
  height: auto;
  object-fit: contain;
`;

export function FeatureVisualSlot({ height }) {
  return (
    <VisualPanel aria-hidden="true" style={height ? { minHeight: height } : undefined}>
      <FeatureAnimation src={ANIMATION_SRC} alt={ANIMATION_ALT} />
    </VisualPanel>
  );
}
