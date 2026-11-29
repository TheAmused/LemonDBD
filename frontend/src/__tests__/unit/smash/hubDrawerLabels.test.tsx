// frontend/src/__tests__/unit/smash/hubDrawerLabels.test.tsx
import '../../helpers/dom';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { fireEvent, render, withDictionary } from '../../helpers/dom';
import enDict from '@/locales/en';
import plDict from '@/locales/pl';
import deDict from '@/locales/de';
import esDict from '@/locales/es';
import jaDict from '@/locales/ja';
import type { Dictionary } from '@/locales/types';
import { HubHeader } from '@/components/smash-or-pass/hub/HubHeader';

const noop = () => undefined;

describe('Smash or Pass: phone actions drawer', () => {
  it('every label is one short word, so it fits half of a phone screen', () => {
    for (const dict of [enDict, plDict, deDict, esDict, jaDict] as Dictionary[]) {
      const labels = Object.values(dict.smashOrPass.drawerActions);
      assert.equal(labels.length, 6);
      for (const label of labels) assert.match(label, /^\S{1,12}$/, label);
    }
  });

  it('shows the short labels, not the long tooltip titles', () => {
    const view = render(
      <HubHeader
        activeRoster={{ id: 'canon', slug: 'canon', name: 'canon', description: '', theme_color: '', category: 'official', is_nsfw: false, is_active: true }}
        rosterName="canon"
        rosterBadgeCount={0}
        remainingInDeck={10}
        sessionSmashes={0}
        sessionPasses={0}
        sessionSmashRate={0}
        isFilterActive={false}
        isFilterDrawerOpen={false}
        onOpenRosters={noop}
        onToggleFilters={noop}
        onOpenEffects={noop}
        onOpenPersona={noop}
        onOpenLeaderboard={noop}
        onShuffle={noop}
        onReset={noop}
        onOpenHowToPlay={noop}
      />,
      { wrapper: withDictionary(plDict as Dictionary, 'pl') }
    );
    fireEvent.click(view.getByLabelText(plDict.smashOrPass.tooltips.moreActions));
    for (const label of ['Ranking', 'Archetyp', 'Efekty', 'Tasuj', 'Zasady', 'Resetuj']) {
      assert.ok(view.getByRole('button', { name: label }), label);
    }
  });
});
