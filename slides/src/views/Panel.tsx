import { Card, Typography } from '@jbcazaux/robe-ui'
import type { ReactNode } from 'react'
import { InlineText } from '../notion/Blocks.tsx'
import type { Tone } from './tone.ts'

interface PanelProps {
  tone?: Tone
  title?: string
  /** A number, in a colored circle before the title. */
  step?: number
  icon?: ReactNode
  className?: string
  children?: ReactNode
}

/** A Card in one of the color families of the design tokens. */
export function Panel({ tone, title, step, icon, className = '', children }: PanelProps) {
  return (
    <Card className={`panel ${tone ? `tone-${tone}` : ''} ${className}`}>
      {(step !== undefined || title) && (
        <div className="panel-title">
          {step !== undefined && <span className="step-number">{step}</span>}
          {icon}
          {title && (
            <Typography elementType="h2" variant="title" size="sm" scale="ui" textColor="inherit">
              <InlineText text={title} />
            </Typography>
          )}
        </div>
      )}
      {children}
    </Card>
  )
}
