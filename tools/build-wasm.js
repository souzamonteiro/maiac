#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const COMP_DIR = path.join(ROOT_DIR, 'compiler');
const OUT_DIR = path.join(ROOT_DIR, 'out');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const MAIAJS_DIR = path.resolve(ROOT_DIR, '../maiajs');
const MAIAWASM_DIR = path.resolve(ROOT_DIR, '../maiawasm');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

function readComp(name) {
  return fs.readFileSync(path.join(COMP_DIR, name), 'utf8');
}

function stripExports(src) {
  return src
    .replace(/\bmodule\.exports\s*=\s*[\s\S]*?;(?:\r?\n)?/g, '')
    .replace(/\bif\s*\(\s*typeof\s+module\s*!==\s*['"]undefined['"][\s\S]*?\}\s*(?:\r?\n)?/g, '');
}

function removeTryKeywordBlocks(src) {
  // Replaces `try { body } finally { fin }` -> `{ body } { fin }`
  // and `try { body } catch (e) { ... }` -> `{ body }`
  let out = '';
  let i = 0;
  function skipBlock(startBrace) {
    let d = 0;
    let j = startBrace;
    while (j < src.length) {
      const ch = src[j];
      if (ch === "'" || ch === '"' || ch === '`') {
        const q = ch; j++;
        while (j < src.length) {
          if (src[j] === '\\') j += 2;
          else if (src[j] === q) { j++; break; }
          else j++;
        }
        continue;
      }
      if (src.startsWith('//', j)) {
        while (j < src.length && src[j] !== '\n') j++;
        continue;
      }
      if (src.startsWith('/*', j)) {
        j += 2;
        while (j < src.length && !src.startsWith('*/', j)) j++;
        j += 2;
        continue;
      }
      if (ch === '{') d++;
      else if (ch === '}') { d--; if (d === 0) return j + 1; }
      j++;
    }
    return j;
  }
  while (i < src.length) {
    if (src.startsWith('try', i) && (i === 0 || !/[A-Za-z0-9_$]/.test(src[i - 1])) && /^\s*\{/.test(src.slice(i + 3))) {
      const bStart = src.indexOf('{', i + 3);
      const bEnd = skipBlock(bStart);
      out += src.slice(bStart, bEnd);
      let k = bEnd;
      while (k < src.length && /\s/.test(src[k])) k++;
      if (src.startsWith('catch', k)) {
        const pStart = src.indexOf('(', k);
        if (pStart !== -1 && /^\s*\(/.test(src.slice(k + 5))) {
          let pd = 0;
          let pj = pStart;
          while (pj < src.length) {
            if (src[pj] === '(') pd++;
            else if (src[pj] === ')') { pd--; if (pd === 0) { pj++; break; } }
            pj++;
          }
          k = pj;
        } else {
          k += 5;
        }
        const cbStart = src.indexOf('{', k);
        const cbEnd = skipBlock(cbStart);
        k = cbEnd;
        while (k < src.length && /\s/.test(src[k])) k++;
      }
      if (src.startsWith('finally', k)) {
        const fbStart = src.indexOf('{', k + 7);
        const fbEnd = skipBlock(fbStart);
        out += '\n' + src.slice(fbStart, fbEnd);
        k = fbEnd;
      }
      i = k;
      continue;
    }
    out += src[i++];
  }
  return out;
}

function buildBundleJs(outPath) {
  const helpers = `'use strict';
function ptcCreate() {
  return { stack: [], root: null, lastClosedNode: null };
}
function ptcStartNonterminal(c, name, _pos) {
  c.stack.push({ kind: 'nonterminal', name: name, children: [] });
}
function ptcTerminal(c, expectedType, tokenValue, _pos) {
  if (c.stack.length === 0) return;
  var parent = c.stack[c.stack.length - 1];
  parent.children.push({ kind: 'terminal', token: expectedType, value: tokenValue });
}
function ptcEndNonterminal(c, _name, _pos) {
  var node = c.stack.pop();
  if (!node) return;
  c.lastClosedNode = node;
  if (c.stack.length === 0) {
    c.root = node;
  } else {
    c.stack[c.stack.length - 1].children.push(node);
  }
}
function ptcAbortNonterminal(c, _name, _pos) {
  c.stack.pop();
}
function ptcAppendNode(c, node) {
  if (!node) return;
  c.lastClosedNode = node;
  if (c.stack.length === 0) {
    c.root = node;
  } else {
    c.stack[c.stack.length - 1].children.push(node);
  }
}
function ptcCheckpoint(c) {
  var len = c.stack.length;
  return {
    stackLength: len,
    topChildCount: len > 0 ? c.stack[len - 1].children.length : 0,
    root: c.root
  };
}
function ptcRestore(c, mark) {
  if (!mark) return;
  while (c.stack.length > mark.stackLength) {
    c.stack.pop();
  }
  if (mark.stackLength > 0) {
    var top = c.stack[mark.stackLength - 1];
    if (top) {
      while (top.children.length > mark.topChildCount) {
        top.children.pop();
      }
    }
  }
  c.root = mark.root || null;
}
function ptcParse(c, parser) {
  return parser.parse();
}
function maiacParseInt(str, radix) {
  var s = String(str).trim();
  if (!s) return 0;
  var neg = false;
  var i = 0 | 0;
  if (s[0] === '-') { neg = true; i = 1 | 0; }
  else if (s[0] === '+') { i = 1 | 0; }
  var base = radix | 0;
  if (!base) {
    if (s.slice(i, i + 2) === '0x' || s.slice(i, i + 2) === '0X') {
      base = 16 | 0;
      i = (i + 2) | 0;
    } else {
      base = 10 | 0;
    }
  } else if (base === 16 && (s.slice(i, i + 2) === '0x' || s.slice(i, i + 2) === '0X')) {
    i = (i + 2) | 0;
  }
  var val = 0 | 0;
  for (; i < s.length; i = (i + 1) | 0) {
    var ch = s.charCodeAt(i) | 0;
    var d = -1 | 0;
    if (ch >= 48 && ch <= 57) d = (ch - 48) | 0;
    else if (ch >= 65 && ch <= 90) d = (ch - 55) | 0;
    else if (ch >= 97 && ch <= 122) d = (ch - 87) | 0;
    if (d < 0 || d >= base) break;
    val = (val * base + d) | 0;
  }
  return (neg ? -val : val) | 0;
}
function maiacFloor(x) {
  var i = x | 0;
  return (x < i) ? ((i - 1) | 0) : i;
}
function maiacCeil(x) {
  var d = x + 0.0;
  var i = d | 0;
  return (d > i) ? ((i + 1) | 0) : i;
}
function maiacTrunc(x) {
  return (x | 0);
}
function maiacAbs(x) {
  return (x < 0 ? (0 - x) : x);
}
function maiacFround(x) {
  return Number(x) || 0;
}
function maiacParseFloat(text) {
  var s = String(text || '').trim().replace(/[fFlL]+$/, '');
  if (!s) return 0.0;
  var i = 0;
  var neg = false;
  var ch0 = s.charCodeAt(0);
  if (ch0 === 45) { neg = true; i = 1; }
  else if (ch0 === 43) { i = 1; }
  var wholePart = 0.0;
  while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) {
    wholePart = wholePart * 10.0 + (s.charCodeAt(i) - 48);
    i++;
  }
  var fracPart = 0.0;
  var fracDiv = 1.0;
  if (i < s.length && s.charCodeAt(i) === 46) {
    i++;
    while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) {
      fracPart = fracPart * 10.0 + (s.charCodeAt(i) - 48);
      fracDiv = fracDiv * 10.0;
      i++;
    }
  }
  var val = wholePart + fracPart / fracDiv;
  if (i < s.length && (s.charCodeAt(i) === 101 || s.charCodeAt(i) === 69)) {
    i++;
    var expNeg = false;
    if (i < s.length && s.charCodeAt(i) === 45) { expNeg = true; i++; }
    else if (i < s.length && s.charCodeAt(i) === 43) { i++; }
    var exp = 0;
    while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) {
      exp = exp * 10 + (s.charCodeAt(i) - 48);
      i++;
    }
    var p = 1.0;
    while (exp > 0) { p = p * 10.0; exp--; }
    if (expNeg) val = val / p;
    else val = val * p;
  }
  return neg ? (0.0 - val) : val;
}
function maiacIsInteger(x) {
  return (x && ((x | 0) === x)) ? 1 : 0;
}
function maiacIsSafeInteger(x) {
  return (x >= -9007199254740991 && x <= 9007199254740991) ? 1 : 0;
}
function maiacIsFinite(x) {
  return (x === x && (x - x) === 0) ? 1 : 0;
}
function maiacRepeat(s, n) {
  var out = '';
  var cnt = n | 0;
  var i = 0;
  for (i = 0; i < cnt; i++) out += s;
  return out;
}
function maiacError(msg) {
  return { name: 'Error', message: String(msg || '') };
}
function maiacEncodeScalarBytes(value, watType) {
  var out = [];
  if (watType === 'i64') {
    var n = maiacTrunc(Number(value) || 0);
    var lo = n >>> 0;
    var hi = maiacFloor((n - lo) / 4294967296.0) | 0;
    out.push(lo & 0xFF, (lo >>> 8) & 0xFF, (lo >>> 16) & 0xFF, (lo >>> 24) & 0xFF);
    out.push(hi & 0xFF, (hi >>> 8) & 0xFF, (hi >>> 16) & 0xFF, (hi >>> 24) & 0xFF);
    return out;
  }
  if (watType === 'i8') {
    out.push(Number(value) & 0xFF);
    return out;
  }
  if (watType === 'f32') {
    var v32 = Number(value) || 0;
    if (v32 === 0) { return [0, 0, 0, 0]; }
    var sign32 = v32 < 0 ? 1 : 0;
    if (sign32) v32 = 0.0 - v32;
    var exp32 = 127;
    while (v32 >= 2) { v32 /= 2; exp32++; }
    while (v32 < 1 && exp32 > 0) { v32 *= 2; exp32--; }
    var mant32 = maiacFloor((v32 - 1) * 8388608 + 0.5) | 0;
    var bits32 = ((sign32 << 31) | ((exp32 & 0xFF) << 23) | (mant32 & 0x7FFFFF)) >>> 0;
    out.push(bits32 & 0xFF, (bits32 >>> 8) & 0xFF, (bits32 >>> 16) & 0xFF, (bits32 >>> 24) & 0xFF);
    return out;
  }
  if (watType === 'f64') {
    var v64 = Number(value) || 0;
    if (v64 === 0) { return [0, 0, 0, 0, 0, 0, 0, 0]; }
    var sign64 = v64 < 0 ? 1 : 0;
    if (sign64) v64 = 0.0 - v64;
    var exp64 = 1023;
    while (v64 >= 2) { v64 /= 2; exp64++; }
    while (v64 < 1 && exp64 > 0) { v64 *= 2; exp64--; }
    var frac = (v64 - 1) * 4503599627370496.0;
    var hi20 = maiacFloor(frac / 4294967296.0) | 0;
    var lo32 = (frac - hi20 * 4294967296.0) >>> 0;
    var hi32 = ((sign64 << 31) | ((exp64 & 0x7FF) << 20) | (hi20 & 0xFFFFF)) >>> 0;
    out.push(lo32 & 0xFF, (lo32 >>> 8) & 0xFF, (lo32 >>> 16) & 0xFF, (lo32 >>> 24) & 0xFF);
    out.push(hi32 & 0xFF, (hi32 >>> 8) & 0xFF, (hi32 >>> 16) & 0xFF, (hi32 >>> 24) & 0xFF);
    return out;
  }
  var iv = Number(value) | 0;
  out.push(iv & 0xFF, (iv >>> 8) & 0xFF, (iv >>> 16) & 0xFF, (iv >>> 24) & 0xFF);
  return out;
}
`;

  let cParserSrc = stripExports(readComp('c-parser.js'))
    .replace(/typeof\s+this\.eventHandler\.\w+\s*===\s*['"]function['"]/g, 'true')
    .replace(/this\.eventHandler\.startNonterminal\(/g, 'ptcStartNonterminal(this.eventHandler, ')
    .replace(/this\.eventHandler\.endNonterminal\(/g, 'ptcEndNonterminal(this.eventHandler, ')
    .replace(/this\.eventHandler\.abortNonterminal\(/g, 'ptcAbortNonterminal(this.eventHandler, ')
    .replace(/this\.eventHandler\.terminal\(/g, 'ptcTerminal(this.eventHandler, ')
    .replace(/this\.eventHandler\.appendNode\(/g, 'ptcAppendNode(this.eventHandler, ')
    .replace(/this\.eventHandler\.checkpoint\(\)/g, 'ptcCheckpoint(this.eventHandler)')
    .replace(/this\.eventHandler\.restore\(/g, 'ptcRestore(this.eventHandler, ');

  let ppSrc = stripExports(readComp('c-preprocessor.js'))
    .replace(/^'use strict';\s*\r?\n?/, '')
    .replace(/const\s+fs\s*=\s*require\(['"]fs['"]\);\s*/, '')
    .replace(/const\s+path\s*=\s*require\(['"]path['"]\);\s*/, '')
    .replace(/try\s*\{\s*return\s*!!Function\([\s\S]*?\}\s*catch\s*\([^)]*\)\s*\{\s*return\s*false;\s*\}/, 'return Number(expr) ? true : false;');
  ppSrc = removeTryKeywordBlocks(ppSrc);

  let wtSrc = stripExports(readComp('wat-templates.js'))
    .replace(/^'use strict';\s*\r?\n?/, '');

  let ccSrc = stripExports(readComp('c-compiler.js'))
    .replace(/^#![^\n]*\n/, '')
    .replace(/^'use strict';\s*\r?\n?/, '')
    .replace(/const\s+fs\s*=\s*require\(['"]fs['"]\);\s*/, '')
    .replace(/const\s+path\s*=\s*require\(['"]path['"]\);\s*/, '')
    .replace(/const\s+Parser\s*=\s*require\(['"]\.\/c-parser['"]\);\s*/, '')
    .replace(/const\s*\{\s*ParseTreeCollector\s*,\s*printTree\s*\}\s*=\s*require\(['"]\.\/parse-tree-collector['"]\);\s*/, '')
    .replace(/const\s*\{\s*renderModule\s*\}\s*=\s*require\(['"]\.\/wat-templates['"]\);\s*/, '')
    .replace(/const\s*\{\s*preprocessCSource\s*,\s*collectTypedefAliases:\s*collectTypedefAliasesFromPreprocessor\s*\}\s*=\s*require\(['"]\.\/c-preprocessor['"]\);\s*/, 'function collectTypedefAliasesFromPreprocessor(s) { return collectTypedefAliases(s); }\n')
    .replace(/let\s+WatAssembler\s*=\s*null;\s*try\s*\{[\s\S]*?\}\s*catch\s*\([^)]*\)\s*\{[\s\S]*?\}\s*/, '')
    .replace(/\bWatAssembler\b/g, 'null')
    .replace(/const\s+SUPPORTED_BACKENDS\s*=\s*\{\s*wat:\s*emitWatFromModule\s*\};\s*/, '')
    .replace(/Object\.keys\(SUPPORTED_BACKENDS\)\.join\(', '\)/g, "'wat'")
    .replace(/!SUPPORTED_BACKENDS\[backend\]/g, "backend !== 'wat'")
    .replace(/const\s+emitter\s*=\s*SUPPORTED_BACKENDS\[backend\];/, '')
    .replace(/if\s*\(!emitter\)/g, "if (backend !== 'wat')")
    .replace(/\bemitter\s*\(moduleModel,\s*options\)/g, 'emitWatFromModule(moduleModel)')
    .replace(/const\s+collector\s*=\s*new\s+ParseTreeCollector\(\);/g, 'const collector = ptcCreate();')
    .replace(/collector\.parse\(parser,\s*normalizedSource\);/g, 'parser.parse();')
    .replace(/const\s+COMPILER_INCLUDE_DIR\s*=\s*path\.join\([^)]*\);/, "const COMPILER_INCLUDE_DIR = '';")
    .replace(/const\s+PROJECT_INCLUDE_DIR\s*=\s*path\.join\([^)]*\);/, "const PROJECT_INCLUDE_DIR = '';")
    .replace(/return\s*\{\s*\.\.\.parsed\s*,\s*module:\s*moduleModel\s*,\s*wat\s*,\s*wasm\s*,\s*validationError\s*,\s*hostImports\s*\};/, 'return { module: moduleModel, wat: wat, wasm: wasm, validationError: validationError, hostImports: hostImports };')
    .replace(/function\s+parseCFloatingLiteral\s*\(text\)\s*\{[\s\S]*?\n\}/, 'function parseCFloatingLiteral(text) {\n  return maiacParseFloat(text);\n}')
    .replace(/function\s+validateWat\s*\(wat\)\s*\{[\s\S]*?\n\}/, 'function validateWat(wat) { return { wasm: null, validationError: null }; }')
    .replace(/function\s+CompilationError\s*\(message,\s*nodeName\)\s*\{[\s\S]*?\n\}/, "function CompilationError(message, nodeName) {\n  return { name: 'CompilationError', message: nodeName ? (message + ' (' + nodeName + ')') : message };\n}")
    .replace(/function\s+encodeScalarInitializerBytes\s*\(value,\s*watType\s*=\s*'i32'\)\s*\{[\s\S]*?\n\}/, "function encodeScalarInitializerBytes(value, watType) {\n  return maiacEncodeScalarBytes(value, watType || 'i32');\n}")
    .replace(/new\s+WatAssembler\(\)/g, 'null')
    .replace(/new\s+WebAssembly\.Module\(wasm\)/g, 'null')
    .replace(/\bfunction\s+parseArguments\s*\([\s\S]*$/, '');

  ccSrc = ccSrc.replace(/\btry\s*\{\s*\n\s*const lvalue = resolveLValue\(primaryExpression \|\| node, context\);\s*\n\s*return emitUpdateLValueInstructions\([^)]*\);\s*\n\s*\}\s*catch\s*\(error\)\s*\{\s*\n[\s\S]*?throw error;\s*\n\s*\}/, 'const targetName = extractIdentifierFromNode(primaryExpression);\n    if (targetName) {\n      return emitUpdateInstructions(targetName, delta, context, { prefix: false, keepValue });\n    }\n    const lvalue = resolveLValue(primaryExpression || node, context);\n    return emitUpdateLValueInstructions(lvalue, delta, context, { prefix: false, keepValue });');
  ccSrc = removeTryKeywordBlocks(ccSrc);
  while (true) {
    const nextCc = removeTryKeywordBlocks(ccSrc);
    if (nextCc === ccSrc) break;
    ccSrc = nextCc;
  }

  let bundle = [
    helpers,
    cParserSrc,
    ppSrc,
    wtSrc,
    ccSrc,
    '\nfunction compileCToWat(source) { var r = compileSource(String(source), { validate: false, serializeParseTrees: false }); return r.wat; }\nfunction preprocessCSourceWasm(source) { return preprocessCSource(String(source), {}); }\n'
  ].join('\n');

  bundle = bundle
    .replace(/\.filter\(Boolean\)/g, '.filter((x) => !!x)')
    .replace(/\.codePointAt\(/g, '.charCodeAt(')
    .replace(/\bBoolean\(/g, '!!(')
    .replace(/\bnew\s+CompilationError\(/g, 'CompilationError(')
    .replace(/\bnew\s+Error\(/g, 'maiacError(')
    .replace(/\bNumber\.parseInt\(/g, 'maiacParseInt(')
    .replace(/\bparseInt\(/g, 'maiacParseInt(')
    .replace(/\bparseFloat\(/g, 'maiacParseFloat(')
    .replace(/\bNumber\.isInteger\(/g, 'maiacIsInteger(')
    .replace(/\bNumber\.isSafeInteger\(/g, 'maiacIsSafeInteger(')
    .replace(/\bNumber\.isFinite\(/g, 'maiacIsFinite(')
    .replace(/\bMath\.floor\(/g, 'maiacFloor(')
    .replace(/\bMath\.ceil\(/g, 'maiacCeil(')
    .replace(/\bMath\.trunc\(/g, 'maiacTrunc(')
    .replace(/\bMath\.abs\(/g, 'maiacAbs(')
    .replace(/\bMath\.fround\(/g, 'maiacFround(')
    .replace(/'  '\.repeat\(/g, "maiacRepeat('  ', ")
    .replace(/' '\.repeat\(/g, "maiacRepeat(' ', ")
    .replace(/\$\$\{/g, '${"$"}${');

  fs.writeFileSync(outPath, bundle, 'utf8');
}

const bundleJs = path.join(OUT_DIR, 'maiac_bundle.js');
const bundleCpp = path.join(OUT_DIR, 'maiac_bundle.cpp');
const bundleC = path.join(OUT_DIR, 'maiac_bundle.c');
const bundleWat = path.join(OUT_DIR, 'maiac_bundle.wat');
const bundleWasm = path.join(DIST_DIR, 'maiac_bundle.wasm');

console.log('[1/6] Building bundle JS...');
buildBundleJs(bundleJs);

console.log('[2/6] Transpiling JS -> C++...');
execFileSync(
  process.execPath,
  [path.join(MAIAJS_DIR, 'compiler/ecmascript-compiler.js'), '--file', bundleJs, '--cpp-out', bundleCpp],
  { cwd: MAIAJS_DIR, stdio: 'inherit' }
);

console.log('[3/6] Transpiling C++ -> C...');
const cppStdout = execFileSync(
  process.execPath,
  [path.join(MAIAJS_DIR, 'maiacpp/compiler/cpp-compiler.js'), bundleCpp],
  { cwd: MAIAJS_DIR, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
);
if (cppStdout.includes('Parser falhou')) {
  const errLine = cppStdout.split(/\r?\n/).find(l => l.includes('at line ') || l.includes('Parser falhou')) || 'C++ parse failed';
  throw new Error('cpp-compiler failed: ' + errLine);
}
let cCode = cppStdout.split(/\r?\n/).slice(2).join('\n');
cCode = cCode.replace(/\\u000073/g, ';').replace(/\\\\073/g, ';').replace(/\\073/g, ';').replace(/\\173/g, '{').replace(/\\175/g, '}');
cCode = cCode.replace(
  'extern const char* __String__fromCharCode(void* p1);',
  'const char* __String__fromCharCode(void* p1) { char* buf = (char*)__malloc(2); buf[0] = (char)(((int)p1) & 255); buf[1] = 0; return (const char*)buf; }'
);
cCode = cCode.replace(
  'extern int __Number(void* p1);',
  'double maiacParseFloat__pv(void* text);\nint __Number(void* p1) { unsigned long addr = (unsigned long)p1; if (addr >= 1024) return (int)maiacParseFloat__pv((void*)p1); return (int)addr; }'
);
fs.writeFileSync(bundleC, cCode, 'utf8');

console.log('[4/6] Patching WASM runtime...');
execFileSync(
  process.execPath,
  [path.join(MAIAJS_DIR, 'tools/wasm/patch_bundle_c_runtime.js'), bundleC],
  { cwd: MAIAJS_DIR, stdio: 'inherit' }
);

console.log('[5/6] Compiling C -> WAT...');
const cToWatScript = `
const fs = require('fs');
const { compileSource } = require(${JSON.stringify(path.join(COMP_DIR, 'c-compiler.js'))});
const src = fs.readFileSync(${JSON.stringify(bundleC)}, 'utf8');
const r = compileSource(src, { validate: false, serializeParseTrees: false });
fs.writeFileSync(${JSON.stringify(bundleWat)}, r.wat, 'utf8');
`;
execFileSync(process.execPath, ['--max-old-space-size=8192', '-e', cToWatScript], {
  cwd: ROOT_DIR,
  stdio: 'inherit'
});

console.log('[6/6] Assembling WAT -> WASM...');
const watToWasmScript = `
const fs = require('fs');
const WatAssembler = require(${JSON.stringify(path.join(MAIAWASM_DIR, 'assembler/wat-assembler.js'))});
const wat = fs.readFileSync(${JSON.stringify(bundleWat)}, 'utf8');
const wasm = new WatAssembler().assemble(wat);
new WebAssembly.Module(wasm);
fs.writeFileSync(${JSON.stringify(bundleWasm)}, wasm);
fs.unlinkSync(${JSON.stringify(bundleWat)});
console.log('[build-wasm] Generated ' + ${JSON.stringify(bundleWasm)} + ' (' + wasm.length + ' bytes)');
`;
execFileSync(process.execPath, ['--max-old-space-size=4096', '-e', watToWasmScript], {
  cwd: ROOT_DIR,
  stdio: 'inherit'
});
