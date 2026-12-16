import { forwardRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { createGlobalStyle, css, keyframes } from 'styled-components';
import { LG, MD, SM, XL } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import SparkleFillIcon from '@zendeskgarden/svg-icons/src/16/sparkle-fill.svg?react';
import BotSparkleFillIcon from '@zendeskgarden/svg-icons/src/16/bot-sparkle-fill.svg?react';
import EmailFillIcon from '@zendeskgarden/svg-icons/src/16/email-fill.svg?react';
import UserGroupFillIcon from '@zendeskgarden/svg-icons/src/16/user-group-fill.svg?react';
import CheckCircleFillIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';
import CircleFullStrokeIcon from '@zendeskgarden/svg-icons/src/16/circle-full-stroke.svg?react';
import CopyStrokeIcon from '@zendeskgarden/svg-icons/src/16/copy-stroke.svg?react';
import CheckCircleStrokeIcon from '@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react';
import XIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import NewWindowIcon from '@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react';
/* Right-hand "AI answers" lofi mockup (Figma 871:43026) — a self-contained
   flattened PNG of the product illustration that sits in the grouped card's
   kale-tinted preview pane. */
import launchpadIllustration from './assets/v2-launchpad-illustration.png';
import v6IdleVisual from './assets/v5-idle-visual.svg';
import aiGlowDoneSvg from './assets/v6-ai-glow-done.svg';
import aiGlowOpenSvg from './assets/v6-ai-glow-open.svg';
import {
  ANIMATION_ALT,
  ANIMATION_SRC,
  BUBBLES_KNOWLEDGE_ALT,
  BUBBLES_KNOWLEDGE_SRC,
  TICKETS_ANIMATION_ALT,
  TICKETS_ANIMATION_SRC,
} from './FeatureVisualSlot';
import {
  ReviewArticlesModal,
  AddKnowledgeModal,
  AskAgentModal,
  ExampleTicketModal,
  ConnectExternalEmailModal,
  InviteTeamModal,
  V4CompletionModal,
  RecommendationModal,
} from './ReviewModals';
import { V7PostTrialLaunchpadScreen } from './V7PostTrialLaunchpad';

const palette = PALETTE;

// Flora design tokens (pulled from the V2 Figma frame 871:42518 variables).
const flora = {
  defaultFg: '#2f3941', // fg/default
  descFg: '#68737d', // fg/subtle
  eyebrowFg: '#646864', // fg subtle eyebrow
  cardBorder: '#dcdcda', // border/🌸 default (Figma 981:70631)
  cardBorderSubtle: '#eae9e8', // border/🟢 subtle
  visualBorder: '#d8dcde', // border/default (visual pane — Figma 1027:86622)
  inputBorder: '#b7b7b3', // border/🌸 *input (open accordion row)
  blue100: '#f3f6fb', // blue/100
  blue200: '#e4eaf6', // blue/200 visual pane (not done + idle)
  green100: '#f0f3e3', // green/100 visual pane (open / done)
  linkFg: '#406cc4', // fg/🌸 primary
  blue600: '#698cd3', // blue/600 (open accordion left accent — Figma 945:80086)
  emphasis: '#2f3130', // button emphasis
  successFg: '#4b7d04', // bg/🌸 successEmphasis (check + progress)
  kaleBg: '#ecf9f9', // kale/100 (illustration pane)
  accent: '#8d59b1', // fg/🟡 accent (copilot sparkle)
  subtleBg: '#f8f9f9', // bg/subtle
};

// Open / done row fills — white (user override; accent bars carry state).
const openRowBg = palette.white;
const openDoneRowBg = palette.white;
const doneRowBg = palette.white;
const doneRowBgOpen = palette.white;

const SECTION_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';
const DONE_WIPE_EASING = 'cubic-bezier(0.33, 0, 0.2, 1)';
const ACCORDION_MS = 360;
const DONE_WIPE_MS = 720;
const MARK_DONE_ADVANCE_MS = 1000;
const GLOW_SIZE = 216;

// Task list / visual split — Figma 1027:86457 (flush grouped card, 392px visual pane).
const VISUAL_PANE_WIDTH = 392;
const OPEN_GRADIENT_WIDTH = '100%';

/* Accordion row shell — no row hover; header controls + action CTAs keep hover. */
const AccordionInteractionStyles = createGlobalStyle`
  [data-v7-accordion] [data-accordion-chrome]:not([data-accordion-control]),
  [data-v7-accordion] [data-accordion-chrome]:not([data-accordion-control]):hover,
  [data-v7-accordion] [data-accordion-chrome]:not([data-accordion-control]):focus,
  [data-v7-accordion] [data-accordion-chrome]:not([data-accordion-control]):focus-visible,
  [data-v7-accordion] [data-accordion-chrome]:not([data-accordion-control]):active {
    background: transparent !important;
    background-color: transparent !important;
    box-shadow: none !important;
    outline: none !important;
  }

  [data-v7-accordion] [data-accordion-action][data-variant='primary']:hover {
    background: #1f2120 !important;
  }

  [data-v7-accordion] [data-accordion-action][data-variant='basic']:hover {
    background: rgba(47, 49, 48, 0.08) !important;
  }

  [data-v7-accordion] [data-accordion-action][data-variant='share-email']:hover {
    background: rgba(47, 49, 48, 0.04) !important;
  }

  [data-v7-accordion] [data-accordion-action][data-variant='purple-glow']:hover::before {
    opacity: 1 !important;
  }

  [data-v7-accordion] [data-accordion-action][data-variant='copilot-prompt']:hover::before {
    opacity: 1 !important;
  }
`;

/* Wipe from the right edge — soft opacity ramp keeps it from feeling abrupt. */
const doneGradientWipe = keyframes`
  from {
    clip-path: inset(0 0 0 100%);
    opacity: 0.45;
  }
  to {
    clip-path: inset(0 0 0 0);
    opacity: 1;
  }
`;

/* Open-row blue exits toward the left as the green done wipe replaces it. */
const openBlueWipeOut = keyframes`
  from {
    clip-path: inset(0 0 0 0);
    opacity: 1;
  }
  to {
    clip-path: inset(0 100% 0 0);
    opacity: 1;
  }
`;

const actionsReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const PANE_COLOR_MS = 560;

const visualFadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const visualFadeOut = keyframes`
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(-6px) scale(0.99);
  }
`;

const visualEnterFromRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(28px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const visualEnterFromLeft = keyframes`
  from {
    opacity: 0;
    transform: translateX(-28px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const visualExitToLeft = keyframes`
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(-28px);
  }
`;

const visualExitToRight = keyframes`
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(28px);
  }
`;

const checkPopIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.82);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const ContentArea = styled.article`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px;
  box-sizing: border-box;
  background: ${palette.white};

  @media (max-width: 1024px) {
    padding: 32px;
  }

  @media (max-width: 768px) {
    padding: 24px;
  }

  @media (max-width: 480px) {
    padding: 16px 8px;
  }
`;

/* --------------------------------- Header --------------------------------- */

const PageHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 32px;
`;

/* ---------------------------- Admin copilot row --------------------------- */

const CopilotBlock = styled.section`
  margin-bottom: 24px;
`;

const CopilotHeading = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

const CopilotSparkle = styled(SparkleFillIcon)`
  width: 18px;
  height: 18px;
  color: ${flora.accent};
  flex-shrink: 0;
`;

const QuickPromptRow = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: 480px) {
    flex-wrap: nowrap;
    gap: 6px;
  }
`;

const QuickPromptChip = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 16px;
  border: none;
  border-radius: 99px;
  background: rgba(100, 104, 100, 0.08);
  color: ${flora.emphasis};
  font-family: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  white-space: nowrap;
  transition: background-color 0.15s ease;

  @media (max-width: 480px) {
    padding: 0 12px;
  }

  /* Cursor-following purple glow, revealed on hover (defaults to pill center). */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: radial-gradient(
      120px circle at var(--glow-x, 50%) var(--glow-y, 50%),
      rgba(141, 89, 177, 0.32),
      rgba(169, 192, 240, 0.16) 45%,
      rgba(141, 89, 177, 0) 70%
    );
    opacity: 0;
    transition: opacity 0.2s ease;
    pointer-events: none;
  }

  &:hover {
    background: rgba(100, 104, 100, 0.14);
  }

  &:hover::before {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::before {
      transition: none;
    }
  }
`;

