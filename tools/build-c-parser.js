#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const GRAMMAR_FILE = path.join(ROOT_DIR, 'grammar', 'C.ebnf');
const TREX_JS = path.join(ROOT_DIR, 'maiacc', 'bin', 'tREx.js');
const TREX_SH = path.join(ROOT_DIR, 'maiacc', 'bin', 'tREx.sh');
const OUT_XML = path.join(ROOT_DIR, 'compiler', '_c-grammar.xml');
const OUT_PARSER = path.join(ROOT_DIR, 'compiler', 'c-parser.js');

function main() {
  if (!fs.existsSync(GRAMMAR_FILE)) {
    console.error(`Error: grammar file not found: ${GRAMMAR_FILE}`);
    process.exit(1);
  }

  const trexScript = fs.existsSync(TREX_JS) ? TREX_JS : TREX_SH;
  if (!fs.existsSync(trexScript)) {
    console.error(`Error: tREx script not found: ${trexScript}`);
    process.exit(1);
  }

  console.log(`Generating C parser from: ${GRAMMAR_FILE}`);
  if (trexScript.endsWith('.js')) {
    execFileSync(process.execPath, [trexScript, '--ebnf', '--to-xml', OUT_XML, GRAMMAR_FILE, OUT_PARSER], {
      stdio: 'inherit',
      cwd: ROOT_DIR
    });
  } else {
    execFileSync('bash', [trexScript, '--ebnf', '--to-xml', OUT_XML, GRAMMAR_FILE, OUT_PARSER], {
      stdio: 'inherit',
      cwd: ROOT_DIR
    });
  }

  console.log(`Parser generated at: ${OUT_PARSER}`);
  console.log(`Grammar XML generated at: ${OUT_XML}`);
}

main();
