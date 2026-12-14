#!/usr/bin/env node
// Prints the CHANGES.md section for one version, used as the text of its GitHub release.
//   node scripts/release-notes.cjs 1.0.7
'use strict';
const fs = require('node:fs'), path = require('node:path');

function notesFor(changes, version) {
  const lines = changes.split(/\r?\n/);
  const start = lines.findIndex((l) => new RegExp(`^# ${version.replace(/\./g, '\\.')}(\\s|$)`).test(l));
  if (start < 0) return `CSD Receipt ${version}`;
  let end = lines.findIndex((l, i) => i > start && /^# /.test(l));
  if (end < 0) end = lines.length;
  return lines.slice(start + 1, end).join('\n').trim() || `CSD Receipt ${version}`;
}

if (require.main === module) {
  const version = process.argv[2] || require('../package.json').version;
  const changes = fs.readFileSync(path.join(__dirname, '..', 'CHANGES.md'), 'utf8');
  process.stdout.write(notesFor(changes, version) + '\n');
}
module.exports = { notesFor };
