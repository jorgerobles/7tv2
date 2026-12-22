import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// One subsection heading for every nested editor block (arrays, stats, weapons, …): the title at
// the editor subsection scale with a hairline under it. Using a plain element with the ARIA heading
// role avoids the Bootstrap `h4`/`h5` size rules that are still in the bundle.
export function SectionHeading({
  id,
  children,
  className,
  as = 'subsection',
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  as?: 'subsection' | 'group';
}) {
  return (
    <div
      id={id}
      role="heading"
      aria-level={as === 'group' ? 3 : 2}
      data-title-heading={as}
      className={cn(
        'mb-1 flex flex-row items-center gap-2 border-b border-border/60 pb-1',
        'text-sm font-semibold tracking-tight text-foreground',
        as === 'group' && 'text-xs tracking-wide text-muted-foreground uppercase',
        className,
      )}
    >
      {children}
    </div>
  );
}

export default SectionHeading;
