import type { ReactNode } from 'react'
import { PageBoundary } from './PageBoundary'

export default function AdminPage({ children }: { children: ReactNode }) {
  return <PageBoundary>{children}</PageBoundary>
}
