import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { css, keyframes } from 'styled-components';
import { Field, Label, Radio, Checkbox, Hint } from '@zendeskgarden/react-forms';
import { PALETTE } from '@zendeskgarden/react-theming';
import GlobeIcon from '@zendeskgarden/svg-icons/src/16/globe-stroke.svg?react';
import FileDocumentIcon from '@zendeskgarden/svg-icons/src/16/file-document-stroke.svg?react';
import FileGenericIcon from '@zendeskgarden/svg-icons/src/16/file-generic-stroke.svg?react';
import XIcon from '@zendeskgarden/svg-icons/src/16/x-stroke.svg?react';
import PlusIcon from '@zendeskgarden/svg-icons/src/16/plus-stroke.svg?react';
import CheckCircleIcon from '@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react';
import CheckCircleStrokeIcon from '@zendeskgarden/svg-icons/src/16/check-circle-stroke.svg?react';
import InfoStrokeIcon from '@zendeskgarden/svg-icons/src/16/info-stroke.svg?react';
import CheckIcon from '@zendeskgarden/svg-icons/src/16/check-lg-stroke.svg?react';
import NewWindowIcon from '@zendeskgarden/svg-icons/src/16/new-window-stroke.svg?react';
import ChevronDownIcon from '@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react';
import ZendeskIcon from '@zendeskgarden/svg-icons/src/16/zendesk-stroke.svg?react';
/* Real conversation-style bot tiles exported from Figma 1072:138265 (each a dark
   24px tile with a distinct face). Saved locally so they don't expire. */
import professionalBot from './assets/persona-professional.png';
import enthusiasticBot from './assets/persona-enthusiastic.png';
import friendlyBot from './assets/persona-friendly.png';
/* Brand/source icons for the "Add knowledge" modal (Figma 621:42347), exported
   as flattened PNGs (3x) so the multi-color logos render faithfully and don't
   rely on expiring Figma URLs. */
import webCrawlerIcon from './assets/knowledge-web-crawler.png';
import googleDriveIcon from './assets/knowledge-google-drive.png';
import confluenceIcon from './assets/knowledge-confluence.png';
import sharepointIcon from './assets/knowledge-sharepoint.png';
import boxIcon from './assets/knowledge-box.png';
import gmailProviderIcon from './assets/email-provider-gmail.png';
import microsoftProviderIcon from './assets/email-provider-microsoft.png';
/* Completion flow (Figma 812:28027 + 664:68580). The "Nice work" celebration
   modal's right-side product illustration is exported as a single flattened PNG
   (dozens of masked vectors otherwise); the "AI" sticker glyph in the plan
   comparison modal is the exported Figma vector. */
import completionIllustration from './assets/completion-illustration.png';
import v4CompletionIllustration from './assets/v4-completion-illustration.png';
import AiStickerIcon from './assets/ai-sticker.svg?react';
/* The welcome-flow "done" card (Figma 801:27494). On completion the modal morphs
   its content into this exact component, then it "drops" into the launchpad as
   the top section — so both places render the identical card. Imported at
   render-time only; the module cycle with LaunchpadMainContent is safe. */

const palette = PALETTE;

const tokens = {
  purpleBg: '#eee7f3', // 🌸 purple/200
  cardBorder: '#d8dcde', // border/default
  subtleBorder: '#eae9e8', // border/🌸 subtle
  headerBg: '#f7f7f7', // 🌸 grey/100
  azureBg: '#d9ecfc', // azure/200
  greyIconBg: '#e9ebed', // grey/200
  titleFg: '#2f3941', // grey/800
  bodyFg: '#68737d', // fg/subtle
  primaryFg: '#406cc4', // fg/🌸 primary
  emphasisFg: '#2f3130', // button emphasis
  buttonBorder: '#999b97', // button border default
  dangerFg: '#c63f46', // fg/🌸 danger
  successBg: '#4b7d04', // bg/🌸 success emphasis
  accentEmphasis: '#8d59b1', // tag accent emphasis
  successGreen: '#038153', // check circle green
  statusFg: '#293239',
  blueBg: '#f3f6fb', // 🌸 blue/100 (ask agent modal surface)
  agentBubbleFg: '#16140c', // primary/espresso (bubble text)
  agentAvatarBg: '#16140c', // dark system avatar
  agentLabelFg: 'rgba(0, 0, 0, 0.65)', // AI agent label (65% opacity)
  inputFocusBorder: '#1f73b7', // border/primary emphasis
  inputPlaceholderFg: '#68737d', // grey/600
  questionBorder: '#c2c8cc', // outline for suggested question chips
};

/* ---------------------------------- Shell ---------------------------------- */

const overlayFadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const overlayFadeOut = keyframes`
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
`;

const dialogPopIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const dialogPopOut = keyframes`
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(14px) scale(0.94);
  }
`;

const dialogEaseIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(22px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(23, 26, 28, 0.45);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  animation: ${({ $closing, $instant, $slowEnter }) =>
    $closing
      ? css`
          ${overlayFadeOut} 0.24s ease-in both
        `
      : $instant
        ? 'none'
        : $slowEnter
          ? css`
              ${overlayFadeIn} 0.7s ease-out both
            `
          : css`
              ${overlayFadeIn} 0.24s ease-out both
            `};

  @media (max-width: 768px) {
    align-items: flex-end;
    padding: 16px 16px max(5vh, env(safe-area-inset-bottom, 0px));
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Dialog = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: ${({ $width }) => $width}px;
  max-width: calc(100vw - 48px);
  max-height: calc(100vh - 48px);
  background: ${palette.white};
  border-radius: 16px;
  box-shadow: 0 20px 28px rgba(10, 13, 14, 0.16);
  overflow: hidden;
  transform-origin: center;
  /* Smoothly animate width changes (e.g. WelcomeAgentModal expanding to reveal
     the customize panel). Only width/max-width transition, so it never fights
     the transform/opacity pop-in/out animation below. */
  transition: width 0.44s cubic-bezier(0.16, 1, 0.3, 1),
    max-width 0.44s cubic-bezier(0.16, 1, 0.3, 1);
  animation: ${({ $closing, $slowEnter }) =>
    $closing
      ? css`
          ${dialogPopOut} 0.24s cubic-bezier(0.4, 0, 1, 1) both
        `
      : $slowEnter
        ? css`
            ${dialogEaseIn} 0.85s cubic-bezier(0.22, 1, 0.36, 1) both
          `
        : css`
            ${dialogPopIn} 0.24s cubic-bezier(0.16, 1, 0.3, 1) both
          `};

  /* On small screens tall modals (stacked customize panel, card grid, chat)
     can exceed the viewport — let the whole dialog scroll vertically rather
     than clip. Inner scroll areas still work; this is the safety net. Matches
     the 1024px point where WelcomeBody stacks its two columns. */
  @media (max-width: 1024px) {
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  @media (max-width: 768px) {
    width: calc(100vw - 32px);
    max-width: calc(100vw - 32px);
    /* Height follows content, capped so it clears the bottom gap. */
    max-height: calc(100dvh - max(5vh, env(safe-area-inset-bottom, 0px)) - 16px);
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
  }

  ${({ $fill }) =>
    $fill &&
    css`
      height: calc(100vh - 48px);
      overflow: hidden;

      @media (max-width: 1024px) {
        overflow: hidden;
      }

      @media (max-width: 768px) {
        height: calc(100dvh - max(5vh, env(safe-area-inset-bottom, 0px)) - 16px);
        overflow: hidden;
      }
    `}
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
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
    width: 18px;
    height: 18px;
  }
`;

const CLOSE_ANIMATION_MS = 240;

function ModalShell({
  width,
  onClose,
  onComplete,
  children,
  labelledBy,
  instantOverlay = false,
  slowEnter = false,
  fill = false,
}) {
  const [closing, setClosing] = useState(false);

  // requestClose('complete') marks an intentional completion (footer Next /
  // "I'm done for now"); any other invocation (X, Escape, overlay mousedown —
  // which passes a DOM event, not the string) is a plain close. All paths run
  // the same 240ms exit animation before unmounting; onClose always fires, and
  // onComplete fires additionally only on completion. Backward compatible:
  // modals that don't pass onComplete simply get a plain close.
  const requestClose = (reason) => {
    const complete = reason === 'complete';
    setClosing((prev) => {
      if (prev) return prev;
      window.setTimeout(() => {
        onClose?.();
        if (complete) onComplete?.();
      }, CLOSE_ANIMATION_MS);
      return true;
    });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') requestClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <Overlay
      $closing={closing}
      $instant={instantOverlay}
      $slowEnter={slowEnter}
      onMouseDown={requestClose}
    >
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        $width={width}
        $closing={closing}
        $slowEnter={slowEnter}
        $fill={fill}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {typeof children === 'function' ? children(requestClose) : children}
      </Dialog>
    </Overlay>,
    document.body,
  );
}

/* ------------------------------ Shared pieces ------------------------------ */

const ModalTitle = styled.p`
  margin: 0;
  font-size: 22px;
  line-height: 28px;
  font-weight: 600;
  letter-spacing: 0.352px;
  color: ${tokens.titleFg};
`;

const ModalSubtext = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

const CardHeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  background: ${tokens.headerBg};
  border-bottom: 1px solid ${tokens.cardBorder};
`;

const IconBadge = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: ${({ $size }) => $size || 32}px;
  height: ${({ $size }) => $size || 32}px;
  border-radius: 8px;
  background: ${({ $bg }) => $bg || tokens.azureBg};
  color: ${palette.grey[800]};

  svg {
    width: ${({ $icon }) => $icon || 16}px;
    height: ${({ $icon }) => $icon || 16}px;
  }
`;

const CardHeaderTitle = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

const PillButtonOutline = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  border: 1px solid ${({ $borderColor }) => $borderColor || tokens.buttonBorder};
  border-radius: 99px;
  background: transparent;
  color: ${({ $color }) => $color || tokens.emphasisFg};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.15s ease;

  &:hover {
    background: rgba(100, 104, 100, 0.08);
  }

  @media (max-width: 640px) {
    height: 36px;
    padding: 8px 12px;
  }
`;

const FooterAnchor = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: ${tokens.primaryFg};
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;

  &:hover {
    text-decoration: underline;
  }

  svg {
    width: 16px;
    height: 16px;
  }

  @media (max-width: 640px) {
    font-size: 13px;

    svg {
      display: none;
    }
  }
`;

const ModalFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: ${({ $singleRow }) => ($singleRow ? 'nowrap' : 'wrap')};
  gap: ${({ $singleRow }) => ($singleRow ? '8px' : '12px')};
  padding: 20px;
  background: ${palette.white};
  border-top: 1px solid ${tokens.subtleBorder};
  flex-shrink: 0;

  @media (max-width: 640px) {
    ${({ $singleRow }) =>
      $singleRow &&
      css`
        padding: 12px 16px;
        gap: 8px;
      `}
  }
`;

const FooterCloseButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 10px 16px;
  border: none;
  border-radius: 99px;
  background: transparent;
  color: ${tokens.emphasisFg};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.15s ease;

  &:hover {
    background: rgba(100, 104, 100, 0.08);
  }

  @media (max-width: 640px) {
    height: 36px;
    padding: 8px 12px;
  }
`;

const FooterRightActions = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 8px;
  min-width: 0;
`;

const FullLabel = styled.span`
  @media (max-width: 640px) {
    display: none;
  }
`;

const ShortLabel = styled.span`
  display: none;

  @media (max-width: 640px) {
    display: inline;
  }
`;

const ModalPillBase = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  border-radius: 99px;
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
`;

const ModalBasicPill = styled(ModalPillBase)`
  border: none;
  background: transparent;
  color: ${tokens.emphasisFg};

  &:hover {
    background: rgba(100, 104, 100, 0.08);
  }
`;

const ModalPrimaryPill = styled(ModalPillBase)`
  border: none;
  background: ${tokens.emphasisFg};
  color: ${palette.white};

  &:hover {
    opacity: 0.9;
  }
`;

/* --------------------------- Review crawlers modal -------------------------- */

const CrawlerPurpleArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 32px;
  background: ${tokens.purpleBg};
  overflow-y: auto;
`;

const ArticleCard = styled.div`
  display: flex;
  flex-direction: column;
  background: ${palette.white};
  border: 1px solid ${tokens.cardBorder};
  border-radius: 16px;
  min-height: ${({ $minHeight }) => ($minHeight ? `${$minHeight}px` : 'auto')};
  overflow: hidden;
`;

const CrawlerBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px 40px;

  @media (max-width: 520px) {
    padding: 20px;
  }
`;

const SectionLabel = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${palette.grey[900]};
`;

const UrlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const UrlInput = styled.div`
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid ${tokens.cardBorder};
  border-radius: 4px;
  background: ${palette.white};
`;

const UrlText = styled.span`
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

const ValidCheck = styled(CheckCircleIcon)`
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  color: ${tokens.successGreen};
`;

const RemoveButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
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
    width: 16px;
    height: 16px;
  }
`;

const AddUrlButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  height: 40px;
  padding: 0;
  border: none;
  background: transparent;
  color: ${tokens.primaryFg};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;

const crawlerUrls = [
  'heyricochet.com/policies/refund-policy',
  'heyricochet.com/pages/shipping',
  'heyricochet.com/pages/faq',
];

function CrawlerStartUrls() {
  return (
    <>
      <SectionLabel>Start URLs</SectionLabel>
      {crawlerUrls.map((url, i) => (
        <UrlRow key={i}>
          <UrlInput>
            <UrlText>{url}</UrlText>
            <ValidCheck aria-label="Valid" />
          </UrlInput>
          <RemoveButton type="button" aria-label="Remove URL">
            <XIcon />
          </RemoveButton>
        </UrlRow>
      ))}
      <AddUrlButton type="button">
        <PlusIcon />
        Add URL
      </AddUrlButton>
    </>
  );
}

export function ReviewCrawlersModal({ onClose, onComplete }) {
  return (
    <ModalShell
      width={544}
      onClose={onClose}
      onComplete={onComplete}
      labelledBy="review-crawlers-title"
    >
      {(close) => (
        <>
      <CloseButton type="button" aria-label="Close" onClick={close}>
        <XIcon />
      </CloseButton>

      <CrawlerPurpleArea>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <ModalTitle id="review-crawlers-title">Review crawlers</ModalTitle>
          <ModalSubtext>
            We used AI and info from your website to set up web page crawlers.
          </ModalSubtext>
        </div>

        <ArticleCard $minHeight={380}>
          <CardHeaderRow>
            <IconBadge $bg={tokens.azureBg}>
              <GlobeIcon />
            </IconBadge>
            <CardHeaderTitle>AI agent crawler</CardHeaderTitle>
          </CardHeaderRow>

          <CrawlerBody>
            <CrawlerStartUrls />
          </CrawlerBody>
        </ArticleCard>
      </CrawlerPurpleArea>

      <ModalFooter>
        <FooterAnchor href="#" onClick={(e) => e.preventDefault()}>
          Manage crawlers
          <NewWindowIcon />
        </FooterAnchor>
        <PillButtonOutline type="button" onClick={() => close('complete')}>
          Done
        </PillButtonOutline>
      </ModalFooter>
        </>
      )}
    </ModalShell>
  );
}

/* --------------------------- Review articles modal -------------------------- */

const ArticlesTwoPane = styled.div`
  display: flex;
  flex: 1 1 auto;
  min-height: 0;

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

const ArticlesLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
  flex-shrink: 0;
  width: 450px;
  padding: 40px;
  overflow-y: auto;

  @media (max-width: 900px) {
    width: 100%;
  }

  @media (max-width: 520px) {
    padding: 24px;
  }
`;

const ArticlesRight = styled.div`
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
  gap: 20px;
  padding: 32px;
  background: ${tokens.purpleBg};

  @media (max-width: 520px) {
    padding: 24px;
  }
`;

const AccentTag = styled.span`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  height: 20px;
  padding: 2px 8px;
  border-radius: 99px;
  background: ${tokens.accentEmphasis};
  color: ${palette.white};
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
`;

const TileList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Tile = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ $compactGap }) => ($compactGap ? '8px' : '12px')};
  width: 100%;
  max-width: ${({ $wide }) => ($wide ? 'none' : '370px')};
  padding: 12px 12px 12px 20px;
  border: ${({ $selected }) =>
    $selected ? `2px solid ${tokens.primaryFg}` : `1px solid ${tokens.subtleBorder}`};
  border-radius: ${({ $selected, $accordion }) =>
    $selected && $accordion ? '8px 8px 0 0' : '8px'};
  border-bottom-width: ${({ $selected, $accordion }) =>
    $selected && $accordion ? '0' : undefined};
  background: ${palette.white};
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    box-shadow: 0 1px 3px rgba(10, 13, 14, 0.1);
  }
