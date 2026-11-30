import test from 'node:test';
import assert from 'node:assert/strict';
import { state, TEAM_THEMES } from '../js/state.js';
import { WORD_BANK } from '../js/words.js';
import { readFileSync } from 'node:fs';

test('initial game state is ready for a local match', () => {
  assert.equal(state.teams.length, 1);
  assert.equal(state.duration, 60);
  assert.equal(state.isPlaying, false);
  assert.equal(state.teams[0].score, 0);
  assert.equal(state.teams[0].deck.length, 0);
  assert.ok(TEAM_THEMES.length > 0);
});
test('word bank supports ten distinct starting letters and valid clues', () => {
  assert.ok(Object.keys(WORD_BANK).length >= 10);
  for (const [letter, words] of Object.entries(WORD_BANK)) {
    assert.ok(words.length > 0);
    for (const entry of words) {
      assert.equal(entry.word[0], letter);
      assert.ok(entry.hint.trim());
    }
  }
});
test('HTML has unique IDs and no external asset CDN tags', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  assert.doesNotMatch(html, /<(?:script|link)\b[^>]*(?:src|href)="https?:\/\//i);
  assert.ok(html.includes('/manifest.webmanifest'));
});

test('spectator modal uses per-device permissions instead of a mode dropdown', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /id="scoring-mode"/);
  assert.match(html, /id="restore-player-control"[^>]*hidden/);
  assert.match(html, /id="spectator-devices"[^>]*tabindex="0"/);
});
