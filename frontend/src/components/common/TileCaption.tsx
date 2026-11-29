// frontend/src/components/common/TileCaption.tsx
// The solid name bar under a picture that covers the top and sides of its tile (a character, a map).
// The tile clips it (`overflow-hidden`) and, being a `group`, lights the bar up on hover.
import React from 'react';
import { cn } from '@/utils/cn';

export interface TileCaptionProps {
  /** A `<button>` tile may only hold a `span`; a tile with a heading inside uses `div`. */
  as?: 'span' | 'div';
  className?: string;
  children: React.ReactNode;
}

export function TileCaption({ as: Tag = 'span', className, children }: TileCaptionProps) {
  return (
    <Tag
      className={cn(
        'block w-full shrink-0 border-t border-border-color bg-bg-surface px-2 py-2.5 text-center transition-colors group-hover:bg-bg-elevated sm:py-3',
        className
      )}
    >
      {children}
    </Tag>
  );
}