`;

const AccordionChevron = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  margin-left: 8px;
  color: ${tokens.bodyFg};
  transform: rotate(${({ $open }) => ($open ? '180deg' : '0deg')});
  transition: transform 0.16s ease;

  svg {
    width: 16px;
    height: 16px;
  }
`;

const KnowledgeColumn = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 32px 32px 8px;

  @media (max-width: 520px) {
    padding: 24px 20px 8px;
  }
`;

const AccordionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 24px;
`;

const AccordionItem = styled.div`
  display: flex;
  flex-direction: column;
`;

const AccordionPanel = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  border: 2px solid ${tokens.primaryFg};
  border-top: 1px solid ${tokens.subtleBorder};
  border-radius: 0 0 8px 8px;
  background: ${palette.white};
  overflow: hidden;
`;

const AccordionArticleBody = styled.div`
  box-sizing: border-box;
  max-height: ${({ $height }) => ($height ? 'none' : '220px')};
  height: ${({ $height }) => ($height ? `${$height}px` : 'auto')};
  overflow-y: auto;
  padding: 20px 24px;

  @media (max-width: 520px) {
    padding: 16px 20px;
  }
`;

const TileContent = styled.div`
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
`;

const TileTitle = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.emphasisFg};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StatusRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusDot = styled.span`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
  ${({ $published }) =>
    $published
      ? `background: #038153;`
      : `background: transparent; border: 1.5px solid #949494;`}
`;

const StatusLabel = styled.span`
  font-size: 12px;
  line-height: 16px;
  color: ${tokens.statusFg};
`;

const ArticleContentCard = styled.div`
  position: relative;
  display: flex;
  flex: 1 1 0;
  min-height: 0;
  flex-direction: column;
  background: ${palette.white};
  border: 1px solid ${tokens.cardBorder};
  border-radius: 16px;
  overflow: hidden;
`;

const ArticleScrollBody = styled.div`
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  padding: 24px 40px;

  @media (max-width: 520px) {
    padding: 20px 24px;
  }
`;

const ArticleParagraph = styled.p`
  margin: 0 0 0 0;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${({ $dark }) => ($dark ? tokens.titleFg : tokens.bodyFg)};
`;

const ArticleSpacer = styled.div`
  height: 20px;
`;

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px;
  background: ${tokens.headerBg};
  border-top: 1px solid ${tokens.subtleBorder};
`;

const FooterRightGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const SmallPill = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 8px 12px;
  border-radius: 99px;
  font-family: inherit;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  letter-spacing: -0.0004px;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
`;

const DangerPill = styled(SmallPill)`
  border: 1px solid ${tokens.dangerFg};
  background: transparent;
  color: ${tokens.dangerFg};

  &:hover {
    background: rgba(198, 63, 70, 0.06);
  }
`;

const LinkPill = styled(SmallPill)`
  border: none;
  background: transparent;
  color: ${tokens.primaryFg};

  &:hover {
    background: rgba(64, 108, 196, 0.08);
  }
`;

const SuccessPill = styled(SmallPill)`
  border: none;
  background: ${tokens.successBg};
  color: ${palette.white};

  &:hover {
    opacity: 0.9;
  }
`;

/* Editable title/body fields for the Edit state. */
const TitleInput = styled.input`
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  padding: 6px 10px;
  border: 1px solid ${tokens.inputFocusBorder};
  border-radius: 8px;
  background: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(31, 115, 183, 0.25);
  }
`;

const BodyTextarea = styled.textarea`
  width: 100%;
  min-height: 320px;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid ${tokens.inputFocusBorder};
  border-radius: 8px;
  background: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
  resize: vertical;

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(31, 115, 183, 0.25);
  }
`;

/* Toast (Figma 767:31403 / 767:31404): a Garden notification that slides up
   from the article footer, horizontally centered over the article card. */
const toastSlideIn = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, 28px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
`;

const toastSlideOut = keyframes`
  from {
    opacity: 1;
    transform: translate(-50%, 0);
  }
  to {
    opacity: 0;
    transform: translate(-50%, 28px);
  }
`;

const ArticleToast = styled.div`
  position: absolute;
  left: 50%;
  bottom: 76px;
  z-index: 5;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 260px;
  max-width: calc(100% - 48px);
  padding: 16px 40px 16px 12px;
  border: 1px solid ${tokens.cardBorder};
  border-radius: 16px;
  background: ${palette.white};
  box-shadow: 0 16px 12px rgba(12, 12, 13, 0.16);
  animation: ${({ $closing }) =>
    $closing
      ? css`
          ${toastSlideOut} 0.22s ease-in both
        `
      : css`
          ${toastSlideIn} 0.3s cubic-bezier(0.16, 1, 0.3, 1) both
        `};

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const ToastIconWrap = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ $published }) => ($published ? tokens.successBg : palette.grey[700])};

  svg {
    width: 20px;
    height: 20px;
  }
`;

const ToastText = styled.p`
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${({ $published }) => ($published ? tokens.successBg : tokens.emphasisFg)};
`;

const ToastDismiss = styled.button`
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

const TOAST_HOLD_MS = 3200;
const TOAST_EXIT_MS = 220;

function ToastNotice({ variant, onDismiss, removedLabel = 'Article deleted' }) {
  const [closing, setClosing] = useState(false);
  const published = variant === 'published';

  // Auto-dismiss after a hold, running the slide-out first.
  useEffect(() => {
    const t = window.setTimeout(() => setClosing(true), TOAST_HOLD_MS);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!closing) return undefined;
    const t = window.setTimeout(onDismiss, TOAST_EXIT_MS);
    return () => window.clearTimeout(t);
  }, [closing, onDismiss]);

  return (
    <ArticleToast $closing={closing} role="status" aria-live="polite">
      <ToastIconWrap $published={published}>
        {published ? <CheckCircleStrokeIcon /> : <InfoStrokeIcon />}
      </ToastIconWrap>
      <ToastText $published={published}>
        {published ? 'Article published' : removedLabel}
      </ToastText>
      <ToastDismiss type="button" aria-label="Dismiss" onClick={() => setClosing(true)}>
        <XIcon />
      </ToastDismiss>
    </ArticleToast>
  );
}

const ARTICLE_BODY_TEXT = `Office location and availability

Hey Ricochet is based in Buda, Texas and offers in-person support during set office hours. You're welcome to stop by during the times below, or schedule a Friday appointment for a dedicated visit.

