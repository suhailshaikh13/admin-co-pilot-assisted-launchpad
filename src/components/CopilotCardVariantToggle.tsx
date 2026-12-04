import styled from 'styled-components'

export type CardPresentationVariant = 'cards' | 'plain'

const Root = styled.aside`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
  padding: 10px 12px;
  border: 1px dashed #c4a35a;
  border-radius: 8px;
  background: #fffbeb;
  box-shadow: none;
`

const Header = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
`

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 4px;
  background: #7a5c16;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  line-height: 18px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #fffbeb;
`

const Title = styled.p`
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  color: #7a5c16;
`

const Hint = styled.p`
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 400;
  line-height: 15px;
  color: #8a6d2b;
`

const Options = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
`

const Option = styled.button<{ $active?: boolean }>`
  margin: 0;
  border: 1px solid ${({ $active }) => ($active ? '#7a5c16' : '#d6bd7a')};
  border-radius: 4px;
  padding: 4px 10px;
  cursor: pointer;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  line-height: 14px;
  color: ${({ $active }) => ($active ? '#fffbeb' : '#7a5c16')};
  background: ${({ $active }) => ($active ? '#7a5c16' : 'transparent')};

  &:hover {
    border-color: #7a5c16;
    background: ${({ $active }) => ($active ? '#7a5c16' : 'rgba(122, 92, 22, 0.08)')};
  }

  &:focus-visible {
    outline: 2px solid #7a5c16;
    outline-offset: 2px;
  }
`

interface CopilotCardVariantToggleProps {
  value: CardPresentationVariant
  onChange: (value: CardPresentationVariant) => void
}

/**
 * Prototype-only annotation chrome so reviewers can compare UI variants.
 * Intentionally styled unlike Copilot product UI.
 */
export default function CopilotCardVariantToggle({
  value,
  onChange,
}: CopilotCardVariantToggleProps) {
  return (
    <Root aria-label="Prototype UI variants">
      <Header>
        <Badge>Prototype only</Badge>
        <Title>UI variants</Title>
      </Header>
      <Hint>Not part of Copilot. Switch layouts for review.</Hint>
      <Options role="group" aria-label="Choose UI variant">
        <Option
          type="button"
          $active={value === 'cards'}
          aria-pressed={value === 'cards'}
          onClick={() => onChange('cards')}
        >
          Cards
        </Option>
        <Option
          type="button"
          $active={value === 'plain'}
          aria-pressed={value === 'plain'}
          onClick={() => onChange('plain')}
        >
          Plain
        </Option>
      </Options>
    </Root>
  )
}
