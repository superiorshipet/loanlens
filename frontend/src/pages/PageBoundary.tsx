import type { ReactNode } from 'react'

/**
 * A small page boundary keeps route-specific content isolated from the app
 * shell. The application owns state and actions; pages own their visual slot.
 */
export function PageBoundary({ children }: { children: ReactNode }) {
  return <div className="motion-safe:animate-arrive">{children}</div>
}
