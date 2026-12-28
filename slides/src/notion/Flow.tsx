import { ChevronRightIcon } from '@jbcazaux/robe-ui/icons'
import { Panel } from '../views/Panel.tsx'
import type { Tone } from '../views/tone.ts'
import { parseFlow } from './flow.ts'

/** The same colors as the phases of the exercise that build these two parts. */
const TONES: Tone[] = ['warning', 'information']

export function Flow({ code }: { code: string }) {
  return (
    <div className="flow">
      {parseFlow(code).map((group, groupIndex) => (
        <Panel key={group.title} tone={TONES[groupIndex % TONES.length]} title={group.title}>
          <ol className="flow-steps">
            {group.nodes.map((node, index) => (
              <li key={node.id}>
                {index > 0 && (
                  <ChevronRightIcon className="flow-arrow" aria-hidden="true" aria-label="" />
                )}
                <span className="flow-node">
                  <span>
                    {node.label}
                    {node.uses && <small> in {node.uses}</small>}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      ))}
    </div>
  )
}