function useGlowMouseMove() {
  return (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty('--glow-x', `${x}%`);
    event.currentTarget.style.setProperty('--glow-y', `${y}%`);
  };
}

function GlowChip({ children }) {
  const handleMouseMove = useGlowMouseMove();

  return (
    <QuickPromptChip type="button" onMouseMove={handleMouseMove}>
      {children}
    </QuickPromptChip>
  );
}

const CopilotPromptIconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: ${flora.accent};

  svg {
    width: 16px;
    height: 16px;
  }
`;

function GlowCopilotPromptButton({ children, icon: Icon, ...props }) {
  const handleMouseMove = useGlowMouseMove();

  return (
    <QuickPromptChip type="button" onMouseMove={handleMouseMove} {...props}>
      {Icon && (
        <CopilotPromptIconWrap>
          <Icon aria-hidden="true" />
        </CopilotPromptIconWrap>
      )}
      {children}
    </QuickPromptChip>
  );
}

/* Purple copilot CTA (Figma 881:3267) — solid accent fill with the same
   cursor-following glow hover as the admin-copilot quick prompts. */
const PurpleGlowButton = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 16px;
  border: none;
  border-radius: 99px;
  background: rgba(141, 89, 177, 0.96);
  color: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  transition: background-color 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: radial-gradient(
      120px circle at var(--glow-x, 50%) var(--glow-y, 50%),
      rgba(255, 255, 255, 0.32),
      rgba(169, 192, 240, 0.22) 45%,
      rgba(141, 89, 177, 0) 70%
    );
    opacity: 0;
    transition: opacity 0.2s ease;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::before {
      transition: none;
    }
  }
`;

function GlowPurpleButton({ children, icon: Icon, ...props }) {
  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty('--glow-x', `${x}%`);
    event.currentTarget.style.setProperty('--glow-y', `${y}%`);
  };

  return (
    <PurpleGlowButton type="button" onMouseMove={handleMouseMove} {...props}>
      {Icon && <Icon aria-hidden="true" />}
      {children}
    </PurpleGlowButton>
  );
}

/* --------------------------- Essentials section --------------------------- */

const SectionHeaderRow = styled.header`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
`;

const SectionHeaderLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1 1 auto;
`;

const ProgressWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex: 0 0 220px;
  width: 220px;
  max-width: 100%;

  @media (max-width: 768px) {
    flex-basis: auto;
    width: 100%;
    align-items: stretch;
  }
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: 12px;
  background: rgba(100, 104, 100, 0.16);
  border-radius: 6px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${flora.successFg};
  border-radius: 6px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const ProgressLabel = styled(SM)`
  && {
    margin: 0;
    color: ${flora.descFg};
    font-size: 12px;
    line-height: 16px;
    letter-spacing: -0.0004px;
    white-space: nowrap;
  }
`;

/* ------------------------------- Grouped card ----------------------------- */

/* Figma 1027:86457 — unified grouped card: accordion list + visual pane, no gap. */
const GroupedCardShell = styled.div`
  display: flex;
  align-items: stretch;
  gap: 0;
  width: 100%;
  background: ${palette.white};
  border: 1px solid ${flora.cardBorder};
  border-radius: 16px;
  overflow: hidden;
  box-sizing: border-box;

  @media (max-width: 1024px) {
    flex-direction: column;
  }
`;

const CardListShell = styled.div`
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  min-height: min-content;
  display: flex;
  flex-direction: column;
  background: ${palette.white};
  overflow: hidden;

  @media (max-width: 1024px) {
    flex: none;
    width: 100%;
  }
`;

const TaskList = styled.ul`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
`;

/* Wipe-only overlay — card carries the open tint; this animates blue out on mark-done. */
const OpenRowGradient = styled.div`
  position: absolute;
  left: 0;
  width: ${OPEN_GRADIENT_WIDTH};
  top: ${({ $top }) => $top}px;
  height: ${({ $height }) => $height}px;
  background: ${({ $done, $wiping }) => ($done && !$wiping ? openDoneRowBg : openRowBg)};
  pointer-events: none;
  z-index: 0;
  transition:
    top ${ACCORDION_MS}ms ${SECTION_EASING},
    height ${ACCORDION_MS}ms ${SECTION_EASING};

  ${({ $wiping }) =>
    $wiping &&
    css`
      animation: ${openBlueWipeOut} ${DONE_WIPE_MS}ms ${DONE_WIPE_EASING} forwards;
    `}

  @media (max-width: 1024px) {
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none !important;
  }
`;

/* Accordion item — V6 Figma 1059:128459 / 1059:128485 / 1060:129948:
   closed-not done | closed-done | open (+ mark-as-done anchor) */
const AccordionItem = styled.li`
  display: flex;
  flex-direction: column;
  gap: ${({ $open }) => ($open ? '32px' : '0')};
  position: relative;
  overflow: visible;
  padding: ${({ $open }) => ($open ? '24px 20px 32px' : '20px')};
  min-height: ${({ $open }) => ($open ? 'auto' : 'auto')};
  box-sizing: border-box;
  justify-content: ${({ $open }) => ($open ? 'flex-start' : 'center')};
  border-bottom: 1px solid
    ${({ $open }) => ($open ? flora.inputBorder : flora.cardBorder)};
  isolation: isolate;
  background: ${({ $open, $done }) =>
    $open ? ($done ? flora.green100 : flora.blue100) : 'transparent'};

  /* Closed rows stay opaque white so the glow cannot show through. */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: ${({ $open }) => ($open ? 'transparent' : palette.white)};
    z-index: 0;
    pointer-events: none;
  }

  & > *:not([data-row-glow]) {
    position: relative;
    z-index: 2;
  }

  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 480px) {
    gap: ${({ $open }) => ($open ? '16px' : '0')};
    padding: 8px;
    padding-bottom: ${({ $open }) => ($open ? '20px' : '8px')};
    min-height: auto;
  }
`;

/* Card-level AI glow — left edge of accordion list, vertically centered on the open row.
   Blue when open+not done; green when open+done; hidden when no row is open. */
const AiGlowOverlay = styled.div`
  position: absolute;
  left: 0;
  top: ${({ $top, $height }) => $top + $height / 2}px;
  transform: translate(-50%, -50%);
  width: ${GLOW_SIZE}px;
  height: ${GLOW_SIZE}px;
  pointer-events: none;
  z-index: 0;
  opacity: 1;

  img {
    display: block;
    width: 100%;
    height: 100%;
    max-width: none;
  }
`;

const AccordionRowGlow = styled.div`
  position: absolute;
  left: 0;
  top: 50%;
  transform: translate(-50%, -50%);
  width: ${GLOW_SIZE}px;
  height: ${GLOW_SIZE}px;
  pointer-events: none;
  z-index: 1;

  img {
    display: block;
    width: 100%;
    height: 100%;
    max-width: none;
  }
`;

const MarkAsDoneLink = styled.button`
  display: inline-flex;
  align-items: center;
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  color: ${flora.linkFg};
  font-family: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.154px;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    color: #305aa8;
  }
`;

const MarkAsDoneFooter = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  padding-left: 10px;
  box-sizing: border-box;
  animation: ${actionsReveal} ${ACCORDION_MS}ms ${SECTION_EASING} both;

  @media (max-width: 480px) {
    padding-left: 12px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const AccordionExpand = styled.div`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? '1fr' : '0fr')};
  transition: grid-template-rows ${ACCORDION_MS}ms ${SECTION_EASING};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const AccordionExpandInner = styled.div`
  overflow: hidden;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 32px;

  @media (max-width: 480px) {
    gap: 16px;
  }
`;

