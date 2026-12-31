import type { ReactNode } from 'react'
import { PageBoundary } from './PageBoundary'

export default function MarketPage({ children }: { children: ReactNode }) {
  return <PageBoundary>{children}</PageBoundary>
}
