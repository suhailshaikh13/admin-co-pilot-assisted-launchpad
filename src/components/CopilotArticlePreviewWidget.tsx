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

const Body = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: #2f3130;
  white-space: pre-wrap;
`

interface CopilotArticlePreviewWidgetProps {
  article: HelpCenterArticle
}

export default function CopilotArticlePreviewWidget({ article }: CopilotArticlePreviewWidgetProps) {
  return (
    <CopilotPreviewCard title="Article" expandable="collapsible" collapsedMaxHeight={120}>
      <ArticleTitle>{article.title}</ArticleTitle>
      <Category>{article.category}</Category>
      <Body>{article.previewLines}</Body>
    </CopilotPreviewCard>
  )
}