const AccordionActionsAnimated = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
  margin: 0;
  padding: 0 0 0 10px;
  box-sizing: border-box;
  animation: ${actionsReveal} ${ACCORDION_MS}ms ${SECTION_EASING} both;

  @media (max-width: 480px) {
    justify-content: center;
    gap: 4px;
    padding-left: 0;

    & > button {
      padding-left: 12px;
      padding-right: 12px;
    }

    & > button[data-variant='basic'] {
      padding-left: 8px;
      padding-right: 8px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const ChevronWrap = styled.span`
  display: inline-flex;
  transition: transform ${ACCORDION_MS}ms ${SECTION_EASING};
  transform: rotate(${({ $open }) => ($open ? '180deg' : '0deg')});

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const AccordionHeaderRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: ${({ $open }) => ($open ? 'flex-start' : 'center')};
  gap: 12px;
  width: 100%;

  ${({ $interactive }) =>
    $interactive &&
    css`
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    `}
`;

const AccordionHeaderText = styled.div`
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 0;
  min-width: 0;
  max-width: 690px;
  padding-top: ${({ $open }) => ($open ? '8px' : '0')};
  pointer-events: none;
  justify-content: center;
`;

const StatusControl = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  padding: 0;
  border: none;
  border-radius: 99px;
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.15s ease;

  svg {
    width: 20px;
    height: 20px;
    color: ${({ $done }) => ($done ? flora.successFg : palette.grey[600])};
  }

  ${({ $done }) =>
    $done &&
    css`
      animation: ${checkPopIn} 0.32s ${SECTION_EASING} both;
    `}

  &:hover {
    background: rgba(47, 49, 48, 0.08);
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
  }
`;

const ChevronControl = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  margin-left: auto;
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: 99px;
  background: transparent;
  color: ${palette.grey[600]};
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background: rgba(10, 13, 14, 0.06);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const PillButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 0 20px;
  border: none;
  border-radius: 99px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const PrimaryButton = styled(PillButton)`
  height: 40px;
  padding: 10px 16px;
  background: ${flora.emphasis};
  color: ${palette.white};
`;

// Plain/basic secondary action with optional trailing icon.
const BasicButton = styled(PillButton)`
  background: transparent;
  color: ${flora.emphasis};
`;

/* Outlined two-line share button (Figma 887:4199). */
const ShareEmailButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  border: none;
  border-radius: 99px;
  background: ${palette.white};
  cursor: pointer;
  font-family: inherit;
  transition: background-color 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    color: ${flora.emphasis};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const ShareEmailText = styled.span`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
`;

const ShareEmailLabel = styled.span`
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${flora.emphasis};
  white-space: nowrap;
`;

const ShareEmailSublabel = styled.span`
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: ${flora.eyebrowFg};
  white-space: nowrap;

  @media (max-width: 480px) {
    display: none;
  }
`;

const ShareEmailAddress = styled.span`
  display: none;

  @media (max-width: 480px) {
    display: block;
    flex: 1 0 100%;
    margin: 0;
    font-size: 12px;
    line-height: 16px;
    font-weight: 400;
    letter-spacing: -0.0004px;
    text-align: center;
    color: ${flora.eyebrowFg};
  }
`;

const ColumnEmail = styled.span`
  display: block;
  max-width: 148px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 400;
  letter-spacing: -0.0004px;
  text-align: center;
  color: ${flora.eyebrowFg};

  & > span {
    white-space: nowrap;
  }
`;

function renderWrappableEmail(email) {
  const match = email.match(/^(.*\.)([^.]+\.[^.]+)$/);
  if (!match) return email;
  return (
    <>
      <span>{match[1]}</span>
      <wbr />
      <span>{match[2]}</span>
    </>
  );
}

/* Toast (Figma 970:9051): upper-right notification after copying support email. */
const shareEmailToastIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(16px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const shareEmailToastOut = keyframes`
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(16px);
  }
`;

const ShareEmailToast = styled.div`
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 10000;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: min(360px, calc(100vw - 48px));
  padding: 16px 40px 16px 12px;
  border: 1px solid #dcdcda;
  border-radius: 16px;
  background: ${palette.white};
  box-shadow: 0 16px 12px rgba(12, 12, 13, 0.16);
  animation: ${({ $closing }) =>
    $closing
      ? css`
          ${shareEmailToastOut} 0.22s ease-in both
        `
      : css`
          ${shareEmailToastIn} 0.3s cubic-bezier(0.16, 1, 0.3, 1) both
        `};

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const ShareEmailToastIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${flora.successFg};

  svg {
    width: 20px;
    height: 20px;
  }
`;

const ShareEmailToastCopy = styled.div`
  flex: 1 1 0;
  min-width: 0;
`;

const ShareEmailToastTitle = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${flora.successFg};
`;

const ShareEmailToastBody = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  letter-spacing: -0.154px;
  color: ${flora.emphasis};
`;

const ShareEmailToastDismiss = styled.button`
  position: absolute;
  top: 7px;
  right: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: ${palette.grey[600]};
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: rgba(100, 104, 100, 0.1);
  }

  svg {
    width: 14px;
    height: 14px;
  }
