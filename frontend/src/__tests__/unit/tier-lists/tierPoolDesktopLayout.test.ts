// frontend/src/__tests__/unit/tier-lists/tierPoolDesktopLayout.test.ts
import '../../helpers/domGlobals';
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { DndContext } from '@dnd-kit/core';
import { cleanup, render, withDictionary } from '../../helpers/dom';
import { TierListBoard } from '@/components/tier-lists/TierListBoard';
import { TierRow } from '@/components/tier-lists/TierRow';
import type { TierDefinition, TierItem } from '@/types/tierList';

const tier: TierDefinition = { id: 's', label: 'S', color: 's' };
const items: TierItem[] = [{ key: 'perk:1', name: 'Sprint Burst', image: '/images/sprint.png' }];
const itemsByKey = new Map<string, TierItem>(items.map((item) => [item.key, item]));

const originalMatchMedia = window.matchMedia;

/** Answers the "mouse or trackpad" query the way a computer (true) or a phone / tablet (false) does. */
function pretendPointer(fine: boolean): void {
  window.matchMedia = ((query: string) => ({
    matches: fine && query.includes('pointer: fine'),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

function renderBoard() {
  return render(
    React.createElement(TierListBoard, {
      items,
      tiers: [tier],
      board: { s: [], pool: ['perk:1'] },
      onBoardChange: () => undefined,
      selectedKey: null,
      onSelectedKeyChange: () => undefined,
      shape: 'square',
      showNames: false,
      poolEmptyLabel: 'Empty',
    }),
    { wrapper: withDictionary() }
  );
}

describe('Tier list: unranked pool per device', () => {
  afterEach(() => {
    cleanup();
    window.matchMedia = originalMatchMedia;
  });

  it('a computer gets the wrapped pool under the tiers, not the sideways tray', () => {
    pretendPointer(true);
    const view = renderBoard();
    const pool = view.container.querySelector('[data-tier-pool]');
    assert.ok(pool);
    assert.equal(pool.getAttribute('data-sticky-tray'), 'false');
    assert.ok(!pool.classList.contains('sticky'), 'the pool must not be pinned over the tiers');
    assert.equal(view.container.querySelector('[data-testid="pool-expand-toggle"]'), null);
    assert.ok(!pool.innerHTML.includes('grid-flow-col'), 'tiles must wrap instead of running sideways');
  });

  it('a phone or tablet keeps the pinned sideways tray', () => {
    pretendPointer(false);
    const view = renderBoard();
    const pool = view.container.querySelector('[data-tier-pool]');
    assert.ok(pool);
    assert.equal(pool.getAttribute('data-sticky-tray'), 'true');
    assert.ok(pool.classList.contains('sticky'));
    assert.ok(view.container.querySelector('[data-testid="pool-expand-toggle"]'));
    assert.ok(pool.innerHTML.includes('grid-flow-col'));
  });

  it('a tier row may grow but never shrinks below its tiles, so a second line is not cut off', () => {
    const view = render(
      React.createElement(
        DndContext,
        null,
        React.createElement(TierRow, {
          tier,
          keys: ['perk:1'],
          itemsByKey,
          shape: 'square',
          showNames: false,
          selectedKey: null,
          onSelect: () => undefined,
          onPreview: () => undefined,
          onMoveSelectedHere: () => undefined,
        })
      ),
      { wrapper: withDictionary() }
    );
    const row = view.container.querySelector('section');
    assert.ok(row);
    assert.ok(!row.classList.contains('flex-1'), 'flex-1 gives every row the same height and clips the full ones');
    assert.ok(row.classList.contains('shrink-0'));
  });
});
