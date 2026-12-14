'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const { notesFor } = require('../scripts/release-notes.cjs');

test('release notes take only that version\'s section', () => {
  const md = '# 1.0.8 — B\n\n- two\n\n# 1.0.7 — A\n\n- one\n';
  assert.strictEqual(notesFor(md, '1.0.8'), '- two');
  assert.strictEqual(notesFor(md, '1.0.7'), '- one');
  assert.strictEqual(notesFor(md, '1.0.70'), 'CSD Receipt 1.0.70');
});

test('CHANGES.md has a section for the current version', () => {
  const root = path.join(__dirname, '..');
  const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const md = fs.readFileSync(path.join(root, 'CHANGES.md'), 'utf8');
  assert.notStrictEqual(notesFor(md, version), `CSD Receipt ${version}`);
});
