import Markdown from 'react-markdown'
import styled from 'styled-components'
import type { HelpCenterArticle } from '../launchpad/helpCenterArticles'
import CopilotPreviewCard from './CopilotPreviewCard'

const ArticleTitle = styled.p`
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
  color: #2f3130;
`

const Category = styled.p`
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 16px;
  color: #646864;
`

const Body = styled.div`
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;

  p {
    margin: 0 0 12px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  h2 {
    margin: 16px 0 8px;
    font-size: 14px;
    font-weight: 600;
    line-height: 20px;
    color: #2f3130;

    &:first-child {
      margin-top: 0;
    }
  }

  ul,
  ol {
    margin: 0 0 12px;
    padding-left: 20px;
  }

  li {
    margin-bottom: 4px;
  }

  strong {
    font-weight: 600;
  }
`

interface CopilotArticlePreviewWidgetProps {
  article: HelpCenterArticle
}

export default function CopilotArticlePreviewWidget({ article }: CopilotArticlePreviewWidgetProps) {
  return (
    <CopilotPreviewCard title="Article" expandable="collapsible" collapsedMaxHeight={160}>
      <ArticleTitle>{article.title}</ArticleTitle>
      <Category>{article.category}</Category>
      <Body>
        <Markdown>{article.body}</Markdown>
      </Body>
    </CopilotPreviewCard>
  )
}