Office hours
• Tuesdays: 10:30 am – 12:30 pm
• Thursdays: 9:30 am – 12:30 pm
• Fridays: By appointment (please book in advance through the company's contact options)

Tips for visiting
• For Friday visits, schedule ahead using the available contact channels.
• If you're making a special trip, consider reaching out through the contact options first to confirm availability.
• For business or bulk inquiries, you can also use the wholesale option to connect with the team.`;

/* Preview slide motion when moving across the article list. */
const previewSlideFromRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(28px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const previewSlideFromLeft = keyframes`
  from {
    opacity: 0;
    transform: translateX(-28px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const PreviewSlide = styled.div`
  display: flex;
  flex: 1 1 0;
  min-height: 0;
  flex-direction: column;
  animation: ${({ $direction }) =>
    $direction === 'prev'
      ? css`
          ${previewSlideFromLeft} 0.32s cubic-bezier(0.16, 1, 0.3, 1) both
        `
      : css`
          ${previewSlideFromRight} 0.32s cubic-bezier(0.16, 1, 0.3, 1) both
        `};

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const EmptyPreview = styled.div`
  display: flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  padding: 40px;
  font-size: 14px;
  line-height: 20px;
  color: ${tokens.bodyFg};
  text-align: center;
`;

const SHIPPING_BODY = `Shipping methods and delivery times

Hey Ricochet ships within the US and offers a few delivery speeds so you can pick what works best for your order.

Available options
• Standard: 3–5 business days
• Expedited: 2 business days
• Overnight: next business day when ordered before 12:00 pm CT

Tracking
• A tracking link is emailed as soon as your order ships.
• Reach out through the contact options if tracking hasn't updated after 48 hours.`;

const TRACK_BODY = `Tracking your order

Once your order ships, you'll get a confirmation email with a tracking link.

Steps
• Open the confirmation email and select "Track order".
• Enter your order number if prompted.
• Tracking updates can take up to 24 hours to appear.

Need help?
• If your tracking hasn't moved in a few days, contact support and we'll look into it.`;

const RETURNS_BODY = `Returns and refunds

We want you to love your order. If something isn't right, most items can be returned within 30 days of delivery.

What's eligible
• Unused items in original packaging
• Proof of purchase or order number

How to start a return
• Contact support with your order number to receive a prepaid label.
• Refunds are issued to the original payment method within 5–7 business days.`;

const WHOLESALE_BODY = `Wholesale and bulk orders

Yes — Hey Ricochet offers wholesale pricing for larger and recurring orders.

Getting started
• Reach out through the wholesale option with your business details.
• A team member will follow up with pricing tiers and minimums.

Good to know
• Wholesale orders may have separate lead times.
• Dedicated support is available for ongoing accounts.`;

const CONTACT_BODY = `Contacting support

There are a few ways to get in touch with the Hey Ricochet team.

Options
• Live chat during office hours
• Email for non-urgent questions
• Schedule a Friday appointment for in-person help

Response times
• Chat: typically within a few minutes
• Email: within one business day`;

const INITIAL_ARTICLES = [
  { id: 'a1', title: 'When can I visit in person?', body: ARTICLE_BODY_TEXT, published: false },
  { id: 'a2', title: 'What are your shipping options?', body: SHIPPING_BODY, published: false },
  { id: 'a3', title: 'How do I track my order?', body: TRACK_BODY, published: false },
  { id: 'a4', title: 'What is your return policy?', body: RETURNS_BODY, published: false },
  { id: 'a5', title: 'Do you offer wholesale pricing?', body: WHOLESALE_BODY, published: false },
  { id: 'a6', title: 'How do I contact support?', body: CONTACT_BODY, published: true },
];

const CRAWLER_ARTICLE = {
  id: 'crawler-1',
  type: 'crawler',
  title: 'AI agent crawler',
  published: false,
};

function buildInitialArticles(includeCrawlerFirst, variant, source = INITIAL_ARTICLES) {
  const articles = source.map((article) => ({ ...article, type: 'article' }));
  if (!includeCrawlerFirst) return articles;
  const crawler =
    variant === 'knowledge'
      ? { ...CRAWLER_ARTICLE, published: true }
      : { ...CRAWLER_ARTICLE };
  return [crawler, ...articles];
}

function getDefaultSelectedId(includeCrawlerFirst, variant) {
  if (variant === 'knowledge') return 'a1';
  return includeCrawlerFirst ? CRAWLER_ARTICLE.id : 'a1';
}

function getArticleStatusLabel(article, variant) {
  if (article.type === 'crawler' && variant === 'knowledge') return 'Crawl completed';
  return article.published ? 'Published' : 'Draft';
}

function isArticleStatusComplete(article, variant) {
  if (article.type === 'crawler' && variant === 'knowledge') return true;
  return article.published;
}

export function ReviewArticlesModal({
  onClose,
  onResolved,
  includeCrawlerFirst = false,
  variant = 'articles',
  /** Brand-specific drafts; falls back to the default demo set. */
  articles: sourceArticles,
}) {
  const initialArticlesRef = useRef(
    buildInitialArticles(includeCrawlerFirst, variant, sourceArticles || INITIAL_ARTICLES),
  );
  const [articles, setArticles] = useState(initialArticlesRef.current);
  const [selectedId, setSelectedId] = useState(
    getDefaultSelectedId(includeCrawlerFirst, variant),
  );
  const [direction, setDirection] = useState('next');
  const [toast, setToast] = useState(null); // 'published' | 'deleted' | null
  const [editing, setEditing] = useState(false);
  const [articleBodyHeight, setArticleBodyHeight] = useState(null);
  const [frameEpoch, setFrameEpoch] = useState(0);
  const knowledgeColumnRef = useRef(null);
  const framedSelectionRef = useRef(null);
  const framedScrollRef = useRef(null);
  const dismissToast = useCallback(() => setToast(null), []);

  // Once every article is resolved (published, or deleted/removed from the
  // list), briefly show the final toast, then close the modal via the shell's
  // "complete" path so onResolved fires AFTER the exit animation finishes.
  const resolvedRef = useRef(false);
  const summaryRef = useRef(null);
  const closeRef = useRef(null);
  useEffect(() => {
    if (resolvedRef.current) return undefined;
    const allResolved = articles.length === 0 || articles.every((a) => a.published);
    if (!allResolved) return undefined;
    resolvedRef.current = true;
    summaryRef.current = {
      published: articles.filter((a) => a.published).length,
      deleted: initialArticlesRef.current.length - articles.length,
    };
    const t = window.setTimeout(() => closeRef.current?.('complete'), 900);
    return () => window.clearTimeout(t);
  }, [articles]);

  const selectedIndex = articles.findIndex((a) => a.id === selectedId);
  const selected = articles[selectedIndex] || articles[0];

  const goToArticle = (id) => {
    const nextIndex = articles.findIndex((a) => a.id === id);
    if (nextIndex === -1 || id === selectedId) return;
    setDirection(nextIndex > selectedIndex ? 'next' : 'prev');
    setEditing(false);
    setSelectedId(id);
  };

  const updateSelected = (patch) =>
    setArticles((prev) => prev.map((a) => (a.id === selectedId ? { ...a, ...patch } : a)));

  const handlePublish = () => {
    setArticles((prev) =>
      prev.map((a) => (a.id === selectedId ? { ...a, published: true } : a)),
    );
    setToast('published');
    // Advance to the next article that isn't published yet, wrapping around.
    const ordered = [...articles.slice(selectedIndex + 1), ...articles.slice(0, selectedIndex)];
    const next = ordered.find((a) => a.id !== selectedId && !a.published);
    if (next) {
      const nextIndex = articles.findIndex((a) => a.id === next.id);
      setDirection(nextIndex > selectedIndex ? 'next' : 'prev');
      setEditing(false);
      setSelectedId(next.id);
    }
  };

  const handleDelete = () => {
    if (selected?.type === 'crawler') return;
    setToast('deleted');
    setEditing(false);
    // Move selection to the next article (or the previous one if we deleted the
    // last), then drop the deleted article from the list.
    const nextArticle = articles[selectedIndex + 1] || articles[selectedIndex - 1] || null;
    setDirection(articles[selectedIndex + 1] ? 'next' : 'prev');
    setArticles((prev) => prev.filter((a) => a.id !== selectedId));
    if (nextArticle) setSelectedId(nextArticle.id);
  };

  const isKnowledgeVariant = variant === 'knowledge';

  // Keep the open article framed in the sheet: the previous article's bar sits
  // just under the close button, the next article's bar sits at the bottom,
  // and the reading area takes everything between them.
  useEffect(() => {
    if (!isKnowledgeVariant) return undefined;
    const column = knowledgeColumnRef.current;
    if (!column) return undefined;
    let lastHeight = column.clientHeight;
    const observer = new ResizeObserver(() => {
      const nextHeight = column.clientHeight;
      if (Math.abs(nextHeight - lastHeight) < 1) return;
      lastHeight = nextHeight;
      setFrameEpoch((epoch) => epoch + 1);
    });
    observer.observe(column);
    return () => observer.disconnect();
  }, [isKnowledgeVariant]);

  useLayoutEffect(() => {
    if (!isKnowledgeVariant) return;
    const column = knowledgeColumnRef.current;
    if (!column) return;

    const items = [...column.querySelectorAll('[data-accordion-item]')];
    const index = items.findIndex((el) => el.dataset.articleId === selectedId);
    const current = items[index];
    const bodyEl = current?.querySelector('[data-article-body]');
    if (!current || !bodyEl || index < 0) return;

    const prev = index > 0 ? items[index - 1] : null;
    const next = index < items.length - 1 ? items[index + 1] : null;
    const list = column.querySelector('[data-accordion-list]');
    const gap = list ? parseFloat(getComputedStyle(list).rowGap) || 0 : 0;
    const dialog = column.closest('[role="dialog"]');
    const closeBtn = dialog?.querySelector('[aria-label="Close"]');
    const columnTop = column.getBoundingClientRect().top;
    const topInset = closeBtn
      ? Math.max(16, Math.round(closeBtn.getBoundingClientRect().bottom - columnTop + 8))
      : 16;
    const bottomInset = 16;
    const chrome = current.getBoundingClientRect().height - bodyEl.getBoundingClientRect().height;
    const prevH = prev ? prev.getBoundingClientRect().height : 0;
    const nextH = next ? next.getBoundingClientRect().height : 0;

    let available;
    if (prev) {
      const gaps = gap + (next ? gap : 0);
      available = column.clientHeight - topInset - bottomInset - prevH - nextH - gaps - chrome;
    } else {
      const currentTop = current.getBoundingClientRect().top - columnTop + column.scrollTop;
      const gaps = next ? gap : 0;
      available = column.clientHeight - bottomInset - currentTop - nextH - gaps - chrome;
    }

    const nextBodyHeight = Math.max(120, Math.round(available));
    bodyEl.style.height = `${nextBodyHeight}px`;
    bodyEl.style.maxHeight = 'none';
    setArticleBodyHeight((height) => (height === nextBodyHeight ? height : nextBodyHeight));

    const selectionChanged =
      framedSelectionRef.current !== null && framedSelectionRef.current !== selectedId;
    if (selectionChanged) framedScrollRef.current = null;
    framedSelectionRef.current = selectedId;

    let target = 0;
    if (prev) {
      const prevTop = prev.getBoundingClientRect().top - column.getBoundingClientRect().top;
      target = Math.max(0, Math.round(column.scrollTop + prevTop - topInset));
    }
    if (Math.abs(column.scrollTop - target) < 2) return;
    if (!selectionChanged && framedScrollRef.current === target) return;
    framedScrollRef.current = target;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    column.scrollTo({
      top: target,
      behavior: selectionChanged && !reduceMotion ? 'smooth' : 'auto',
    });
  }, [isKnowledgeVariant, selectedId, frameEpoch]);
  const articleFileIcon = isKnowledgeVariant ? FileGenericIcon : FileDocumentIcon;
  const ArticleFileIcon = articleFileIcon;
  const accordionItems = isKnowledgeVariant
    ? articles.filter((article) => article.type !== 'crawler')
    : articles;
  const renderArticleTile = (article, { accordion = false } = {}) => (
    <Tile
      key={article.id}
      type="button"
      $selected={article.id === selectedId}
      $compactGap={isKnowledgeVariant}
      $wide={accordion}
      $accordion={accordion}
      aria-expanded={accordion ? article.id === selectedId : undefined}
      onClick={() => goToArticle(article.id)}
    >
      <IconBadge $bg={article.type === 'crawler' ? tokens.azureBg : tokens.greyIconBg}>
        {article.type === 'crawler' ? <GlobeIcon /> : <ArticleFileIcon />}
      </IconBadge>
      <TileContent>
        <TileTitle>{article.title}</TileTitle>
        <StatusRow>
          <StatusDot $published={isArticleStatusComplete(article, variant)} />
          <StatusLabel>{getArticleStatusLabel(article, variant)}</StatusLabel>
        </StatusRow>
      </TileContent>
      {accordion && (
        <AccordionChevron $open={article.id === selectedId} aria-hidden="true">
          <ChevronDownIcon />
        </AccordionChevron>
      )}
    </Tile>
  );

  return (
    <ModalShell
      width={isKnowledgeVariant ? 640 : 1024}
      fill={isKnowledgeVariant}
      onClose={onClose}
      onComplete={() => onResolved?.(summaryRef.current)}
      labelledBy="review-articles-title"
    >
      {(close) => {
        closeRef.current = close;
        return (
        <>
      <CloseButton type="button" aria-label="Close" onClick={close}>
        <XIcon />
      </CloseButton>

      {isKnowledgeVariant ? (
        <KnowledgeColumn ref={knowledgeColumnRef}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 28 }}>
            <ModalTitle id="review-articles-title">Review knowledge</ModalTitle>
            <ModalSubtext>
              Review the content AI generated from your website, and publish drafts to help your AI
              agent answer more.
            </ModalSubtext>
          </div>

          <AccordionList data-accordion-list>
            {accordionItems.map((article) => {
              const isOpen = article.id === selectedId;
              return (
                <AccordionItem
                  key={article.id}
                  data-accordion-item
                  data-article-id={article.id}
                >
                  {renderArticleTile(article, { accordion: true })}
                  {isOpen && (
                    <AccordionPanel>
                      <AccordionArticleBody data-article-body $height={articleBodyHeight}>
                        {article.type === 'crawler' ? (
                          <CrawlerStartUrls />
                        ) : (
                          <ArticleParagraph style={{ whiteSpace: 'pre-wrap' }}>
                            {article.body}
                          </ArticleParagraph>
                        )}
                      </AccordionArticleBody>
                      <CardFooter>
                        <DangerPill type="button" onClick={handleDelete}>
                          Archive
                        </DangerPill>
                        <FooterRightGroup>
                          <SuccessPill type="button" onClick={handlePublish}>
                            Publish
                          </SuccessPill>
                        </FooterRightGroup>
                      </CardFooter>
                      {toast && (
                        <ToastNotice
                          key={`${toast}-${selectedId}`}
                          variant={toast}
                          removedLabel="Article archived"
                          onDismiss={dismissToast}
                        />
                      )}
                    </AccordionPanel>
                  )}
                </AccordionItem>
              );
            })}
          </AccordionList>
        </KnowledgeColumn>
      ) : (
      <ArticlesTwoPane>
        <ArticlesLeft>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <ModalTitle id="review-articles-title">
              {isKnowledgeVariant ? 'Review knowledge' : 'Review articles'}
            </ModalTitle>
            <ModalSubtext>
              {isKnowledgeVariant
                ? 'Review the content AI generated from your website, and publish drafts to help your AI agent answer more.'
                : 'We used AI and info from your website to get you started with articles.'}
            </ModalSubtext>
          </div>

          <TileList>{articles.map((article) => renderArticleTile(article))}</TileList>
        </ArticlesLeft>

        <ArticlesRight>
          <AccentTag>
            {selected?.type === 'crawler' ? 'Crawler content' : 'Article content'}
          </AccentTag>

          <ArticleContentCard>
            {!selected ? (
              <EmptyPreview>All articles reviewed.</EmptyPreview>
            ) : (
            <PreviewSlide key={selectedId} $direction={direction}>
              {selected.type === 'crawler' ? (
                <>
                  <CardHeaderRow>
                    <IconBadge $bg={tokens.azureBg} $size={40} $icon={16}>
                      <GlobeIcon />
                    </IconBadge>
                    <CardHeaderTitle>{selected.title}</CardHeaderTitle>
                  </CardHeaderRow>

                  <ArticleScrollBody>
                    <CrawlerStartUrls />
                  </ArticleScrollBody>

                  <CardFooter>
                    <FooterRightGroup style={{ marginLeft: 'auto' }}>
                      <SuccessPill type="button" onClick={handlePublish}>
                        Done
                      </SuccessPill>
                    </FooterRightGroup>
                  </CardFooter>
                </>
              ) : (
                <>
              <CardHeaderRow>
                <IconBadge $bg={tokens.azureBg} $size={40} $icon={16}>
                  <ArticleFileIcon />
                </IconBadge>
                {!isKnowledgeVariant && editing ? (
                  <TitleInput
                    aria-label="Article title"
                    value={selected.title}
                    onChange={(e) => updateSelected({ title: e.target.value })}
                  />
                ) : (
                  <CardHeaderTitle>{selected.title}</CardHeaderTitle>
                )}
              </CardHeaderRow>

              <ArticleScrollBody>
                {!isKnowledgeVariant && editing ? (
                  <BodyTextarea
                    aria-label="Article body"
                    value={selected.body}
                    onChange={(e) => updateSelected({ body: e.target.value })}
                  />
                ) : (
                  <ArticleParagraph style={{ whiteSpace: 'pre-wrap' }}>
                    {selected.body}
                  </ArticleParagraph>
                )}
              </ArticleScrollBody>

              <CardFooter>
                <DangerPill type="button" onClick={handleDelete}>
                  {isKnowledgeVariant ? 'Archive' : 'Delete'}
                </DangerPill>
                <FooterRightGroup>
                  {!isKnowledgeVariant && (
                    <LinkPill type="button" onClick={() => setEditing((v) => !v)}>
                      {editing ? 'Done' : 'Edit'}
                    </LinkPill>
                  )}
                  <SuccessPill type="button" onClick={handlePublish}>
                    Publish
                  </SuccessPill>
                </FooterRightGroup>
              </CardFooter>
                </>
              )}
            </PreviewSlide>
            )}

            {toast && (
              <ToastNotice
                key={`${toast}-${selectedId}`}
                variant={toast}
                removedLabel={isKnowledgeVariant ? 'Article archived' : 'Article deleted'}
                onDismiss={dismissToast}
              />
            )}
          </ArticleContentCard>
        </ArticlesRight>
      </ArticlesTwoPane>
      )}

      <ModalFooter $singleRow={isKnowledgeVariant}>
        {isKnowledgeVariant ? (
          <>
            <FooterCloseButton type="button" onClick={close}>
              Close
            </FooterCloseButton>
            <FooterRightActions>
              <FooterAnchor href="#" onClick={(e) => e.preventDefault()}>
                <FullLabel>Edit in Knowledge admin</FullLabel>
                <ShortLabel>Edit</ShortLabel>
                <NewWindowIcon />
              </FooterAnchor>
              <PillButtonOutline type="button" onClick={close}>
                <FullLabel>Test your AI agent again</FullLabel>
                <ShortLabel>Test AI agent</ShortLabel>
              </PillButtonOutline>
            </FooterRightActions>
          </>
        ) : (
          <>
            <FooterAnchor href="#" onClick={(e) => e.preventDefault()}>
              Manage in Knowledge admin
              <NewWindowIcon />
            </FooterAnchor>
            <PillButtonOutline type="button" onClick={close}>
              Close
            </PillButtonOutline>
          </>
        )}
      </ModalFooter>
        </>
        );
      }}
    </ModalShell>
  );
}

/* ----------------------------- Ask agent modal ----------------------------- */

const AskHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 32px;
  background: ${tokens.blueBg};
  border-bottom: 1px solid ${tokens.cardBorder};

  @media (max-width: 520px) {
    padding: 20px;
  }
`;

const ChatArea = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 20px;
  padding: 32px;
  background: ${tokens.blueBg};
  min-height: 380px;
  overflow-y: auto;

  @media (max-width: 520px) {
    padding: 20px;
    min-height: 280px;
  }
`;

/* Bubble lands first — starts right after the dialog settles. */
const bubbleIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

/* Suggested questions fade up a beat later, staggered per item. */
const questionIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const BUBBLE_DELAY_MS = 40;
const QUESTION_START_MS = 320;
const QUESTION_STAGGER_MS = 90;

const AgentMessageRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 8px;
  align-self: flex-start;
  max-width: min(320px, 100%);
  animation: ${bubbleIn} 0.42s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: ${BUBBLE_DELAY_MS}ms;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const AgentAvatar = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: ${tokens.agentAvatarBg};

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: ${palette.white};
    transform: translateY(-50%);
  }

  &::before {
    left: 13px;
  }

  &::after {
    right: 13px;
  }