`;

const SHARE_EMAIL_TOAST_HOLD_MS = 3200;
const SHARE_EMAIL_TOAST_EXIT_MS = 220;

function ShareEmailToastNotice({ onDismiss }) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setClosing(true), SHARE_EMAIL_TOAST_HOLD_MS);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!closing) return undefined;
    const t = window.setTimeout(onDismiss, SHARE_EMAIL_TOAST_EXIT_MS);
    return () => window.clearTimeout(t);
  }, [closing, onDismiss]);

  return (
    <ShareEmailToast $closing={closing} role="status" aria-live="polite">
      <ShareEmailToastIcon aria-hidden="true">
        <CheckCircleStrokeIcon />
      </ShareEmailToastIcon>
      <ShareEmailToastCopy>
        <ShareEmailToastTitle>Copied email to clipboard</ShareEmailToastTitle>
        <ShareEmailToastBody>
          Send an email to see how your support is shaping up
        </ShareEmailToastBody>
      </ShareEmailToastCopy>
      <ShareEmailToastDismiss
        type="button"
        aria-label="Dismiss"
        onClick={() => setClosing(true)}
      >
        <XIcon />
      </ShareEmailToastDismiss>
    </ShareEmailToast>
  );
}

const actionButtonByVariant = {
  primary: PrimaryButton,
  basic: BasicButton,
};

function renderAccordionAction(action) {
  const actionProps = {
    'data-accordion-action': true,
    'data-variant': action.variant,
  };

  if (action.variant === 'purple-glow') {
    return (
      <GlowPurpleButton key={action.label} icon={action.icon} {...actionProps}>
        {action.label}
      </GlowPurpleButton>
    );
  }

  if (action.variant === 'copilot-prompt') {
    return (
      <GlowCopilotPromptButton key={action.label} icon={action.icon} {...actionProps}>
        {action.label}
      </GlowCopilotPromptButton>
    );
  }

  if (action.variant === 'share-email') {
    return (
      <ShareEmailButton key={action.label} type="button" onClick={action.onClick} {...actionProps}>
        <CopyStrokeIcon aria-hidden="true" />
        <ShareEmailText>
          <ShareEmailLabel>{action.label}</ShareEmailLabel>
          <ShareEmailSublabel>{action.sublabel}</ShareEmailSublabel>
        </ShareEmailText>
      </ShareEmailButton>
    );
  }

  const Btn = actionButtonByVariant[action.variant];
  if (!Btn) return null;

  const StartIcon = action.icon;
  const EndIcon = action.iconEnd;

  return (
    <Btn key={action.label} type="button" onClick={action.onClick} {...actionProps}>
      {StartIcon && <StartIcon aria-hidden="true" />}
      {action.label}
      {EndIcon && <EndIcon aria-hidden="true" />}
    </Btn>
  );
}

function renderHeadedColumnActions(actions) {
  return (
    <CopilotActionsGrid>
      {actions.map((action) => (
        <CopilotActionColumn key={action.heading}>
          <CopilotColumnLabel>{action.heading}</CopilotColumnLabel>
          {renderAccordionAction({ ...action, sublabel: undefined })}
          {action.sublabel && <ColumnEmail>{renderWrappableEmail(action.sublabel)}</ColumnEmail>}
        </CopilotActionColumn>
      ))}
    </CopilotActionsGrid>
  );
}

function renderCopilotColumnActions(actions) {
  const adminAction = actions.find((action) => action.column === 'admin');
  const teamAction = actions.find((action) => action.column === 'team');

  return (
    <CopilotActionsGrid>
      {adminAction && (
        <CopilotActionColumn>
          <CopilotColumnLabel>For admins like you</CopilotColumnLabel>
          {renderAccordionAction(adminAction)}
        </CopilotActionColumn>
      )}
      {teamAction && (
        <CopilotActionColumn>
          <CopilotColumnLabel>For your team</CopilotColumnLabel>
          {renderAccordionAction(teamAction)}
        </CopilotActionColumn>
      )}
    </CopilotActionsGrid>
  );
}

const TrialAccordionItem = forwardRef(function TrialAccordionItem(
  {
    taskId,
    open,
    done,
    wiping,
    hidden = false,
    title,
    description,
    actions = [],
    actionsLayout,
    onToggle,
    onToggleDone,
  },
  ref,
) {
  const handleHeaderKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onToggle();
    }
  };

  const handleControlKeyDown = (event, handler) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handler(event);
    }
  };

  const headerText = (
    <AccordionHeaderText data-accordion-chrome $open={open}>
      {open ? (
        <LG
          tag="h3"
          isBold
          style={{
            margin: 0,
            color: '#293239',
            fontSize: '18px',
            lineHeight: '24px',
            letterSpacing: '-0.45px',
          }}
        >
          {title}
        </LG>
      ) : (
        <MD
          tag="h3"
          style={{
            margin: 0,
            color: flora.eyebrowFg,
            fontWeight: 400,
            fontSize: '14px',
            lineHeight: '20px',
            letterSpacing: '-0.154px',
          }}
        >
          {title}
        </MD>
      )}
      {open && (
        <SM
          style={{
            margin: 0,
            color: flora.descFg,
            fontSize: '14px',
            lineHeight: '20px',
            letterSpacing: '-0.154px',
          }}
        >
          {description}
        </SM>
      )}
    </AccordionHeaderText>
  );

  const statusControl = (
    <StatusControl
      type="button"
      data-accordion-control
      $done={done}
      onClick={(e) => {
        e.stopPropagation();
        if (done) {
          if (open) {
            onToggleDone(e);
          } else {
            onToggle();
          }
        } else {
          onToggleDone(e);
        }
      }}
      aria-label={
        done ? (open ? 'Mark as not done' : 'Expand') : 'Mark as done'
      }
    >
      {done ? (
        <CheckCircleFillIcon aria-hidden="true" />
      ) : (
        <CircleFullStrokeIcon aria-hidden="true" />
      )}
    </StatusControl>
  );

  const chevronControl = (
    <ChevronControl
      type="button"
      data-accordion-control
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-expanded={open}
      aria-label={open ? 'Collapse' : 'Expand'}
    >
      <ChevronWrap $open={open} aria-hidden="true">
        <ChevronDownIcon />
      </ChevronWrap>
    </ChevronControl>
  );

  return (
    <AccordionItem
      ref={ref}
      data-v7-accordion-item
      data-task-id={taskId}
      $open={open}
      $done={done}
      $wiping={wiping}
      $hidden={hidden}
    >
      {open && (
        <AccordionRowGlow data-row-glow aria-hidden="true">
          <img src={done ? aiGlowDoneSvg : aiGlowOpenSvg} alt="" />
        </AccordionRowGlow>
      )}
      <AccordionHeaderRow
        data-accordion-chrome
        $open={open}
        $interactive={!open}
        role={open ? undefined : 'button'}
        tabIndex={open ? undefined : 0}
        onClick={open ? undefined : onToggle}
        onKeyDown={open ? undefined : handleHeaderKeyDown}
        aria-expanded={open ? undefined : false}
      >
        {statusControl}
        {headerText}
        {chevronControl}
      </AccordionHeaderRow>

      <AccordionExpand $open={open}>
        <AccordionExpandInner>
          {open && actions.length > 0 && (
            <AccordionActionsAnimated>
              {actionsLayout === 'copilot-columns'
                ? renderCopilotColumnActions(actions)
                : actionsLayout === 'headed-columns'
                  ? renderHeadedColumnActions(actions)
                  : actions.map((action) => renderAccordionAction(action))}
              {actionsLayout !== 'headed-columns' &&
                actions
                  .filter((action) => action.variant === 'share-email' && action.sublabel)
                  .map((action) => (
                    <ShareEmailAddress key={action.sublabel}>{action.sublabel}</ShareEmailAddress>
                  ))}
            </AccordionActionsAnimated>
          )}
          {open && (
            <MarkAsDoneFooter>
              <MarkAsDoneLink type="button" onClick={onToggleDone}>
                {done ? 'Mark as not done' : 'Mark as done'}
              </MarkAsDoneLink>
            </MarkAsDoneFooter>
          )}
        </AccordionExpandInner>
      </AccordionExpand>
    </AccordionItem>
  );
});

const CopilotActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, max-content);
  gap: 32px;
  align-items: start;
  width: 100%;

  @media (max-width: 480px) {
    justify-content: space-evenly;
    gap: 8px;
  }
`;

const CopilotActionColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
  min-width: 0;

  @media (max-width: 480px) {
    align-items: center;

    button {
      padding-left: 10px;
      padding-right: 10px;
    }
  }
`;

const CopilotColumnLabel = styled.span`
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${flora.emphasis};
`;

const IllustrationPaneShell = styled.aside`
  position: relative;
  flex: 0 0 ${VISUAL_PANE_WIDTH}px;
  width: ${VISUAL_PANE_WIDTH}px;
  min-width: ${VISUAL_PANE_WIDTH}px;
  align-self: stretch;
  padding: 0;
  box-sizing: border-box;
  border-left: 1px solid ${flora.visualBorder};
  overflow: hidden;

  @media (max-width: 1024px) {
    ${({ $fixedSide }) =>
      $fixedSide
        ? ''
        : `
    flex: none;
    width: 100%;
    min-width: 0;
    border-left: none;
    border-top: 1px solid ${flora.visualBorder};
    min-height: 280px;
    `}
  }

  @media (max-width: 640px) {
    display: ${({ $fixedSide }) => ($fixedSide ? 'block' : 'none')};
  }
`;

const PaneColorBase = styled.div`
  position: absolute;
  inset: 0;
  background: ${({ $color }) => $color};
  transition: ${({ $animate }) =>
    $animate ? `background-color ${PANE_COLOR_MS}ms ${SECTION_EASING}` : 'none'};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const VisualStage = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 200px;
