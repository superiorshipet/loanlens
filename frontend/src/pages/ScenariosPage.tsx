import type { ReactNode } from 'react'
import { PageBoundary } from './PageBoundary'

export default function ScenariosPage({ children }: { children: ReactNode }) {
  return <PageBoundary>{children}</PageBoundary>
}