`;

const AgentMessageContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const AgentLabel = styled.span`
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: ${tokens.agentLabelFg};
`;

const AgentBubble = styled.div`
  padding: 10px 12px;
  border-radius: 20px;
  background: ${palette.white};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.agentBubbleFg};
`;

const SuggestionColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  margin-top: auto;
`;

const SuggestionPill = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  max-width: 100%;
  padding: 6px 16px;
  border: 1px solid ${tokens.questionBorder};
  border-radius: 99px;
  background: transparent;
  color: ${tokens.titleFg};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-style: italic;
  letter-spacing: -0.154px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
  animation: ${questionIn} 0.36s ease-out both;
  animation-delay: ${({ $index }) =>
    QUESTION_START_MS + $index * QUESTION_STAGGER_MS}ms;

  &:hover {
    background: rgba(47, 49, 48, 0.05);
  }

  @media (max-width: 520px) {
    height: auto;
    min-height: 32px;
    white-space: normal;
    text-align: right;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const ChatInputRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ChatInputField = styled.div`
  box-sizing: border-box;
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  align-items: center;
  height: 48px;
  padding: 0 16px;
  border: 2px solid ${tokens.inputFocusBorder};
  border-radius: 30px;
  background: ${palette.white};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.inputPlaceholderFg};
`;

const SendButton = styled.button`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: 48px;
  padding: 0 20px;
  border: none;
  border-radius: 99px;
  background: ${tokens.emphasisFg};
  color: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 0.9;
  }
`;

const suggestedQuestions = [
  'Do you accept used returns?',
  'How do I start an exchange?',
];

const EXAMPLE_TICKET_DRAFT =
  'Hi Maya — thanks for reaching out. I checked order #1842 and your two bags of house blend are packed at our Buda roastery. They ship today, and you’ll get a tracking email as soon as the carrier scans the box. If you’d rather pick them up, we can hold the order for Thursday office hours or a Friday appointment. Just say which you prefer and I’ll set it up.\n\nThanks,\nJoe the Coffee Guy';

const CustomerAvatar = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background: #f3d5c4;

  svg {
    width: 40px;
    height: 40px;
  }
`;

const TicketInputRow = styled(ChatInputRow)`
  align-items: flex-end;
`;

const AssistInput = styled.textarea`
  box-sizing: border-box;
  flex: 1 1 auto;
  min-width: 0;
  height: auto;
  padding: 12px 16px;
  overflow: hidden;
  border: 2px solid ${tokens.inputFocusBorder};
  border-radius: 20px;
  background: ${palette.white};
  color: ${tokens.agentBubbleFg};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  resize: none;

  &:focus {
    outline: none;
  }
`;

function CustomerFace() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#f3d5c4" />
      <circle cx="20" cy="16" r="7" fill="#e2b394" />
      <path d="M8 36c2.2-7 7-10 12-10s9.8 3 12 10" fill="#c98462" />
      <path d="M13 15c1.2-3 3.4-4.5 7-4.5 2.2 0 4 .6 5.4 1.8" fill="#3d2a22" />
      <circle cx="17.2" cy="16.2" r="0.8" fill="#3d2a22" />
      <circle cx="22.6" cy="16.2" r="0.8" fill="#3d2a22" />
    </svg>
  );
}

export function ExampleTicketModal({ onClose, ticket }) {
  const [draft, setDraft] = useState(ticket?.draft || EXAMPLE_TICKET_DRAFT);
  const draftRef = useRef(null);

  useLayoutEffect(() => {
    const field = draftRef.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${field.scrollHeight}px`;
  }, [draft]);

  return (
    <ModalShell width={544} onClose={onClose} labelledBy="example-ticket-title" fill>
      {(close) => (
        <>
          <CloseButton type="button" aria-label="Close" onClick={close}>
            <XIcon />
          </CloseButton>

          <AskHeader>
            <ModalTitle id="example-ticket-title">
              We created an example customized ticket
            </ModalTitle>
            <ModalSubtext>Respond like an agent with our copilot assist.</ModalSubtext>
          </AskHeader>

          <ChatArea>
            <AgentMessageRow>
              <CustomerAvatar>
                <CustomerFace />
              </CustomerAvatar>
              <AgentMessageContent>
                <AgentLabel>{ticket?.customer || 'Customer Ticket'}</AgentLabel>
                <AgentBubble>
                  {ticket?.message || (
                    <>
                      Hi, I ordered two bags of the house blend yesterday for our office (order #1842)
                      and tracking still says it hasn&apos;t shipped. We&apos;re in Buda — could I pick
                      it up instead?
                    </>
                  )}
                </AgentBubble>
              </AgentMessageContent>
            </AgentMessageRow>

            <TicketInputRow>
              <AssistInput
                ref={draftRef}
                aria-label="Copilot suggested reply"
                spellCheck={false}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <SendButton type="button">Send</SendButton>
            </TicketInputRow>
          </ChatArea>

          <ModalFooter style={{ justifyContent: 'flex-end' }}>
            <PillButtonOutline type="button" onClick={close}>
              Done
            </PillButtonOutline>
          </ModalFooter>
        </>
      )}
    </ModalShell>
  );
}

