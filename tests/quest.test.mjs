import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { readJourney, questSteps } from '../src/quest.js';

function saved(value) {
  globalThis.localStorage = { getItem: () => typeof value === 'string' ? value : JSON.stringify(value) };
}

test('saved progress rejects corrupt data and inaccessible stages', () => {
  for (const value of ['broken JSON', null, { completed: -1 }, { completed: 6 }, { completed: 1.5 }]) {
    saved(value);
    assert.deepEqual(readJourney(), {});
  }
  for (let completed = 0; completed < 5; completed++) {
    saved({ completed, stage: 'card' });
    assert.equal(readJourney().stage, questSteps[completed]);
  }
  saved({ completed: 0, stage: 'reward' });
  assert.equal(readJourney().stage, 'gift');
  globalThis.localStorage = { getItem: () => { throw new Error('Storage blocked'); } };
  assert.deepEqual(readJourney(), {});
});

test('saved progress retains earned words and sanitizes personal fields', () => {
  saved({ completed: 5, stage: 'album', name: 'A'.repeat(100), sound: false, memories: [0, 0, 4, 9, -1, '2'] });
  assert.deepEqual(readJourney(), { completed: 5, stage: 'album', name: 'A'.repeat(40), sound: false, memories: [0, 4] });
});

test('every quest checkpoint renders, with memories hidden until opened', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { default: Experience } = await server.ssrLoadModule('/src/WishExperience.jsx');
    const checkpoints = questSteps.map((stage, completed) => ({ stage, completed }));
    for (let completed = 1; completed <= 5; completed++) checkpoints.push({ stage: 'reward', completed });
    checkpoints.push(...['surprise', 'card', 'album'].map(stage => ({ stage, completed: 5 })));
    for (const checkpoint of checkpoints) {
      saved(checkpoint);
      const html = renderToString(React.createElement(Experience));
      assert.ok(html.includes(`stage-${checkpoint.stage}`), JSON.stringify(checkpoint));
      assert.ok(!html.includes('undefined'));
      if (checkpoint.stage === 'album') {
        assert.ok(html.includes('Tap to open your memory'));
        assert.ok(!html.includes('Friendship memory 1'));
      }
    }
    saved({ stage: 'album', completed: 5, memories: [0] });
    assert.ok(renderToString(React.createElement(Experience)).includes('Friendship memory 1'));
  } finally {
    await server.close();
    delete globalThis.localStorage;
  }
});
