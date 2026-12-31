import type { ReactNode } from 'react'
import { PageBoundary } from './PageBoundary'

export default function AnalysisPage({ children }: { children: ReactNode }) {
  return <PageBoundary>{children}</PageBoundary>
}