export function AskAgentModal({ onClose, profile }) {
  const questions = profile?.suggestedQuestions?.length
    ? profile.suggestedQuestions
    : suggestedQuestions;
  return (
    <ModalShell width={544} onClose={onClose} labelledBy="ask-agent-title">
      {(close) => (
        <>
          <CloseButton type="button" aria-label="Close" onClick={close}>
            <XIcon />
          </CloseButton>

          <AskHeader>
            <ModalTitle id="ask-agent-title">Ask your AI agent questions</ModalTitle>
            <ModalSubtext>The more knowledge, the more it can answer.</ModalSubtext>
          </AskHeader>

          <ChatArea>
            <AgentMessageRow>
              <AgentAvatar aria-hidden="true" />
              <AgentMessageContent>
                <AgentLabel>{profile?.agentName || 'AI agent'}</AgentLabel>
                <AgentBubble>
                  {profile?.agentGreeting || 'Hi there. Got a question? I\u2019m here to help.'}
                </AgentBubble>
              </AgentMessageContent>
            </AgentMessageRow>

            <SuggestionColumn>
              {questions.map((question, i) => (
                <SuggestionPill key={question} type="button" $index={i}>
                  {question}
                </SuggestionPill>
              ))}
            </SuggestionColumn>

            <ChatInputRow>
              <ChatInputField>Ask AI agent a question</ChatInputField>
              <SendButton type="button">Send</SendButton>
            </ChatInputRow>
          </ChatArea>

          <ModalFooter>
            <FooterAnchor href="#" onClick={(e) => e.preventDefault()}>
              Manage AI agent
              <NewWindowIcon />
            </FooterAnchor>
            <PillButtonOutline type="button" onClick={close}>
              Done
            </PillButtonOutline>
          </ModalFooter>
        </>
      )}
    </ModalShell>
  );
}

/* ---------------------- Connect external email modal ---------------------- */
/* Figma 767:31210 — provider picker for linking a support inbox. */

const ConnectEmailBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding: 40px 40px 0;
`;

const ConnectEmailIntro = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ProviderSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 32px;
`;

const ProviderLegend = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

const ProviderCard = styled.div`
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 20px;
  background: ${palette.grey[100]};
  border-radius: 4px;
`;

const ProviderCardMain = styled.div`
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

const ProviderLogo = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;

  img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
  }
`;

const GmailCheckboxWrap = styled.div`
  padding-left: 28px;
`;

export function ConnectExternalEmailModal({ onClose }) {
  const [provider, setProvider] = useState('gmail');
  const [importRecent, setImportRecent] = useState(true);

  return (
    <ModalShell width={640} onClose={onClose} labelledBy="connect-email-title">
      {(close) => (
        <>
          <CloseButton type="button" aria-label="Close" onClick={close}>
            <XIcon />
          </CloseButton>

          <ConnectEmailBody>
            <ConnectEmailIntro>
              <ModalTitle id="connect-email-title">
                Connect your support email to see what Zendesk is really like
              </ModalTitle>
              <ModalSubtext>
                This won&rsquo;t disrupt your existing systems or workflows. And if you
                decide Zendesk isn&rsquo;t for you, your data will be securely deleted.
              </ModalSubtext>
            </ConnectEmailIntro>

            <ProviderSection>
              <ProviderLegend>Choose your support email provider</ProviderLegend>

              <ProviderCard>
                <ProviderCardMain>
                  <Field>
                    <Radio
                      name="email-provider"
                      checked={provider === 'gmail'}
                      onChange={() => setProvider('gmail')}
                    >
                      <Label>Gmail</Label>
                    </Radio>
                  </Field>
                  {provider === 'gmail' && (
                    <GmailCheckboxWrap>
                      <Field>
                        <Checkbox
                          checked={importRecent}
                          onChange={(event) => setImportRecent(event.target.checked)}
                        >
                          <Label>Create tickets from last 50 emails</Label>
                        </Checkbox>
                      </Field>
                    </GmailCheckboxWrap>
                  )}
                </ProviderCardMain>
                <ProviderLogo>
                  <img src={gmailProviderIcon} alt="" />
                </ProviderLogo>
              </ProviderCard>

              <ProviderCard>
                <ProviderCardMain>
                  <Field>
                    <Radio
                      name="email-provider"
                      checked={provider === 'exchange'}
                      onChange={() => setProvider('exchange')}
                    >
                      <Label>Microsoft Exchange</Label>
                    </Radio>
                  </Field>
                </ProviderCardMain>
                <ProviderLogo>
                  <img src={microsoftProviderIcon} alt="" />
                </ProviderLogo>
              </ProviderCard>

              <ProviderCard>
                <ProviderCardMain>
                  <Field>
                    <Radio
                      name="email-provider"
                      checked={provider === 'other'}
                      onChange={() => setProvider('other')}
                    >
                      <Label>Another email</Label>
                      <Hint>
                        Other email providers connect in a different way. You&rsquo;ll see
                        those steps later.
                      </Hint>
                    </Radio>
                  </Field>
                </ProviderCardMain>
              </ProviderCard>
            </ProviderSection>
          </ConnectEmailBody>

          <ModalFooter>
            <ModalBasicPill type="button" onClick={close}>
              Close
            </ModalBasicPill>
            <ModalPrimaryPill type="button" onClick={close}>
              Next
            </ModalPrimaryPill>
          </ModalFooter>
        </>
      )}
    </ModalShell>
  );
}

/* ----------------------------- Invite team modal ----------------------------- */
/* Figma 767:31243 — email invite with role picker. */

const InviteTeamBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 40px;
`;

const InviteFormGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 166px;
  gap: 28px 16px;
  align-items: start;
  width: 100%;
  max-width: 516px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const InviteFieldCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

const RoleLabelRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InviteInput = styled.input`
  box-sizing: border-box;
  width: 100%;
  height: 32px;
  padding: 6px 12px;
  border: 1px solid #d8dcde;
  border-radius: 4px;
  background: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};

  &:focus {
    outline: 2px solid rgba(31, 115, 183, 0.4);
    outline-offset: 1px;
  }
`;

const RoleSelect = styled.select`
  box-sizing: border-box;
  width: 100%;
  height: 32px;
  padding: 6px 28px 6px 12px;
  border: 1px solid #d8dcde;
  border-radius: 4px;
  background: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%2368737d' d='M4.5 6.5 8 10l3.5-3.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;

  &:focus {
    outline: 2px solid rgba(31, 115, 183, 0.4);
    outline-offset: 1px;
  }
`;

const AddInviteLink = styled.button`
  grid-column: 1;
  justify-self: start;
  margin: 0;
  padding: 0;
  border: none;
  background: none;
  color: #1f73b7;
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const InviteFieldLabel = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

export function InviteTeamModal({ onClose }) {
  return (
    <ModalShell width={640} onClose={onClose} labelledBy="invite-team-title">
      {(close) => (
        <>
          <CloseButton type="button" aria-label="Close" onClick={close}>
            <XIcon />
          </CloseButton>

          <InviteTeamBody>
            <ConnectEmailIntro>
              <ModalTitle id="invite-team-title">
                Invite people to join the AI experience
              </ModalTitle>
              <ModalSubtext>
                Your team works hand-in-hand with AI to deliver fast, accurate, and
                personal service to customers. Invite them now.
              </ModalSubtext>
            </ConnectEmailIntro>

            <InviteFormGrid>
              <InviteFieldCol>
                <InviteFieldLabel>Send an email invite</InviteFieldLabel>
                <InviteInput type="email" aria-label="Send an email invite" />
              </InviteFieldCol>

              <InviteFieldCol>
                <RoleLabelRow>
                  <InviteFieldLabel>Give them a role</InviteFieldLabel>
                  <InfoStrokeIcon aria-hidden="true" width={16} height={16} />
                </RoleLabelRow>
                <RoleSelect defaultValue="admin" aria-label="Give them a role">
                  <option value="admin">Admin</option>
                  <option value="agent">Agent</option>
                </RoleSelect>
              </InviteFieldCol>

              <AddInviteLink type="button">+ Add</AddInviteLink>
            </InviteFormGrid>
          </InviteTeamBody>

          <ModalFooter>
            <ModalBasicPill type="button" onClick={close}>
              Close
            </ModalBasicPill>
            <ModalPrimaryPill type="button" onClick={close}>
              Invite
            </ModalPrimaryPill>
          </ModalFooter>
        </>
      )}
    </ModalShell>
  );
}

/* ----------------------------- Add knowledge modal ----------------------------- */
/* Source picker shown from the "Add knowledge" button in KnowledgeExpandedCard
   (Figma node 621:42347). A plain modal: opens/closes normally with no reveal
   side effects. */

const knowledgeCardText = {
  primary: '#191919', // Text_Primary_onLight_gray900
  desc: '#797979', // Text_Tertiary_onLight_gray_400
};

const AddKnowledgeBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding: 40px;
  overflow-y: auto;

  @media (max-width: 520px) {
    gap: 24px;
    padding: 24px;
  }
`;

const AddKnowledgeHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 32px;
`;

const AddKnowledgeTitle = styled.p`
  margin: 0;
  font-size: 22px;
  line-height: 28px;
  font-weight: 600;
  letter-spacing: 0.352px;
  color: ${tokens.titleFg};
`;

const KnowledgeCardGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 24px;
  width: 100%;
`;

const KnowledgeCard = styled.button`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1 1 220px;
  min-width: 220px;
  max-width: 264px;
  padding: 20px;
  border: 1px solid ${tokens.cardBorder};
  border-radius: 8px;
  background: ${palette.white};
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;

  &:hover {
    border-color: #b7bcc0;
    box-shadow: 0 2px 6px rgba(10, 13, 14, 0.1);
    background: #fcfcfc;
  }

  /* The 220px min-width would overflow a phone-width dialog; let cards go
     full-width single-column below the two-up tablet range. */
  @media (max-width: 520px) {
    flex-basis: 100%;
    min-width: 0;
    max-width: none;
  }
`;

const KnowledgeCardIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  height: 40px;

  img {
    width: 40px;
    height: 40px;
    object-fit: contain;
  }

  svg {
    width: 34px;
    height: 34px;
    color: ${tokens.titleFg};
  }
`;

const KnowledgeCardTextBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
`;

const KnowledgeCardTitle = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: ${knowledgeCardText.primary};
`;

