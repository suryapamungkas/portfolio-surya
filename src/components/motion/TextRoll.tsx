import { cn } from '@/lib/utils/cn';

interface TextRollProps {
  children: string;
  className?: string;
  accentClone?: boolean;
}

/**
 * CSS-first vertical text-roll hover effect (A14).
 * Marks the duplicate hover label aria-hidden so screen readers read the text once (R4).
 */
export function TextRoll({ children, className, accentClone = true }: TextRollProps) {
  return (
    <span className={cn('text-roll-wrap', className)}>
      <span className="text-roll-track">
        <span>{children}</span>
        <span className={cn('text-roll-clone', accentClone && 'text-accent')} aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
}
