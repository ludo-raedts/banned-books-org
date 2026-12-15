'use client'

import { track } from '@vercel/analytics'
import type { ReactNode } from 'react'

// Click measurement for a server-rendered block: wraps children in a div that
// reports a Vercel Analytics custom event on any click inside it (capture phase,
// so it fires before navigation). Props must be flat primitives.
export default function TrackClick({
  event,
  props,
  className,
  children,
}: {
  event: string
  props?: Record<string, string | number>
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className} onClickCapture={() => track(event, props)}>
      {children}
    </div>
  )
}