`;

const VisualAsset = styled.img`
  position: ${({ $layered }) => ($layered ? 'absolute' : 'relative')};
  display: block;
  max-height: 100%;
  max-width: ${({ $idleVisual, $copilotVisual, $knowledgeVisual }) => {
    if ($idleVisual) return 'min(100%, 300px)';
    if ($copilotVisual) return '228px';
    if ($knowledgeVisual) return '200px';
    return '250px';
  }};
  width: auto;
  height: auto;
  object-fit: contain;
  pointer-events: none;
  animation: ${({ $animation, $duration }) =>
    $animation
      ? css`${$animation} ${$duration ?? ACCORDION_MS}ms ${$duration ? 'cubic-bezier(0.33, 0, 0.2, 1)' : SECTION_EASING} both`
      : 'none'};

  @media (max-width: 1024px) {
    max-width: min(420px, 100%);
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

function getPaneBackground(active, done) {
  return active && done ? flora.green100 : flora.blue200;
}

const copilotPrompts = [
  'What can copilot do?',
  'Help me get started',
];

const taskVisuals = {
  'ai-agent': ANIMATION_SRC,
  knowledge: BUBBLES_KNOWLEDGE_SRC,
  'sample-ticket': TICKETS_ANIMATION_SRC,
  ticket: TICKETS_ANIMATION_SRC,
  copilot: TICKETS_ANIMATION_SRC,
  default: launchpadIllustration,
};

const taskVisualAlts = {
  'ai-agent': ANIMATION_ALT,
  knowledge: BUBBLES_KNOWLEDGE_ALT,
  'sample-ticket': TICKETS_ANIMATION_ALT,
  ticket: TICKETS_ANIMATION_ALT,
  copilot: TICKETS_ANIMATION_ALT,
};

const SUPPORT_EMAIL = 'support@joescoffee.zendesk.com';

/** V13 engagement a1 copy (Figma Scratch-pad-2026 / FIGMA_ENGAGEMENT_TASKS). */
function getTaskDescription(task, done = false) {
  if (done && task.descriptionDone) return task.descriptionDone;
  return task.description;
}

const tasks = [
  {
    id: 'sample-ticket',
    title: 'Try a sample ticket',
    description:
      'Reply to a sample customer question and see how a ticket keeps the whole conversation in one place.',
    descriptionDone:
      'The whole conversation is in one ticket, so you can reply without searching.',
    actions: [{ label: 'Reply to sample ticket', variant: 'primary' }],
  },
  {
    id: 'ai-agent',
    title: 'Ask your AI agent questions',
    description: 'Ask a customer question and see your AI agent answer it right away.',
    descriptionDone:
      'Your AI agent answers common questions right away, any time of day.',
    actions: [
      {
        label: 'Test your AI agent',
        icon: BotSparkleFillIcon,
        variant: 'primary',
      },
      {
        channel: 'web',
        label: 'Try on web',
        icon: CopyStrokeIcon,
        variant: 'basic',
        copyValue: 'http://trial.zendesk.com/ai-agent',
        copyKind: 'url',
      },
      {
        channel: 'email',
        label: 'Try on email',
        icon: CopyStrokeIcon,
        variant: 'basic',
        copyValue: 'support@acmebusiness.zendesk.com',
        copyKind: 'email',
      },
    ],
    actionsDone: [
      {
        label: 'Ask your AI agent questions',
        icon: BotSparkleFillIcon,
        variant: 'primary',
      },
      {
        channel: 'web',
        label: 'Try on web',
        icon: CopyStrokeIcon,
        variant: 'basic',
        copyValue: 'http://trial.zendesk.com/ai-agent',
        copyKind: 'url',
      },
      {
        channel: 'email',
        label: 'Try on email',
        icon: CopyStrokeIcon,
        variant: 'basic',
        copyValue: 'support@acmebusiness.zendesk.com',
        copyKind: 'email',
      },
    ],
  },
  {
    id: 'knowledge',
    title: 'Add to your knowledge base',
    description:
      'Add an article so your customers, AI agent, and team find answers faster.',
    descriptionDone:
      'Your articles are helping your customers, AI agent, and team find answers faster.',
    actions: [
      { label: 'Edit knowledge', variant: 'primary' },
      {
        label: 'Preview knowledge center',
        iconEnd: NewWindowIcon,
        variant: 'basic',
      },
    ],
    actionsDone: [
      { label: 'Edit knowledge', variant: 'basic' },
      {
        label: 'Preview help center',
        iconEnd: NewWindowIcon,
        variant: 'primary',
      },
    ],
  },
  {
    id: 'ticket',
    title: 'Try a real ticket',
    description:
      'Bring in a customer email and see how it becomes a ticket in one unified workspace.',
    descriptionDone:
      'Real customer emails are now organized in one unified workspace, ready to answer.',
    actions: [
      { label: 'Connect your email', icon: EmailFillIcon, variant: 'primary' },
      {
        label: 'Forward an email',
        sublabel: SUPPORT_EMAIL,
        variant: 'share-email',
      },
    ],
  },
  {
    id: 'team',
    title: 'Bring in your team',
    description: 'Invite your team members to jump in and try it for themselves.',
    descriptionDone: 'Your team members are in and trying it out.',
    actions: [
      { label: 'Invite team members', icon: UserGroupFillIcon, variant: 'primary' },
    ],
  },
];

/** Inserts `{ after, task }` entries into the default list; unknown `after` ids append. */
function withExtraTasks(extraTasks) {
  if (!extraTasks?.length) return tasks;
  const list = [...tasks];
  extraTasks.forEach(({ after, task }) => {
    const idx = list.findIndex((t) => t.id === after);
    list.splice(idx === -1 ? list.length : idx + 1, 0, task);
  });
  return list;
}

function getTaskVisualIndex(taskId) {
  if (!taskId) return -1;
  return tasks.findIndex((task) => task.id === taskId);
}

function isKnowledgeVisualTask(taskId) {
  return taskId === 'knowledge';
}

function isCopilotVisualTask(taskId) {
  return taskId === 'copilot' || taskId === 'ticket' || taskId === 'sample-ticket';}

const IDLE_VISUAL_KEY = 'idle';

function getVisualKey(active, taskId) {
  return active && taskId ? taskId : IDLE_VISUAL_KEY;
}

function getVisualSrc(visualKey) {
  if (visualKey === IDLE_VISUAL_KEY) return v6IdleVisual;
  return taskVisuals[visualKey] || taskVisuals.default;
}

function measureAccordionOverlays(card, selectedId) {
  if (!card) {
    return { openRowGradient: null, aiGlowOpen: null };
  }

  const cardRect = card.getBoundingClientRect();
  let openRowGradient = null;
  let aiGlowOpen = null;

  if (selectedId) {
    const item = card.querySelector(
      `[data-v7-accordion-item][data-task-id="${selectedId}"]`,
    );
    if (item) {
      const itemRect = item.getBoundingClientRect();
      const top = itemRect.top - cardRect.top;
      const height = itemRect.height;
      openRowGradient = { top, height };
      aiGlowOpen = { top, height };
    }
  }

  return { openRowGradient, aiGlowOpen };
}

function AccordionAiGlowOverlays({ aiGlowOpen, openRowDone }) {
  if (!aiGlowOpen) return null;

  return (
    <AiGlowOverlay
      $top={aiGlowOpen.top}
      $height={aiGlowOpen.height}
      aria-hidden="true"
    >
      <img src={openRowDone ? aiGlowDoneSvg : aiGlowOpenSvg} alt="" />
    </AiGlowOverlay>
  );
}

export function V7IllustrationPane({
  taskId,
  active,
  done,
  forceDirection,
  fixedSide = false,
  revealMs,
}) {
  const visualKey = getVisualKey(active, taskId);
  const settledVisualRef = useRef(visualKey);
  const isFirstRender = useRef(true);
  const durationMs = revealMs ?? ACCORDION_MS;
  const fadeReveal = typeof revealMs === 'number';
  const [colorTransitionReady, setColorTransitionReady] = useState(false);
  const [visualLayers, setVisualLayers] = useState({
    outgoingVisualKey: null,
    incomingVisualKey: visualKey,
    direction: 1,
    animateEnter: fadeReveal,
  });

  useEffect(() => {
    setColorTransitionReady(true);
  }, []);

  useLayoutEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      settledVisualRef.current = visualKey;
      return;
    }

    const prevVisualKey = settledVisualRef.current;
    if (prevVisualKey === visualKey) return;

    const prevIdx = getTaskVisualIndex(prevVisualKey === IDLE_VISUAL_KEY ? null : prevVisualKey);
    const nextIdx = getTaskVisualIndex(visualKey === IDLE_VISUAL_KEY ? null : visualKey);

    let direction = 1;
    if (forceDirection === 1 || forceDirection === -1) {
      direction = forceDirection;
    } else if (prevIdx < 0 && nextIdx >= 0) direction = 1;
    else if (nextIdx < 0 && prevIdx >= 0) direction = -1;
    else if (nextIdx > prevIdx) direction = 1;
    else if (nextIdx < prevIdx) direction = -1;

    setVisualLayers({
      outgoingVisualKey: prevVisualKey || null,
      incomingVisualKey: visualKey,
      direction,
      animateEnter: prevVisualKey === IDLE_VISUAL_KEY,
    });

    const timer = window.setTimeout(() => {
      setVisualLayers({
        outgoingVisualKey: null,
        incomingVisualKey: visualKey,
        direction: 1,
        animateEnter: false,
      });
      settledVisualRef.current = visualKey;
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, [visualKey, forceDirection, durationMs]);

  const paneColor = getPaneBackground(active, done);
  const displayVisualKey = visualLayers.incomingVisualKey ?? visualKey;
  const isIdleVisual = displayVisualKey === IDLE_VISUAL_KEY;
  const knowledgeVisual = isKnowledgeVisualTask(displayVisualKey);
  const copilotVisual = isCopilotVisualTask(displayVisualKey);
  const enterAnimation = fadeReveal
    ? visualFadeIn
    : visualLayers.direction > 0
      ? visualEnterFromRight
      : visualEnterFromLeft;
  const exitAnimation = fadeReveal
    ? visualFadeOut
    : visualLayers.direction > 0
      ? visualExitToLeft
      : visualExitToRight;

  return (
    <IllustrationPaneShell $fixedSide={fixedSide} aria-label="Task preview">
      <PaneColorBase $color={paneColor} $animate={colorTransitionReady} />
      <VisualStage>
        {visualLayers.outgoingVisualKey && (
          <VisualAsset
            $layered
            $idleVisual={visualLayers.outgoingVisualKey === IDLE_VISUAL_KEY}
            $copilotVisual={isCopilotVisualTask(visualLayers.outgoingVisualKey)}
            $knowledgeVisual={isKnowledgeVisualTask(visualLayers.outgoingVisualKey)}
            $animation={exitAnimation}
            $duration={fadeReveal ? durationMs : undefined}
            src={getVisualSrc(visualLayers.outgoingVisualKey)}
            alt=""
          />
        )}
        {displayVisualKey && (
          <VisualAsset
            $layered={!!visualLayers.outgoingVisualKey}
            $idleVisual={isIdleVisual}
            $copilotVisual={copilotVisual}
            $knowledgeVisual={knowledgeVisual}
            $animation={
              visualLayers.outgoingVisualKey || visualLayers.animateEnter ? enterAnimation : undefined
            }
            $duration={fadeReveal ? durationMs : undefined}
            src={getVisualSrc(displayVisualKey)}
            alt={isIdleVisual ? '' : (taskVisualAlts[displayVisualKey] ?? '')}
          />
        )}
      </VisualStage>
    </IllustrationPaneShell>
  );
}

// Closed-done preview of task 1 — used by the welcome modal morph and FLIP flight.
export const V7_WELCOME_DONE_WIDTH = 732;

export function V7FirstTaskDoneCard() {
  const task = tasks[0];

  return (
    <TaskList>
      <TrialAccordionItem
        taskId={task.id}
        open={false}
        done
        wiping={false}
        title={task.title}
        description={getTaskDescription(task, true)}
        actions={[]}
        onToggle={() => {}}
        onToggleDone={() => {}}
      />
    </TaskList>
  );
}

export function V7Launchpad({
  dropInKey = 0,
  topSectionReady = true,
  firstSlotRef,
  welcomeActive = false,
  initialModal = null,
  hideCopilot = false,
  afterHeader = null,
  essentialsSectionTitle = 'See what your trial can do for Swift Finance',
  /** V11 name for the same heading. */
  essentialsHeading,
  essentialsSubcopy = 'Follow the path from your first AI answer to your whole team resolving faster.',
  onAllDone = null,
  /** V11 brand profile: modal content, support address, and plan title follow the company. */
  profile = null,
  /** Task ids already finished before the user lands (V11 sets these up in onboarding). */
  initialDone = null,
  /** Task ids marked done from Admin Copilot; merges into the essentials checklist. */
  syncedDone = null,
  /** Label for the AI agent action once the agent exists, e.g. "View AI agent". */
  agentViewLabel = null,
  /** Opens the host's own agent chat instead of the built-in modal. */
  onViewAgent = null,
  /** Extra tasks for one flow only, e.g. `[{ after: 'knowledge', task }]`. */
  extraTasks = null,
}) {
  const tasks = useMemo(() => withExtraTasks(extraTasks), [extraTasks]);
  const TOTAL_TASKS = tasks.length;
  const brandContent = profile?.launchpad;
  const supportEmail = brandContent?.supportEmail || SUPPORT_EMAIL;
  const mountDropKeyRef = useRef(dropInKey);
  const showFirstTaskDone = dropInKey > mountDropKeyRef.current;
  const welcomePreview = welcomeActive && !showFirstTaskDone && !initialDone;

  const [selectedId, setSelectedId] = useState(() => {
    if (initialDone) return tasks.find((task) => !initialDone.includes(task.id))?.id ?? null;
    return welcomeActive ? null : tasks[0].id;
  });
  const [completedMap, setCompletedMap] = useState(() =>
    initialDone ? Object.fromEntries(initialDone.map((id) => [id, true])) : {},
  );
  const [wipingId, setWipingId] = useState(null);
  const [activeModal, setActiveModal] = useState(initialModal === 'ask-agent' ? 'ask-agent' : null);
  const [showShareEmailToast, setShowShareEmailToast] = useState(false);
  const completedMapRef = useRef(completedMap);
  const advanceTimerRef = useRef(0);
  const groupedCardRef = useRef(null);
  const [openRowGradient, setOpenRowGradient] = useState(null);
  const [aiGlowOpen, setAiGlowOpen] = useState(null);

  const isTaskDone = useCallback(
    (id) => {
      if (id === 'sample-ticket') return showFirstTaskDone || !!completedMap['sample-ticket'];
      return !!completedMap[id];
    },
    [showFirstTaskDone, completedMap],
  );

  const measureAccordionOverlayState = useCallback(() => {
    const card = groupedCardRef.current;
    const { openRowGradient: gradient, aiGlowOpen: openGlow } =
      measureAccordionOverlays(card, selectedId);
    setOpenRowGradient(gradient);
    setAiGlowOpen(openGlow);
  }, [selectedId]);

  useEffect(() => {
    completedMapRef.current = completedMap;
  }, [completedMap]);

  useEffect(() => {
    return () => window.clearTimeout(advanceTimerRef.current);
  }, []);

  useEffect(() => {
    if (!wipingId) return undefined;
    const timer = window.setTimeout(() => setWipingId(null), DONE_WIPE_MS);
    return () => window.clearTimeout(timer);
  }, [wipingId]);

  useEffect(() => {
    if (!showFirstTaskDone || !topSectionReady) return;
    setCompletedMap((prev) => ({ ...prev, 'sample-ticket': true }));
    setSelectedId('ai-agent');
  }, [showFirstTaskDone, topSectionReady]);

  useEffect(() => {
    if (!syncedDone?.length) return;

    const newlyDone = syncedDone.filter((id) => !completedMapRef.current[id]);
    if (!newlyDone.length) return;

    const lastId = newlyDone[newlyDone.length - 1];
    setWipingId(lastId);
    setCompletedMap((prev) => {
      const next = { ...prev };
      newlyDone.forEach((id) => {
        next[id] = true;
      });
      return next;
    });

    window.clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = window.setTimeout(() => {
      const done = { ...completedMapRef.current };
      newlyDone.forEach((id) => {
        done[id] = true;
      });
      const next = tasks.find((task) => !done[task.id]);
      if (next) setSelectedId(next.id);
    }, DONE_WIPE_MS);
  }, [syncedDone, tasks]);

  const openRowDone = selectedId ? isTaskDone(selectedId) : false;

  const toggle = (id) => {
    setSelectedId((current) => (current === id ? null : id));
  };

  const handleMarkDone = (id, event) => {
    event.stopPropagation();

    if (completedMap[id]) {
      window.clearTimeout(advanceTimerRef.current);
      setWipingId(null);
      setCompletedMap((prev) => ({ ...prev, [id]: false }));
      setSelectedId(id);
      return;
    }

    setWipingId(id);
    setCompletedMap((prev) => ({ ...prev, [id]: true }));

    window.clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = window.setTimeout(() => {
      const done = completedMapRef.current;
      const startIdx = tasks.findIndex((task) => task.id === id);
      const nextTasks = [...tasks.slice(startIdx + 1), ...tasks.slice(0, startIdx)];
      const next = nextTasks.find((task) => !done[task.id]);
      if (next) {
        setSelectedId(next.id);
      }
    }, MARK_DONE_ADVANCE_MS);
  };

  const completedCount = tasks.reduce((sum, task) => {
    if (task.id === 'ai-agent') {
      return sum + (showFirstTaskDone || completedMap['ai-agent'] ? 1 : 0);
    }
    return sum + (completedMap[task.id] ? 1 : 0);
  }, 0);

  const allDone = completedCount === TOTAL_TASKS;
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showComparePlans, setShowComparePlans] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const completionShownRef = useRef(false);

  useEffect(() => {
    if (allDone && !completionShownRef.current) {
      completionShownRef.current = true;
      if (onAllDone) {
        onAllDone();
      } else {
        setShowSuccessModal(true);
      }
    }
  }, [allDone, onAllDone]);

  const handleSeePlanOptions = useCallback(() => {
    setShowSuccessModal(false);
    setShowComparePlans(true);
  }, []);

  const handleKeepExploring = useCallback(() => {
    setShowSuccessModal(false);
    setShowSkeleton(true);
  }, []);

  const handleComparePlansClose = useCallback(() => {
    setShowComparePlans(false);
    setShowSuccessModal(true);
  }, []);

  const handleComparePlansNotNow = useCallback(() => {
    setShowComparePlans(false);
    setShowSkeleton(true);
  }, []);

  useLayoutEffect(() => {
    measureAccordionOverlayState();

    const card = groupedCardRef.current;
    if (!card) return undefined;

    const item = selectedId
      ? card.querySelector(`[data-v7-accordion-item][data-task-id="${selectedId}"]`)
      : null;

    const ro = new ResizeObserver(measureAccordionOverlayState);
    ro.observe(card);
    if (item) ro.observe(item);

    window.addEventListener('resize', measureAccordionOverlayState);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureAccordionOverlayState);
    };
  }, [
    selectedId,
    measureAccordionOverlayState,
    showFirstTaskDone,
    topSectionReady,
    wipingId,
    completedMap,
  ]);

  const handleShareSupportEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(supportEmail);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = supportEmail;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setShowShareEmailToast(true);
  }, [supportEmail]);

  const dismissShareEmailToast = useCallback(() => setShowShareEmailToast(false), []);

  const getTaskActions = (task, done = false) => {
    const actions =
      done && task.actionsDone?.length ? task.actionsDone : task.actions;

    return actions.map((action) => {
      if (task.id === 'sample-ticket' && action.label === 'Reply to sample ticket') {
        return { ...action, onClick: () => setActiveModal('example-ticket') };
      }
      if (
        task.id === 'ai-agent' &&
        (action.label === 'Test your AI agent' ||
          action.label === 'Ask your AI agent questions')
      ) {
        return { ...action, onClick: onViewAgent || (() => setActiveModal('ask-agent')) };
      }
      if (
        task.id === 'knowledge' &&
        (action.label === 'Edit knowledge' || action.label === 'Review knowledge')
      ) {
        return { ...action, onClick: () => setActiveModal('articles') };
      }
      if (task.id === 'knowledge' && action.label === 'Add knowledge') {
        return { ...action, onClick: () => setActiveModal('add') };
      }
      if (
        task.id === 'knowledge' &&
        (action.label === 'Preview knowledge center' ||
          action.label === 'Preview help center')
      ) {
        return {
          ...action,
          onClick: () =>
            window.open('https://northwindtrading.com/hc/en-us', '_blank', 'noopener,noreferrer'),
        };
      }
      if (task.id === 'ticket' && action.label === 'Connect your email') {
        return { ...action, onClick: () => setActiveModal('connect-email') };
      }
      if (task.id === 'ticket' && action.variant === 'share-email') {
        return { ...action, sublabel: supportEmail, onClick: handleShareSupportEmail };
      }
      if (
        task.id === 'team' &&
        (action.label === 'Invite team members' || action.label === 'Invite team')
      ) {
        return { ...action, onClick: () => setActiveModal('invite-team') };
      }
      return action;
    });
  };

  const firstTaskId = tasks[0]?.id;
  const renderTask = (task) => {
    const isFirst = task.id === firstTaskId;

    if (isFirst && welcomePreview) {
      return (
        <TrialAccordionItem
          key={task.id}
          taskId={task.id}
          open={selectedId === task.id}
          done={false}
          wiping={false}
          title={task.title}
          description={getTaskDescription(task, false)}
          actions={getTaskActions(task, false)}
          actionsLayout={task.layout}
          onToggle={() => toggle(task.id)}
          onToggleDone={(e) => handleMarkDone(task.id, e)}
        />
      );
    }

    if (isFirst && showFirstTaskDone) {
      return (
        <TrialAccordionItem
          key={task.id}
          taskId={task.id}
          ref={firstSlotRef}
          hidden={!topSectionReady}
          open={selectedId === task.id}
          done
          wiping={false}
          title={task.title}
          description={getTaskDescription(task, true)}
          actions={getTaskActions(task, true)}
          actionsLayout={task.layout}
          onToggle={() => toggle(task.id)}
          onToggleDone={(e) => handleMarkDone(task.id, e)}
        />
      );
    }

    const isOpen = !welcomePreview && selectedId === task.id;
    const isDone = isTaskDone(task.id);

    return (
      <TrialAccordionItem
        key={task.id}
        taskId={task.id}
        open={isOpen}
        done={isDone}
        wiping={wipingId === task.id}
        title={task.title}
        description={getTaskDescription(task, isDone)}
        actions={getTaskActions(task, isDone)}
        actionsLayout={task.layout}
        onToggle={() => toggle(task.id)}
        onToggleDone={(e) => handleMarkDone(task.id, e)}
      />
    );
  };

  const welcomeFirstOpen = welcomePreview && selectedId === firstTaskId;
  const illustrationTaskId = welcomeFirstOpen ? firstTaskId : selectedId;
  const illustrationActive = welcomeFirstOpen || (!welcomePreview && !!selectedId);
  const illustrationDone = welcomeFirstOpen
    ? false
    : illustrationTaskId
      ? isTaskDone(illustrationTaskId)
      : false;

  if (showSkeleton) {
    return <V7PostTrialLaunchpadScreen />;
  }

  return (
    <ContentArea aria-labelledby="launchpad-heading">
      <AccordionInteractionStyles />
      <V7LaunchpadPageHeader />
      {afterHeader}
      {!hideCopilot && <V7CopilotSection />}

      <section aria-labelledby="essentials-heading">
        <SectionHeaderRow>
          <SectionHeaderLeft>
            <LG id="essentials-heading" tag="h2" style={{ margin: 0, color: flora.defaultFg }}>
              {essentialsHeading ?? essentialsSectionTitle}
            </LG>
            <MD style={{ margin: 0, color: flora.descFg }}>
              {essentialsSubcopy}
            </MD>
          </SectionHeaderLeft>
          <ProgressWrap>
            <ProgressLabel>
              {completedCount} of {TOTAL_TASKS} completed
            </ProgressLabel>
            <ProgressTrack
              role="meter"
              aria-label="Trial essentials completed"
              aria-valuemin={0}
              aria-valuemax={TOTAL_TASKS}
              aria-valuenow={completedCount}
            >
              <ProgressFill style={{ width: `${(completedCount / TOTAL_TASKS) * 100}%` }} />
            </ProgressTrack>
          </ProgressWrap>
        </SectionHeaderRow>

        <GroupedCardShell>
          <CardListShell ref={groupedCardRef}>
            <AccordionAiGlowOverlays aiGlowOpen={aiGlowOpen} openRowDone={openRowDone} />
            {openRowGradient && wipingId === selectedId && (
              <OpenRowGradient
                $top={openRowGradient.top}
                $height={openRowGradient.height}
                $done={false}
                $wiping
                aria-hidden="true"
              />
            )}
            <TaskList data-v7-accordion>
              {tasks.map((task) => renderTask(task))}
            </TaskList>
          </CardListShell>

          <V7IllustrationPane
            taskId={illustrationTaskId}
            active={illustrationActive}
            done={illustrationDone}
          />
        </GroupedCardShell>
      </section>

      {activeModal === 'articles' && (
        <ReviewArticlesModal
          variant="articles"
          includeCrawlerFirst={false}
          articles={brandContent?.articles}
          onClose={() => setActiveModal(null)}
          onResolved={() => {
            setActiveModal(null);
            handleMarkDone('knowledge', { stopPropagation() {} });
          }}
        />
      )}

      {activeModal === 'add' && (
        <AddKnowledgeModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'ask-agent' && (
        <AskAgentModal
          profile={profile}
          onClose={() => {
            setActiveModal(null);
            handleMarkDone('ai-agent', { stopPropagation() {} });
          }}
        />
      )}

      {activeModal === 'example-ticket' && (
        <ExampleTicketModal ticket={brandContent?.ticket} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'connect-email' && (
        <ConnectExternalEmailModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'invite-team' && (
        <InviteTeamModal onClose={() => setActiveModal(null)} />
      )}

      {showSuccessModal && !showComparePlans && (
        <V4CompletionModal
          onSeePlans={handleSeePlanOptions}
          onKeepExploring={handleKeepExploring}
          onClose={() => setShowSuccessModal(false)}
        />
      )}

      {showComparePlans && (
        <RecommendationModal
          brand={profile?.brand}
          onNotNow={handleComparePlansNotNow}
          onClose={handleComparePlansClose}
        />
      )}

      {showShareEmailToast &&
        createPortal(
          <ShareEmailToastNotice onDismiss={dismissShareEmailToast} />,
          document.body,
        )}
    </ContentArea>
  );
}

const initialEssentialsDoneMap = () =>
  Object.fromEntries(tasks.map((task) => [task.id, true]));

export function V7TrialEssentialsAccordion() {
  const [selectedId, setSelectedId] = useState(null);
  const [completedMap, setCompletedMap] = useState(initialEssentialsDoneMap);
  const [wipingId, setWipingId] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [showShareEmailToast, setShowShareEmailToast] = useState(false);
  const groupedCardRef = useRef(null);
  const [openRowGradient, setOpenRowGradient] = useState(null);
  const [aiGlowOpen, setAiGlowOpen] = useState(null);

  const measureAccordionOverlayState = useCallback(() => {
    const card = groupedCardRef.current;
    const { openRowGradient: gradient, aiGlowOpen: openGlow } =
      measureAccordionOverlays(card, selectedId);
    setOpenRowGradient(gradient);
    setAiGlowOpen(openGlow);
  }, [selectedId]);

  const openRowDone = selectedId ? !!completedMap[selectedId] : false;

  useEffect(() => {
    if (!wipingId) return undefined;
    const timer = window.setTimeout(() => setWipingId(null), DONE_WIPE_MS);
    return () => window.clearTimeout(timer);
  }, [wipingId]);

  useLayoutEffect(() => {
    measureAccordionOverlayState();

    const card = groupedCardRef.current;
    if (!card) return undefined;

    const item = selectedId
      ? card.querySelector(`[data-v7-accordion-item][data-task-id="${selectedId}"]`)
      : null;

    const ro = new ResizeObserver(measureAccordionOverlayState);
    ro.observe(card);
    if (item) ro.observe(item);

    window.addEventListener('resize', measureAccordionOverlayState);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureAccordionOverlayState);
    };
  }, [selectedId, measureAccordionOverlayState, wipingId, completedMap]);

  const toggle = (id) => {
    setSelectedId((current) => (current === id ? null : id));
  };

  const handleMarkDone = (id, event) => {
    event.stopPropagation();

    if (completedMap[id]) {
      setWipingId(null);
      setCompletedMap((prev) => ({ ...prev, [id]: false }));
      setSelectedId(id);
      return;
    }

    setWipingId(id);
    setCompletedMap((prev) => ({ ...prev, [id]: true }));
  };

  const handleShareSupportEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = SUPPORT_EMAIL;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setShowShareEmailToast(true);
  }, []);

  const dismissShareEmailToast = useCallback(() => setShowShareEmailToast(false), []);

  const getTaskActions = (task, done = false) => {
    const actions =
      done && task.actionsDone?.length ? task.actionsDone : task.actions;

    return actions.map((action) => {
      if (task.id === 'sample-ticket' && action.label === 'Reply to sample ticket') {
        return { ...action, onClick: () => setActiveModal('example-ticket') };
      }
      if (
        task.id === 'ai-agent' &&
        (action.label === 'Test your AI agent' ||
          action.label === 'Ask your AI agent questions')
      ) {
        return { ...action, onClick: () => setActiveModal('ask-agent') };
      }
      if (
        task.id === 'knowledge' &&
        (action.label === 'Edit knowledge' || action.label === 'Review knowledge')
      ) {
        return { ...action, onClick: () => setActiveModal('articles') };
      }
      if (task.id === 'knowledge' && action.label === 'Add knowledge') {
        return { ...action, onClick: () => setActiveModal('add') };
      }
      if (
        task.id === 'knowledge' &&
        (action.label === 'Preview knowledge center' ||
          action.label === 'Preview help center')
      ) {
        return {
          ...action,
          onClick: () =>
            window.open('https://northwindtrading.com/hc/en-us', '_blank', 'noopener,noreferrer'),
        };
      }
      if (task.id === 'ticket' && action.label === 'Connect your email') {
        return { ...action, onClick: () => setActiveModal('connect-email') };
      }
      if (task.id === 'ticket' && action.variant === 'share-email') {
        return { ...action, onClick: handleShareSupportEmail };
      }
      if (
        task.id === 'team' &&
        (action.label === 'Invite team members' || action.label === 'Invite team')
      ) {
        return { ...action, onClick: () => setActiveModal('invite-team') };
      }
      return action;
    });
  };

  return (
    <>
      <AccordionInteractionStyles />
      <GroupedCardShell>
        <CardListShell ref={groupedCardRef}>
          <AccordionAiGlowOverlays aiGlowOpen={aiGlowOpen} openRowDone={openRowDone} />
          {openRowGradient && wipingId === selectedId && (
            <OpenRowGradient
              $top={openRowGradient.top}
              $height={openRowGradient.height}
              $done={false}
              $wiping
              aria-hidden="true"
            />
          )}
          <TaskList data-v7-accordion>
            {tasks.map((task) => {
              const isDone = !!completedMap[task.id];

              return (
              <TrialAccordionItem
                key={task.id}
                taskId={task.id}
                open={selectedId === task.id}
                done={isDone}
                wiping={wipingId === task.id}
                title={task.title}
                description={getTaskDescription(task, isDone)}
                actions={getTaskActions(task, isDone)}
                actionsLayout={task.layout}
                onToggle={() => toggle(task.id)}
                onToggleDone={(e) => handleMarkDone(task.id, e)}
              />
              );
            })}
          </TaskList>
        </CardListShell>

        <V7IllustrationPane
          taskId={selectedId}
          active={!!selectedId}
          done={selectedId ? !!completedMap[selectedId] : false}
        />
      </GroupedCardShell>

      {activeModal === 'articles' && (
        <ReviewArticlesModal
          variant="articles"
          includeCrawlerFirst={false}
          onClose={() => setActiveModal(null)}
          onResolved={() => {
            setActiveModal(null);
            handleMarkDone('knowledge', { stopPropagation() {} });
          }}
        />
      )}

      {activeModal === 'add' && <AddKnowledgeModal onClose={() => setActiveModal(null)} />}

      {activeModal === 'ask-agent' && (
        <AskAgentModal
          onClose={() => {
            setActiveModal(null);
            handleMarkDone('ai-agent', { stopPropagation() {} });
          }}
        />
      )}

      {activeModal === 'example-ticket' && (
        <ExampleTicketModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'connect-email' && (
        <ConnectExternalEmailModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'invite-team' && (
        <InviteTeamModal onClose={() => setActiveModal(null)} />
      )}

      {showShareEmailToast &&
        createPortal(
          <ShareEmailToastNotice onDismiss={dismissShareEmailToast} />,
          document.body,
        )}
    </>
  );
}

export const V7ContentArea = ContentArea;

export function V7LaunchpadPageHeader() {
  return (
    <PageHeader>
      <SM style={{ margin: 0, color: flora.eyebrowFg }}>Launchpad</SM>
      <XL id="launchpad-heading" tag="h1" style={{ margin: 0, fontSize: 'clamp(22px, 5vw, 26px)', lineHeight: '1.25', color: flora.defaultFg }}>
        Unlock the full potential of Zendesk
      </XL>
    </PageHeader>
  );
}

export function V7CopilotSection() {
  return (
    <CopilotBlock>
      <CopilotHeading>
        <LG tag="h2" style={{ margin: 0, color: flora.defaultFg }}>
          Get help from admin copilot
        </LG>
        <CopilotSparkle aria-hidden="true" />
      </CopilotHeading>
      <QuickPromptRow>
        {copilotPrompts.map((label) => (
          <li key={label}>
            <GlowChip>
              {label}
            </GlowChip>
          </li>
        ))}
      </QuickPromptRow>
    </CopilotBlock>
  );
}

export default V7Launchpad;
