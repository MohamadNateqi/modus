#!/usr/bin/env node
// PreToolUse hook for modus reviewer and synthesis agents. Allows a Bash
// command only if every part of it is a known read command; anything else is
// blocked with exit code 2, and the reason goes back to the agent.
//
// Removing Write and Edit from an agent is not enough on its own: a shell can
// still write (`sed -i`, `>`, `git diff --output`). This is what makes a
// reviewer read-only in fact, not just by instruction (contract rule 4).
//
// It fails closed: input it cannot parse is blocked, not waved through.

const READ_PROGRAMS = new Set([
  'git', 'ls', 'cat', 'head', 'tail', 'wc', 'grep', 'rg', 'cut', 'pwd',
  'echo', 'printf',
]);

const GIT_READ_SUBCOMMANDS = new Set([
  'diff', 'log', 'show', 'status', 'rev-parse', 'rev-list', 'merge-base',
  'ls-files', 'ls-tree', 'blame', 'cat-file', 'grep', 'describe', 'shortlog',
]);

// Flags that turn an otherwise read-only program into one that writes files
// or runs other programs.
const WRITING_FLAGS = {
  git: [/^--output/, /^-O/, /^--op/, /^--ext-diff$/],
  rg: [/^--pre/, /^--hostname-bin/],
};

function block(reason) {
  process.stderr.write(`modus: blocked, reviewers run read commands only. ${reason}\n`);
  process.exit(2);
}

function checkGit(args) {
  let i = 0;
  while (i < args.length && args[i].startsWith('-')) {
    if (args[i] === '--no-pager') { i += 1; continue; }
    if (args[i] === '-C') { i += 2; continue; }
    // `-c` can set a pager or an alias, which runs arbitrary commands.
    block(`git option ${args[i]} is not allowed.`);
  }
  const sub = args[i];
  if (!GIT_READ_SUBCOMMANDS.has(sub)) {
    block(`git ${sub ?? ''} is not a read command.`);
  }
  // `git grep -O<program>` opens the matches in a program, and -O can follow
  // other short flags: `-lO<program>`.
  const pager = sub === 'grep' && args.find((a) => /^-[^-]*O/.test(a));
  if (pager) block(`git grep ${pager} can run programs.`);
}

// The checks below read the command as text, but the shell expands it before
// running it: `git diff HEAD${IFS}--output=x` hides a flag from them. So
// anything the shell would expand is refused. Single quotes stop expansion,
// so a pattern such as '$order_id' is fine in them.
function checkExpansion(command) {
  let quote = null;
  for (let i = 0; i < command.length; i += 1) {
    const c = command[i];
    if (quote === "'") {
      if (c === "'") quote = null;
    } else if (c === '\\') {
      i += 1;
    } else if (c === '$' && /[^\s|;&)"]/.test(command[i + 1] ?? ' ')) {
      block('variables are not allowed; put a literal $ in single quotes.');
    } else if (quote === '"') {
      if (c === '"') quote = null;
    } else if (c === '$' && command[i + 1] === '"') {
      block('$"…" strings are not allowed.');
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === '{' && /^\{[^}\s]*(,|\.\.)/.test(command.slice(i))) {
      block('brace expansion is not allowed; quote the braces.');
    } else if (c === '#' && /^$|[\s;|&]/.test(command[i - 1] ?? '')) {
      // A quote inside a comment would throw off the tracking above.
      block('comments are not allowed.');
    }
  }
  if (quote) block('unclosed quote.');
}

function checkSegment(segment) {
  // Without quotes and backslashes, as the shell passes them on: "--output=x"
  // and \--output=x are the same flag as --output=x.
  const tokens = segment.replace(/["'\\]/g, '').trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return;
  const [program, ...args] = tokens;
  if (!READ_PROGRAMS.has(program)) {
    block(`${program} is not on the read-only list.`);
  }
  for (const pattern of WRITING_FLAGS[program] ?? []) {
    const bad = args.find((a) => pattern.test(a));
    if (bad) block(`${program} ${bad} can write or run programs.`);
  }
  if (program === 'git') checkGit(args);
}

function check(command) {
  // Harmless stderr redirections agents add by habit; anything else with a
  // redirect, substitution or background job is refused outright.
  const cleaned = command.replace(/\s2>&1/g, '').replace(/\s2>\s*\/dev\/null/g, '');
  if (/[>`]|\$\(|<\(|(^|[^&])&($|[^&])/.test(cleaned)) {
    block('redirects, substitutions and background jobs are not allowed.');
  }
  checkExpansion(cleaned);
  for (const segment of cleaned.split(/&&|\|\||[;|\n]/)) {
    checkSegment(segment);
  }
}

let raw = '';
process.stdin.on('data', (chunk) => { raw += chunk; });
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    block('could not read the hook input.');
  }
  if (input.tool_name !== 'Bash') process.exit(0);
  const command = input.tool_input?.command;
  if (typeof command !== 'string') block('no command found.');
  check(command);
  process.exit(0);
});