const KnowledgeCardDesc = styled.p`
  margin: 0;
  height: 32px;
  overflow: hidden;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: ${knowledgeCardText.desc};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const AddKnowledgeFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  flex-shrink: 0;
  padding: 10px 40px;
  min-height: 61px;
  box-sizing: border-box;
  background: ${palette.white};
  border-top: 1px solid #e8eaec;

  @media (max-width: 520px) {
    padding: 10px 20px;
  }
`;

const AddKnowledgeFooterRight = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;

const KnowledgePillBase = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  border-radius: 99px;
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
`;

const KnowledgeBasicPill = styled(KnowledgePillBase)`
  border: none;
  background: transparent;
  color: ${tokens.emphasisFg};

  &:hover {
    background: rgba(100, 104, 100, 0.08);
  }
`;

const KnowledgePrimaryPill = styled(KnowledgePillBase)`
  border: none;
  background: ${tokens.emphasisFg};
  color: ${palette.white};

  &:hover {
    opacity: 0.9;
  }
`;

const knowledgeSourceCards = [
  {
    id: 'help-center',
    title: 'Help center article',
    desc: 'Search forms, contacts, files, folders, images, videos, audios',
    icon: 'file',
  },
  {
    id: 'web-crawler',
    title: 'Web crawler',
    desc: 'Search content from websites.',
    img: webCrawlerIcon,
  },
  {
    id: 'google-drive',
    title: 'Google Drive',
    desc: 'Search forms, contacts, files, folders, images, videos, audios',
    img: googleDriveIcon,
  },
  {
    id: 'confluence',
    title: 'Confluence',
    desc: 'Search pages, spaces, blogs',
    img: confluenceIcon,
  },
  {
    id: 'sharepoint',
    title: 'Sharepoint',
    desc: 'Search sites, pages, files, libraries',
    img: sharepointIcon,
  },
  {
    id: 'box',
    title: 'Box',
    desc: 'Search notes, files, folders, images, videos, audios',
    img: boxIcon,
  },
];

export function AddKnowledgeModal({ onClose }) {
  return (
    <ModalShell width={934} onClose={onClose} labelledBy="add-knowledge-title">
      {(close) => (
        <>
          <CloseButton type="button" aria-label="Close" onClick={close}>
            <XIcon />
          </CloseButton>

          <AddKnowledgeBody>
            <AddKnowledgeHeader>
              <AddKnowledgeTitle id="add-knowledge-title">Add knowledge</AddKnowledgeTitle>
              <ModalSubtext>
                The more knowledge, the smarter your AI agent and team.
              </ModalSubtext>
            </AddKnowledgeHeader>

            <KnowledgeCardGrid>
              {knowledgeSourceCards.map((card) => (
                <KnowledgeCard key={card.id} type="button">
                  <KnowledgeCardIcon>
                    {card.icon === 'file' ? (
                      <FileDocumentIcon aria-hidden="true" />
                    ) : (
                      <img src={card.img} alt="" />
                    )}
                  </KnowledgeCardIcon>
                  <KnowledgeCardTextBlock>
                    <KnowledgeCardTitle>{card.title}</KnowledgeCardTitle>
                    <KnowledgeCardDesc>{card.desc}</KnowledgeCardDesc>
                  </KnowledgeCardTextBlock>
                </KnowledgeCard>
              ))}
            </KnowledgeCardGrid>
          </AddKnowledgeBody>

          <AddKnowledgeFooter>
            <KnowledgeBasicPill type="button" onClick={close}>
              Cancel
            </KnowledgeBasicPill>
            <AddKnowledgeFooterRight>
              <FooterAnchor href="#" onClick={(e) => e.preventDefault()}>
                See all knowledge options
                <NewWindowIcon />
              </FooterAnchor>
              <KnowledgePrimaryPill type="button" onClick={close}>
                Next
              </KnowledgePrimaryPill>
            </AddKnowledgeFooterRight>
          </AddKnowledgeFooter>
        </>
      )}
    </ModalShell>
  );
}

/* ------------------------- Welcome agent (post-load) ------------------------ */
/* Shown after the Trial Welcome loader finishes (Figma node 784:18467). Same
   chat surface as AskAgentModal, with a setup-focused header and footer.
   Clicking "Customize tone and voice" expands the dialog and slides in a
   left-side personality/tone panel (Figma node 1072:138265). */

const WELCOME_WIDTH = 544; // collapsed chat-only width
const CUSTOMIZE_PANEL_WIDTH = 433; // Figma left-container width (1072:138267)
const WELCOME_PREVIEW_WIDTH = 433; // Figma right preview pane (1072:138397)
const WELCOME_EXPANDED_WIDTH = CUSTOMIZE_PANEL_WIDTH + WELCOME_PREVIEW_WIDTH; // 866
const EXPAND_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';
// On completion the dialog widens to a launchpad-card size and shows the "done"
// card (801:27494); after this hold it "drops" into the launchpad as the top
// section (ModalShell's exit fade hands off to the section's drop-in).
const WELCOME_DONE_WIDTH = 1000;
const WELCOME_MORPH_MS = 620;

/* Confetti burst for the personalized agent reveal. Pure CSS — no asset
   dependency. Disabled under prefers-reduced-motion. */
const confettiFall = keyframes`
  0% {
    opacity: 1;
    transform: translate3d(0, -12px, 0) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--dx), 420px, 0) rotate(var(--rot));
  }
`;

const ConfettiLayer = styled.div`
  pointer-events: none;
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  border-radius: inherit;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

const ConfettiPiece = styled.span`
  position: absolute;
  top: -8px;
  left: ${({ $left }) => $left}%;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => Math.round($size * 0.55)}px;
  border-radius: ${({ $round }) => ($round ? '50%' : '2px')};
  background: ${({ $color }) => $color};
  --dx: ${({ $dx }) => $dx}px;
  --rot: ${({ $rot }) => $rot}deg;
  animation: ${confettiFall} ${({ $duration }) => $duration}ms cubic-bezier(0.22, 0.61, 0.36, 1)
    ${({ $delay }) => $delay}ms both;
`;

const CONFETTI_COLORS = ['#037f52', '#1f73b7', '#8d59b1', '#d93f4c', '#f5c518', '#2f3130'];

function WelcomeConfetti() {
  const pieces = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => ({
      id: i,
      left: (i * 17 + 7) % 100,
      size: 6 + (i % 5),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: (i % 8) * 40,
      duration: 1400 + (i % 6) * 180,
      dx: ((i % 9) - 4) * 18,
      rot: (i % 2 === 0 ? 1 : -1) * (180 + (i % 5) * 40),
      round: i % 3 === 0,
    }));
  }, []);

  return (
    <ConfettiLayer aria-hidden="true">
      {pieces.map((p) => (
        <ConfettiPiece
          key={p.id}
          $left={p.left}
          $size={p.size}
          $color={p.color}
          $delay={p.delay}
          $duration={p.duration}
          $dx={p.dx}
          $rot={p.rot}
          $round={p.round}
        />
      ))}
    </ConfettiLayer>
  );
}

/* Crossfades the completed "done" card in as the modal morphs (paired with the
   dialog's width transition). No motion under reduced-motion preference. */
const morphFadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const MorphFade = styled.div`
  width: 100%;
  animation: ${morphFadeIn} 0.32s ${EXPAND_EASING} both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/* Horizontal row that holds the left customize panel + the chat column. The
   chat column is a stable subtree so its bubble/question animations only run
   once on open, never when the panel expands. */
const WelcomeBody = styled.div`
  display: flex;
  flex: 1 1 auto;
  min-height: 0;

  /* The customize panel (473) + chat (544) can't fit a capped dialog below
     ~1065px, so stack the panel above the chat as a single column. */
  @media (max-width: 1024px) {
    flex-direction: column;
  }
`;

/* Left personality panel. Its width animates 0 -> 433 in lockstep with the
   dialog width (which also grows by 433), so the chat column keeps a constant
   544px and never reflows during the transition. */
const CustomizePanel = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;
  width: ${({ $open }) => ($open ? CUSTOMIZE_PANEL_WIDTH : 0)}px;
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  transform: translateX(${({ $open }) => ($open ? '0' : '-8px')});
  background: ${palette.white};
  border-right: 1px solid ${tokens.subtleBorder};
  transition: width 0.44s ${EXPAND_EASING}, opacity 0.32s ${EXPAND_EASING},
    transform 0.44s ${EXPAND_EASING};

  /* Stacked layout: the panel spans full width above the chat and simply
     shows/hides (the width animation is a desktop side-by-side affordance). */
  @media (max-width: 1024px) {
    width: 100%;
    transform: none;
    border-right: none;
    border-bottom: ${({ $open }) =>
      $open ? `1px solid ${tokens.subtleBorder}` : 'none'};
    display: ${({ $open }) => ($open ? 'flex' : 'none')};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: none;
  }
`;

/* Fixed-width inner wrapper: content is laid out at the final 433px width so
   text never reflows while the panel's outer width animates open. */
const CustomizePanelScroll = styled.div`
  box-sizing: border-box;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 40px;
  min-height: 0;
  width: ${CUSTOMIZE_PANEL_WIDTH}px;
  padding: 40px;
  overflow-y: auto;

  @media (max-width: 1024px) {
    width: 100%;
    overflow-y: visible;
  }

  @media (max-width: 480px) {
    padding: 20px 24px;
  }
`;

const CustomizeHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const CustomizeSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const CustomizeSectionTitle = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

/* Groups the name field + conversation-style block; Figma spaces these at 20px. */
const CustomizeGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const CustomizePanelFooter = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: flex-end;
  padding: 20px;
  border-top: 1px solid ${tokens.subtleBorder};
  background: ${palette.white};
`;

const CustomizeField = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap || 8}px;
`;

const FieldLabel = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

const NameInput = styled.div`
  display: flex;
  align-items: center;
  width: 304px;
  max-width: 100%;
  padding: 10px 12px;
  border: 1px solid #b7b7b3;
  border-radius: 8px;
  background: ${palette.white};
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

const PersonaList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const PersonaCard = styled.div`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 20px;
  min-height: 64px;
  padding: 16px 20px;
  border: 1px solid ${tokens.subtleBorder};
  border-radius: 12px;
  background: ${palette.white};
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.04);
`;

/* Real 24px bot tile exported from Figma. Fixed 24×24 box keeps every row's tile
   aligned; the Professional bow-tie (which extends a few px below the tile in the
   frame) is allowed to overflow rather than being clipped or squished. */
const PersonaIconBox = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 24px;
  height: 24px;
`;

const PersonaIconImg = styled.img`
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  width: 24px;
  height: auto;
`;

const PersonaLabel = styled.div`
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
`;

const PersonaTitle = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.titleFg};
`;

const PersonaSub = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: ${tokens.titleFg};
`;

/* Selected toggle — Figma I787:15478;...;55419: h32, px12/py8, gap8, radius99,
   12/16 Semibold on #2f3130, 16px start icon. border-box so the fixed 32px
   height includes padding (no global border-box reset exists in this app). */
const PersonaSelectedPill = styled.span`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-shrink: 0;
  height: 32px;
  padding: 8px 12px;
  border-radius: 99px;
  background: ${tokens.emphasisFg};
  color: ${palette.white};
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  letter-spacing: -0.0004px;

  svg {
    width: 16px;
    height: 16px;
  }
`;

/* Unselected "Select" button — same box as above but outline (border #999b97). */
const PersonaSelectPill = styled.button`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-shrink: 0;
  height: 32px;
  padding: 8px 12px;
  border: 1px solid ${tokens.buttonBorder};
  border-radius: 99px;
  background: transparent;
  color: ${tokens.emphasisFg};
  font-family: inherit;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  letter-spacing: -0.0004px;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: rgba(100, 104, 100, 0.08);
  }
`;

const WelcomeAskHeader = styled(AskHeader)`
  gap: 4px;
`;

const welcomeBubbleIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(28px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const welcomeComposerIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const WelcomeAgentMessageRow = styled(AgentMessageRow)`
  animation: ${welcomeBubbleIn} 0.48s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: ${BUBBLE_DELAY_MS}ms;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const WelcomeComposerBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: ${welcomeComposerIn} 0.4s ${EXPAND_EASING} both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const WelcomeChatColumn = styled.div`
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
  width: ${({ $expanded }) => ($expanded ? WELCOME_PREVIEW_WIDTH : WELCOME_WIDTH)}px;
  transition: width 0.44s ${EXPAND_EASING};

  @media (max-width: 1024px) {
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const PreviewColumn = styled.div`
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
  background: ${tokens.blueBg};
  min-height: 560px;
`;

const PreviewTagWrap = styled.div`
  padding: 40px 24px 0;
`;

const PreviewTag = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  padding: 2px 8px;
  border-radius: 99px;
  background: #4c67d3;
  color: ${palette.white};
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  letter-spacing: -0.0004px;
  box-shadow: 0 4px 4px rgba(10, 13, 14, 0.16);
`;

const PreviewChatArea = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 20px;
  padding: 32px 72px;
  min-height: 0;
  overflow-y: auto;

  @media (max-width: 520px) {
    padding: 20px 24px;
  }
`;

const WelcomeChatArea = styled(ChatArea)`
  padding: 32px 72px;
  min-height: ${({ $compact }) => ($compact ? 200 : 380)}px;
  transition: min-height 0.44s ${EXPAND_EASING};

  @media (max-width: 520px) {
    min-height: ${({ $compact }) => ($compact ? 160 : 280)}px;
    padding: 16px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const WelcomeSubtext = styled(ModalSubtext)`
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: translateY(${({ $visible }) => ($visible ? '0' : '6px')});
  transition: opacity 0.32s ${EXPAND_EASING}, transform 0.32s ${EXPAND_EASING};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: none;
  }
`;

const ChatRevealExpand = styled.div`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? '1fr' : '0fr')};
  transition: grid-template-rows 0.36s ${EXPAND_EASING};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const ChatRevealInner = styled.div`
  overflow: hidden;
  min-height: 0;
`;

const WelcomeChatSpacer = styled.div`
  flex: 1 1 auto;
  min-height: 12px;
`;

const WelcomeSuggestionsWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 8px;
`;

const WelcomeSuggestionPill = styled(SuggestionPill)`
  animation-delay: ${({ $index }) => $index * QUESTION_STAGGER_MS}ms;
`;

const WELCOME_SUBTEXT_DELAY_MS = 520;
const WELCOME_COMPOSER_DELAY_MS = BUBBLE_DELAY_MS + 480 + 80;

const personas = [
  {
    id: 'professional',
    title: 'Professional',
    sub: 'Polite and direct',
    img: professionalBot,
  },
  {
    id: 'enthusiastic',
    title: 'Enthusiastic',
    sub: 'Upbeat and friendly',
    img: enthusiasticBot,
  },
  { id: 'informal', title: 'Informal', sub: 'Casual and friendly', img: friendlyBot },
];

export function WelcomeAgentModal({
  onClose,
  onComplete,
  cardRef,
  doneCard: DoneCard,
  doneWidth,
  profile,
}) {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState('professional');
  const [showSubtext, setShowSubtext] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [showConfetti, setShowConfetti] = useState(true);
  // Once true, the modal content morphs into the "done" card (801:27494). After
  // a short hold we hand off to App's FLIP flight (onComplete): the same card
  // travels from this overlay into the launchpad's first slot. We do NOT run
  // ModalShell's close here — App unmounts the modal at the flight's start frame
  // so the moving clone takes over seamlessly.
  const [completed, setCompleted] = useState(false);
  const completeTimerRef = useRef(0);

  const questions = profile?.suggestedQuestions?.length
    ? profile.suggestedQuestions
    : suggestedQuestions;
  const agentLabel = profile?.agentName || 'AI agent';
  const agentGreeting =
    profile?.agentGreeting ||
    'Hi there. Got a question? I\u2019m here to help.';
  const hostHint = profile?.host || 'your website';
  const subtext = `We gave it starting info from ${hostHint}. Ask it a question!`;

  useEffect(() => () => window.clearTimeout(completeTimerRef.current), []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setShowConfetti(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setShowConfetti(false), 2600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (completed) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setShowSubtext(true);
      setShowComposer(true);
      return undefined;
    }

    setShowSubtext(false);
    setShowComposer(false);

    const timers = [
      window.setTimeout(() => setShowSubtext(true), WELCOME_SUBTEXT_DELAY_MS),
      window.setTimeout(() => setShowComposer(true), WELCOME_COMPOSER_DELAY_MS),
    ];

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [completed]);

  const dialogWidth = completed
    ? (doneWidth ?? WELCOME_DONE_WIDTH)
    : customizeOpen
      ? WELCOME_EXPANDED_WIDTH
      : WELCOME_WIDTH;

  const titleId = customizeOpen ? 'welcome-agent-customize-title' : 'welcome-agent-title';

  return (
    <ModalShell
      width={dialogWidth}
      onClose={onClose}
      labelledBy={titleId}
      instantOverlay
      slowEnter
    >
      {(close) => {
        // "I'm done for now": morph to the done card, hold, then hand off to the
        // shared-element flight (onComplete). cardRef lets App measure this
        // card's rect as the flight's SOURCE.
        const handleComplete = () => {
          setCompleted((prev) => {
            if (prev) return prev;
            completeTimerRef.current = window.setTimeout(
              () => onComplete?.(),
              WELCOME_MORPH_MS,
            );
            return true;
          });
        };

        if (completed) {
          return (
            <MorphFade ref={cardRef}>
              {DoneCard ? <DoneCard /> : null}
            </MorphFade>
          );
        }

        return (
        <>
          {showConfetti ? <WelcomeConfetti /> : null}

          <CloseButton type="button" aria-label="Close" onClick={close}>
            <XIcon />
          </CloseButton>

          <WelcomeBody>
            <CustomizePanel $open={customizeOpen} aria-hidden={!customizeOpen}>
              <CustomizePanelScroll>
                <CustomizeHeader>
                  <ModalTitle id="welcome-agent-customize-title">
                    Start with AI taking the easy questions
                  </ModalTitle>
                  <ModalSubtext>
                    {subtext} You can edit anytime.
                  </ModalSubtext>
                </CustomizeHeader>

                <CustomizeSection>
                  <CustomizeSectionTitle>Customize tone and voice</CustomizeSectionTitle>

                  <CustomizeGroup>
                    <CustomizeField>
                      <FieldLabel>AI agent name</FieldLabel>
                      <NameInput>{agentLabel}</NameInput>
                    </CustomizeField>

                    <CustomizeField $gap={12}>
                      <FieldLabel>Conversation style</FieldLabel>
                      <PersonaList>
                        {personas.map((persona) => (
                          <PersonaCard key={persona.id}>
                            <PersonaIconBox aria-hidden="true">
                              <PersonaIconImg src={persona.img} alt="" />
                            </PersonaIconBox>
                            <PersonaLabel>
                              <PersonaTitle>{persona.title}</PersonaTitle>
                              {persona.sub && <PersonaSub>{persona.sub}</PersonaSub>}
                            </PersonaLabel>
                            {selectedPersona === persona.id ? (
                              <PersonaSelectedPill>
                                <CheckIcon aria-hidden="true" />
                                Selected
                              </PersonaSelectedPill>
                            ) : (
                              <PersonaSelectPill
                                type="button"
                                onClick={() => setSelectedPersona(persona.id)}
                              >
                                Select
                              </PersonaSelectPill>
                            )}
                          </PersonaCard>
                        ))}
                      </PersonaList>
                    </CustomizeField>
                  </CustomizeGroup>
                </CustomizeSection>
              </CustomizePanelScroll>

              <CustomizePanelFooter>
                <PillButtonOutline type="button" onClick={handleComplete}>
                  I&rsquo;m done for now
                </PillButtonOutline>
              </CustomizePanelFooter>
            </CustomizePanel>

            <WelcomeChatColumn $expanded={customizeOpen}>
              {customizeOpen ? (
                <PreviewColumn>
                  <PreviewTagWrap>
                    <PreviewTag>Ask your AI agent questions</PreviewTag>
                  </PreviewTagWrap>

                  <PreviewChatArea>
                    <WelcomeAgentMessageRow>
                      <AgentAvatar aria-hidden="true" />
                      <AgentMessageContent>
                        <AgentLabel>{agentLabel}</AgentLabel>
                        <AgentBubble>{agentGreeting}</AgentBubble>
                      </AgentMessageContent>
                    </WelcomeAgentMessageRow>

                    <WelcomeChatSpacer aria-hidden="true" />

                    <ChatRevealExpand $open={showComposer}>
                      <ChatRevealInner>
                        <WelcomeComposerBlock>
                          <WelcomeSuggestionsWrap>
                            {questions.map((question, i) => (
                              <WelcomeSuggestionPill key={question} type="button" $index={i}>
                                {question}
                              </WelcomeSuggestionPill>
                            ))}
                          </WelcomeSuggestionsWrap>
                          <ChatInputRow>
                            <ChatInputField>Ask AI agent a question</ChatInputField>
                            <SendButton type="button">Send</SendButton>
                          </ChatInputRow>
                        </WelcomeComposerBlock>
                      </ChatRevealInner>
                    </ChatRevealExpand>
                  </PreviewChatArea>
                </PreviewColumn>
              ) : (
                <>
                  <WelcomeAskHeader>
                    <ModalTitle id="welcome-agent-title">
                      Your agent is ready
                    </ModalTitle>
                    <WelcomeSubtext $visible={showSubtext} aria-hidden={!showSubtext}>
                      {subtext}
                    </WelcomeSubtext>
                  </WelcomeAskHeader>

                  <WelcomeChatArea $compact={!showComposer}>
                    <WelcomeAgentMessageRow>
                      <AgentAvatar aria-hidden="true" />
                      <AgentMessageContent>
                        <AgentLabel>{agentLabel}</AgentLabel>
                        <AgentBubble>{agentGreeting}</AgentBubble>
                      </AgentMessageContent>
                    </WelcomeAgentMessageRow>

                    <WelcomeChatSpacer aria-hidden="true" />

                    <ChatRevealExpand $open={showComposer}>
                      <ChatRevealInner>
                        <WelcomeComposerBlock>
                          <WelcomeSuggestionsWrap>
                            {questions.map((question, i) => (
                              <WelcomeSuggestionPill key={question} type="button" $index={i}>
                                {question}
                              </WelcomeSuggestionPill>
                            ))}
                          </WelcomeSuggestionsWrap>
                          <ChatInputRow>
                            <ChatInputField>Ask AI agent a question</ChatInputField>
                            <SendButton type="button">Send</SendButton>
                          </ChatInputRow>
                        </WelcomeComposerBlock>
                      </ChatRevealInner>
                    </ChatRevealExpand>
                  </WelcomeChatArea>
                </>
              )}
            </WelcomeChatColumn>
          </WelcomeBody>

          {!customizeOpen && (
            <ModalFooter>
              <FooterAnchor
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setCustomizeOpen(true);
                }}
              >
                Customize tone and voice
              </FooterAnchor>
              <PillButtonOutline type="button" onClick={handleComplete}>
                I&rsquo;m done for now
              </PillButtonOutline>
            </ModalFooter>
          )}
        </>
        );
      }}
    </ModalShell>
  );
}

/* -------------------------- Completion "Nice work" -------------------------- */
/* Figma 812:28027 — the celebration modal shown once every launchpad section is
   done. Left: heading + subtitle + a green check list of the completed areas.
   Right: the exported product illustration (bleeds off the right edge). Footer:
   a single "Keep going" pill that advances to the plan comparison modal. */

const CompletionGreen = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  min-height: 460px;
  background: #eff9e6;
  overflow: hidden;

  @media (max-width: 900px) {
    min-height: 0;
  }
`;

const CompletionLeft = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 32px;
  flex-shrink: 0;
  width: 410px;
  max-width: 100%;
  padding: 48px 40px;

  @media (max-width: 900px) {
    width: 100%;
    padding: 40px 32px;
  }
