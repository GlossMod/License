import * as Popover from '@radix-ui/react-popover'
import * as Tooltip from '@radix-ui/react-tooltip'
import type { ReactElement, ReactNode } from 'react'

export function Pop({ trigger, children, label }: {
  trigger: ReactElement; children: ReactNode; label: string
}) {
  return <Popover.Root>
    <Popover.Trigger asChild>{trigger}</Popover.Trigger>
    <Popover.Portal>
      <Popover.Content aria-label={label} className="popup" sideOffset={9} align="end" collisionPadding={12}>
        {children}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
}

export function Hint({ children, text }: { children: ReactElement; text: string }) {
  return <Tooltip.Root>
    <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Content className="tooltip" sideOffset={8} collisionPadding={12}>
        {text}
        <Tooltip.Arrow />
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
}
