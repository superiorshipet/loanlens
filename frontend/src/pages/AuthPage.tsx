import type { ReactNode } from 'react'
import { PageBoundary } from './PageBoundary'

export default function AuthPage({ children }: { children: ReactNode }) {
  return <PageBoundary>{children}</PageBoundary>
}
