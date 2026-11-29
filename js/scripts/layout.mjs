// Layout snapshots: record every element's box and computed style across a
// set of pages, widths and states, then compare two recordings.
//
//   npm run layout:snapshot -- <name>
//   npm run layout:compare -- <before> <after> [--by-path] [--ignore <regex>]
//
// Snapshots are written to js/.layout/<name>.json (ignored by git). See the
// README section "Layout snapshots".
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../.layout/', import.meta.url));
const file = (name) => `${dir}${name}.json`;
const [command, ...args] = process.argv.slice(2);

function snapshot(name) {
  if (!name) usage();
  mkdirSync(dir, { recursive: true });
  const result = spawnSync(
    'npx',
    ['playwright', 'test', '-g', 'layout snapshot', '--reporter=line'],
    {
      stdio: 'inherit',
      env: { ...process.env, LAYOUT_SNAPSHOT: file(name) },
    },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
  console.log(`Saved ${file(name)}`);
}

function compare(rest) {
  const names = [];
  let byPath = false;
  let ignore;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--by-path') byPath = true;
    else if (rest[i] === '--ignore') ignore = new RegExp(rest[++i]);
    else names.push(rest[i]);
  }
  if (names.length !== 2) usage();
  const [before, after] = names.map(
    (name) => JSON.parse(readFileSync(file(name), 'utf8')).scenarios,
  );
  const { props } = JSON.parse(readFileSync(file(names[0]), 'utf8'));
  // Field 0 is the box plus the first property; the pseudo-elements follow the last.
  const label = (j) =>
    j === 0
      ? `box, ${props[0]}`
      : j === props.length - 1
        ? `${props[j]}, pseudo-elements`
        : props[j];
  // A row is "<element path> [x,y,width,height] <props joined by |> ::before ::after".
  const path = (row) => row.slice(0, row.indexOf(' ['));
  const prepare = (rows) =>
    rows
      .filter((row) => !ignore?.test(path(row)))
      .map((row) => (byPath ? row.replace(/:\d+(?=>| \[)/g, '') : row));
  let total = 0;
  for (const scenario of Object.keys({ ...before, ...after })) {
    const a = prepare(before[scenario] ?? []);
    const b = prepare(after[scenario] ?? []);
    const lines = [];
    if (a.length !== b.length)
      lines.push(`element count ${a.length} -> ${b.length}`);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      if (a[i] === b[i]) continue;
      if (path(a[i]) !== path(b[i])) {
        lines.push(`elements differ from here: ${path(a[i])} / ${path(b[i])}`);
        break;
      }
      const fa = a[i].slice(path(a[i]).length + 1).split('|');
      const fb = b[i].slice(path(b[i]).length + 1).split('|');
      const changes = fa
        .map((v, j) => (v === fb[j] ? '' : `${label(j)}: ${v} -> ${fb[j]}`))
        .filter(Boolean);
      lines.push(`${path(a[i])}\n      ${changes.join('\n      ')}`);
    }
    if (lines.length) {
      total += lines.length;
      console.log(`== ${scenario}: ${lines.length} difference(s)`);
      for (const line of lines.slice(0, 5)) console.log(`  ${line}`);
      if (lines.length > 5) console.log(`  … and ${lines.length - 5} more`);
    }
  }
  console.log(total ? `${total} difference(s)` : 'Identical');
  process.exit(total ? 1 : 0);
}

function usage() {
  console.error(
    'Usage: layout.mjs snapshot <name>\n' +
      '       layout.mjs compare <before> <after> [--by-path] [--ignore <regex>]',
  );
  process.exit(2);
}

if (command === 'snapshot') snapshot(args[0]);
else if (command === 'compare') compare(args);
else usage();
