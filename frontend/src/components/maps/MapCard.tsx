'use client';
// frontend/src/components/maps/MapCard.tsx

import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { MapRealm } from '@/types/map';
import { getMapThumbSrc, isRemovedMapVariation } from '@/utils/mapUtils';
import { TileButton } from '@/components/common/TileButton';
import { Img } from '@/components/common/Img';
import { TileCaption } from '@/components/common/TileCaption';
import { useDictionary } from '@/context/DictionaryContext';
import { cn } from '@/utils/cn';

// A callout image is nearly square and shown whole; a photo is 3:2 and fills a wider frame.
// The card sets the width and the frame fills it, so a picture never spills over its card. Phones fill
// their grid column, tablets stay compact (never wider than a realm tile), computers get the big cards.
const CALLOUT_CARD = 'w-full sm:w-32 lg:w-36 pointer-fine:sm:w-41 pointer-fine:md:w-45';
const PHOTO_CARD = 'w-full sm:w-32 lg:w-36 pointer-fine:sm:w-49 pointer-fine:md:w-57';

export interface MapCardProps {
  map: MapRealm;
  backendBase: string;
  onSelect: (map: MapRealm) => void;
}

export const MapCard: React.FC<MapCardProps> = ({ map, backendBase, onSelect }) => {
  const dict = useDictionary();
  const [imageFailed, setImageFailed] = useState(false);
  // A photo missing on this server (the files are not in git) falls back to the callout image.
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = Boolean(map.photo_local_path) && !photoFailed;
  const imageSrc = getMapThumbSrc(showPhoto ? map : { ...map, photo_local_path: undefined }, backendBase);
  // A map taken out of the game, or a variation of one that no longer exists: both are greyed, and both open.
  const retired = Boolean(map.is_retired) || isRemovedMapVariation(map);

  return (
    <TileButton
      onClick={() => onSelect(map)}
      aria-label={retired ? `${map.name}: ${dict.maps.retiredMap}` : undefined}
      className={cn(
        'group flex flex-col overflow-hidden rounded-control border-2 border-border-color bg-bg-surface min-h-11 touch-manipulation transition-all duration-200 shadow-sm hover:border-accent-red',
        showPhoto ? PHOTO_CARD : CALLOUT_CARD,
        // Greyed with a filter, not opacity: a see-through card lets the background particles show through.
        retired && 'grayscale brightness-75'
      )}
      data-testid={`map-card-${map.id}`}
    >
      <div className={cn(showPhoto ? 'aspect-[3/2]' : 'aspect-square', 'w-full overflow-hidden bg-bg-elevated flex items-center justify-center')}>
        {imageSrc && !imageFailed ? (
          <Img
            src={imageSrc}
            alt={map.name}
            loading="lazy"
            decoding="async"
            className={cn('h-full w-full', showPhoto ? 'object-cover' : 'object-contain')}
            onError={() => (showPhoto ? setPhotoFailed(true) : setImageFailed(true))}
          />
        ) : (
          <ImageOff className="h-8 w-8 text-text-muted" />
        )}
      </div>
      {/* `flex-1`: in a row of cards the bars end level, whether a name takes one line or two. */}
      <TileCaption className="flex flex-1 flex-col items-center justify-center gap-1">
        <span className="type-strong-fluid text-text-primary line-clamp-2">
          {map.name}
        </span>
        {retired && <span className="type-caption text-text-muted">{dict.maps.retiredMap}</span>}
      </TileCaption>
    </TileButton>
  );
};
