#!/usr/bin/env node
'use strict';

const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');

const EXTRAS = [
  'compiler/tests/test-error-points-diagnosis.js',
  'compiler/tests/test-member-access-debug.js',
  'compiler/tests/test-phase2-declarators-diagnosis.js',
  'compiler/tests/test-preprocessed.js',
  'compiler/tests/test-ptr-array-simple.js',
  'compiler/tests/test-ptr-indices.js',
  'compiler/tests/test-second-access-only.js',
  'compiler/tests/test-struct-ptr-debug.js',
  'compiler/tests/test-two-arrow-accesses.js',
  'compiler/tests/test-two-stores.js',
  'compiler/tests/test-wat-debug.js',
  'compiler/tests/test-wat-ptr-nodes1.js',
  'compiler/tests/test-wat-ptr0.js'
];

function main() {
  console.log('Running full MaiaC regression suite...');
  console.log('');
  console.log('==> Bundle tests (compiler/tests/test-all.js)');
  execFileSync(process.execPath, [path.join(ROOT_DIR, 'compiler', 'tests', 'test-all.js')], {
    stdio: 'inherit',
    cwd: ROOT_DIR
  });

  console.log('');
  console.log('==> Extra tests not included in test-all.js');

  let pass = 0;
  for (const testFile of EXTRAS) {
    console.log(`==> ${path.basename(testFile)}`);
    execFileSync(process.execPath, [path.join(ROOT_DIR, testFile)], {
      stdio: 'inherit',
      cwd: ROOT_DIR
    });
    pass += 1;
    console.log('');
  }

  console.log(`Full regression summary: bundle PASS + ${pass}/${EXTRAS.length} extra PASS`);
}

main();