`;

const CompletionArt = styled.div`
  position: absolute;
  top: 52px;
  left: 424px;
  right: 0;
  bottom: 0;

  @media (max-width: 900px) {
    display: none;
  }
`;

const CompletionArtCard = styled.div`
  position: absolute;
  top: 12px;
  left: 12px;
  right: -48px;
  bottom: -40px;
  background: rgba(109, 171, 44, 0.1);
  border-radius: 28px;
  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.08);
`;

const CompletionArtImg = styled.img`
  position: absolute;
  top: 14px;
  left: 8px;
  width: 620px;
  height: auto;
  display: block;
`;

const CompletionChecklist = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const CompletionItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 11px;
`;

const CompletionCheck = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border-radius: 100px;
  background: ${tokens.successBg};
  color: ${palette.white};

  svg {
    width: 12px;
    height: 12px;
  }
`;

const CompletionItemLabel = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.emphasisFg};
`;

const PrimaryPillButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 10px 16px;
  border: none;
  border-radius: 99px;
  background: ${tokens.emphasisFg};
  color: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: #1f2120;
  }
`;

const completionItems = ['AI agent', 'Knowledge', 'Copilot', 'Customers', 'Added team'];

export function CompletionModal({ onKeepGoing, onClose }) {
  return (
    <ModalShell width={940} onClose={onClose} labelledBy="completion-title">
      {() => (
        <>
          <CompletionGreen>
            <CompletionLeft>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <ModalTitle id="completion-title">
                  Nice work! This is just the beginning
                </ModalTitle>
                <ModalSubtext>Keep exploring what Zendesk can do for you.</ModalSubtext>
              </div>
              <CompletionChecklist>
                {completionItems.map((label) => (
                  <CompletionItem key={label}>
                    <CompletionCheck>
                      <CheckIcon />
                    </CompletionCheck>
                    <CompletionItemLabel>{label}</CompletionItemLabel>
                  </CompletionItem>
                ))}
              </CompletionChecklist>
            </CompletionLeft>

            <CompletionArt aria-hidden="true">
              <CompletionArtCard />
              <CompletionArtImg src={completionIllustration} alt="" />
            </CompletionArt>
          </CompletionGreen>

          <ModalFooter style={{ justifyContent: 'flex-end' }}>
            <PrimaryPillButton type="button" onClick={onKeepGoing}>
              Keep going
            </PrimaryPillButton>
          </ModalFooter>
        </>
      )}
    </ModalShell>
  );
}

/* ----------------------- V4 completion success modal ------------------------ */
/* Figma 991:77680 — shown when all V4 trial tasks are done. Heading + product
   illustration on green; footer offers plan comparison or post-trial explore. */

const V4CompletionLeft = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
  width: 370px;
  max-width: 100%;
  padding: 48px 40px;

  p {
    max-width: 100%;
    white-space: normal;
    overflow-wrap: break-word;
    text-wrap: balance;
  }

  @media (max-width: 900px) {
    width: auto;
    align-items: center;
    text-align: center;
    padding: 32px 24px;
  }

  @media (max-width: 480px) {
    padding: 24px 20px;
  }
`;

const CompletionLogo = styled.span`
  display: inline-flex;
  color: #03363d;

  svg {
    width: 45px;
    height: 45px;
  }
`;

const CelebrateEmoji = styled.span`
  display: block;
  margin-top: 8px;
  font-size: 32px;
  line-height: 1;
`;

const CompletionIntro = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 8px;

  @media (max-width: 900px) {
    align-items: center;
  }
`;

const V4CompletionFooter = styled(ModalFooter)`
  justify-content: flex-end;
  gap: 12px;
  padding: 24px 40px;

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    justify-content: center;
    gap: 8px;
    padding: 16px;

    button {
      height: 40px;
      padding: 8px 12px;
      white-space: nowrap;
    }
  }
`;

const V4CompletionArtImg = styled.img`
  position: absolute;
  top: 20px;
  left: 10px;
  width: 596px;
  height: auto;
  display: block;

  @media (max-width: 900px) {
    position: relative;
    top: auto;
    left: auto;
    width: 100%;
    max-width: 480px;
  }
`;

export function V4CompletionModal({ onSeePlans, onKeepExploring, onClose }) {
  return (
    <ModalShell width={1020} onClose={onClose} labelledBy="v4-completion-title">
      {() => (
        <>
          <CompletionGreen>
            <V4CompletionLeft>
              <CompletionIntro>
                <CompletionLogo aria-hidden="true">
                  <ZendeskIcon />
                </CompletionLogo>
              </CompletionIntro>
              <ModalTitle id="v4-completion-title">
                You&apos;ve seen only some of what Zendesk can do{' '}
                <CelebrateEmoji role="img" aria-label="Celebrate">
                  🎉
                </CelebrateEmoji>
              </ModalTitle>
              <ModalSubtext>
                Now that you&apos;ve got the essentials down, see your plan options or keep
                exploring Zendesk.
              </ModalSubtext>
            </V4CompletionLeft>

            <CompletionArt aria-hidden="true">
              <CompletionArtCard />
              <V4CompletionArtImg src={v4CompletionIllustration} alt="" />
            </CompletionArt>
          </CompletionGreen>

          <V4CompletionFooter>
            <PillButtonOutline type="button" onClick={onSeePlans}>
              See plan options
            </PillButtonOutline>
            <PrimaryPillButton type="button" onClick={onKeepExploring}>
              Keep exploring Zendesk
            </PrimaryPillButton>
          </V4CompletionFooter>
        </>
      )}
    </ModalShell>
  );
}

/* ----------------------- Plan comparison / recommendation ----------------------- */
/* Figma 664:68580 — V2/V3 reach this from CompletionModal "Keep going". V4 opens
   it only via V4CompletionModal "See plan options". Three plan cards (the
   recommended one gets a blue border + "Popular" tag). "Not now" dismisses the
   flow and hands control back to show the launchpad skeleton. */

const RecoTop = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 24px 32px 20px;
  text-align: center;
`;

const RecoTitle = styled.p`
  margin: 0;
  font-size: 26px;
  line-height: 32px;
  font-weight: 600;
  letter-spacing: 0.354px;
  color: ${tokens.emphasisFg};
`;

const RecoSub = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.emphasisFg};
`;

const RecoPlans = styled.div`
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 16px;
  padding: 10px 32px 24px;

  @media (max-width: 760px) {
    flex-direction: column;
    align-items: stretch;
    padding: 10px 24px 24px;
  }
`;

const PlanCard = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1 1 0;
  min-width: 0;
  padding: 20px;
  border-radius: 8px;
  box-sizing: border-box;
  background: ${({ $recommended }) => ($recommended ? palette.white : '#f7f7f7')};
  border: ${({ $recommended }) =>
    $recommended ? '2px solid #406cc4' : '2px solid transparent'};
  box-shadow: ${({ $recommended }) =>
    $recommended ? '0 16px 12px rgba(10, 13, 14, 0.16)' : 'none'};
`;

const PlanTag = styled.div`
  position: absolute;
  top: -12px;
  left: 34px;
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  background: #e4eaf6;
  color: #1f335a;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  white-space: nowrap;
`;

const PlanName = styled.p`
  margin: 0;
  font-size: 22px;
  line-height: 28px;
  font-weight: 600;
  letter-spacing: 0.352px;
  color: ${tokens.emphasisFg};
`;

const PlanCostRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 8px;
`;

const PlanPrice = styled.span`
  font-size: 26px;
  line-height: 32px;
  letter-spacing: 0.354px;
  color: ${tokens.emphasisFg};
`;

const PlanPriceMeta = styled.div`
  font-size: 12px;
  line-height: 16px;
  color: ${tokens.emphasisFg};
`;

const PlanSelectButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 40px;
  margin-bottom: 8px;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: ${tokens.emphasisFg};
  color: ${palette.white};
  font-family: inherit;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: #1f2120;
  }
`;

const PlanDesc = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.emphasisFg};
`;

const PlanDivider = styled.div`
  height: 1px;
  width: 100%;
  background: #dcdcda;
`;

const PlanFeaturesTitle = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: -0.154px;
  color: ${tokens.emphasisFg};
`;

const PlanFeatures = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const PlanFeature = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: ${tokens.emphasisFg};
`;

const AiSticker = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  height: 20px;
  padding: 2px 4px;
  border: 1px solid ${tokens.emphasisFg};
  border-radius: 4px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  color: ${tokens.emphasisFg};

  svg {
    width: 12px;
    height: 12px;
  }
`;

const RecoBottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 0 32px 32px;
`;

const RecoNotNow = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 8px 12px;
  border: none;
  border-radius: 99px;
  background: transparent;
  color: ${tokens.emphasisFg};
  font-family: inherit;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: rgba(100, 104, 100, 0.08);
  }
`;

const recoPlans = [
  {
    name: 'Support Team',
    price: '$19',
    recommended: true,
    tag: 'Popular with similar businesses',
    desc: 'Get up and running fast with streamlined email support',
    featuresTitle: 'E-mail first support, plus:',
    features: [
      { text: 'Facebook and X' },
      { text: 'Customer details and conversation history' },
      { text: 'Contact form and Web Widget' },
    ],
  },
  {
    name: 'Suite Team',
    price: '$55',
    desc: 'Automate with AI across email, messaging and live chat, phone and social media',
    featuresTitle: 'Multi-channel support, plus:',
    features: [
      { text: 'AI agents', ai: true },
      { text: 'Customer and internal knowledge base' },
      { text: 'Google Analytics for help center' },
    ],
  },
  {
    name: 'Suite Growth',
    price: '$89',
    desc: 'Improve your support experience with customer feedback',
    featuresTitle: 'Multi-channel support, plus:',
    features: [
      { text: 'Service level agreements (SLA)' },
      { text: 'Customer satisfaction ratings (CSAT)' },
      { text: 'Light agents with limited access' },
    ],
  },
];

export function RecommendationModal({ onNotNow, onClose, brand = 'Joe\u2019s Coffee' }) {
  return (
    <ModalShell
      width={920}
      onClose={onClose}
      onComplete={onNotNow}
      instantOverlay
      labelledBy="reco-title"
    >
      {(close) => (
        <>
          <RecoTop>
            <RecoTitle id="reco-title">Compare plans for {brand}</RecoTitle>
            <RecoSub>
              We recommend Support Team based on your company size and trial usage.
            </RecoSub>
          </RecoTop>

          <RecoPlans>
            {recoPlans.map((plan) => (
              <PlanCard key={plan.name} $recommended={plan.recommended}>
                {plan.tag && <PlanTag>{plan.tag}</PlanTag>}
                <PlanName>{plan.name}</PlanName>
                <PlanCostRow>
                  <PlanPrice>{plan.price}</PlanPrice>
                  <PlanPriceMeta>
                    per agent / month
                    <br />
                    billed annually
                  </PlanPriceMeta>
                </PlanCostRow>
                <PlanSelectButton type="button">Select plan</PlanSelectButton>
                <PlanDesc>{plan.desc}</PlanDesc>
                <PlanDivider />
                <PlanFeaturesTitle>{plan.featuresTitle}</PlanFeaturesTitle>
                <PlanFeatures>
                  {plan.features.map((feature) => (
                    <PlanFeature key={feature.text}>
                      {feature.ai && (
                        <AiSticker>
                          <AiStickerIcon />
                          AI
                        </AiSticker>
                      )}
                      <span style={{ flex: '1 1 0', minWidth: 0 }}>{feature.text}</span>
                    </PlanFeature>
                  ))}
                </PlanFeatures>
              </PlanCard>
            ))}
          </RecoPlans>

          <RecoBottom>
            <FooterAnchor href="#" onClick={(e) => e.preventDefault()}>
              See all plans
            </FooterAnchor>
            <RecoNotNow type="button" onClick={() => close('complete')}>
              Not now
            </RecoNotNow>
          </RecoBottom>
        </>
      )}
    </ModalShell>
  );
}
