'use strict';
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

class Lexer {
  constructor(input) {
    this.input = input;
    this.position = 0;
    this.tokens = [];
    this.charClassDepth = 0;
    this.templateDepth = 0;
    this.templateBraceDepthStack = [];
    this.tokenPatterns = [    { type: 'TOKEN__3B_', regex: /^;/ },    { type: 'TOKEN_auto', regex: /^auto/ },    { type: 'TOKEN_register', regex: /^register/ },    { type: 'TOKEN_static', regex: /^static/ },    { type: 'TOKEN_extern', regex: /^extern/ },    { type: 'TOKEN_typedef', regex: /^typedef/ },    { type: 'TOKEN_void', regex: /^void/ },    { type: 'TOKEN_char', regex: /^char/ },    { type: 'TOKEN_short', regex: /^short/ },    { type: 'TOKEN_int', regex: /^int/ },    { type: 'TOKEN_long', regex: /^long/ },    { type: 'TOKEN_float', regex: /^float/ },    { type: 'TOKEN_double', regex: /^double/ },    { type: 'TOKEN_signed', regex: /^signed/ },    { type: 'TOKEN_unsigned', regex: /^unsigned/ },    { type: 'TOKEN_const', regex: /^const/ },    { type: 'TOKEN_volatile', regex: /^volatile/ },    { type: 'TOKEN__7B_', regex: /^\{/ },    { type: 'TOKEN__7D_', regex: /^\}/ },    { type: 'TOKEN_struct', regex: /^struct/ },    { type: 'TOKEN_union', regex: /^union/ },    { type: 'TOKEN__2C_', regex: /^,/ },    { type: 'TOKEN__3D_', regex: /^=/ },    { type: 'TOKEN__3A_', regex: /^:/ },    { type: 'TOKEN_enum', regex: /^enum/ },    { type: 'TOKEN__28_', regex: /^\(/ },    { type: 'TOKEN__29_', regex: /^\)/ },    { type: 'TOKEN__5B_', regex: /^\[/ },    { type: 'TOKEN__5D_', regex: /^\]/ },    { type: 'TOKEN__2A_', regex: /^\*/ },    { type: 'TOKEN__2E__2E__2E_', regex: /^\.\.\./ },    { type: 'TOKEN__2E_', regex: /^\./ },    { type: 'TOKEN_case', regex: /^case/ },    { type: 'TOKEN_default', regex: /^default/ },    { type: 'TOKEN_if', regex: /^if/ },    { type: 'TOKEN_else', regex: /^else/ },    { type: 'TOKEN_switch', regex: /^switch/ },    { type: 'TOKEN_while', regex: /^while/ },    { type: 'TOKEN_do', regex: /^do/ },    { type: 'TOKEN_for', regex: /^for/ },    { type: 'TOKEN_goto', regex: /^goto/ },    { type: 'TOKEN_continue', regex: /^continue/ },    { type: 'TOKEN_break', regex: /^break/ },    { type: 'TOKEN_return', regex: /^return/ },    { type: 'TOKEN__2A__3D_', regex: /^\*=/ },    { type: 'TOKEN__2F__3D_', regex: /^\/=/ },    { type: 'TOKEN__25__3D_', regex: /^%=/ },    { type: 'TOKEN__2B__3D_', regex: /^\+=/ },    { type: 'TOKEN__2D__3D_', regex: /^-=/ },    { type: 'TOKEN__3C__3C__3D_', regex: /^<<=/ },    { type: 'TOKEN__3E__3E__3D_', regex: /^>>=/ },    { type: 'TOKEN__26__3D_', regex: /^&=/ },    { type: 'TOKEN__5E__3D_', regex: /^\^=/ },    { type: 'TOKEN__7C__3D_', regex: /^\|=/ },    { type: 'TOKEN__3F_', regex: /^\?/ },    { type: 'TOKEN__7C__7C_', regex: /^\|\|/ },    { type: 'TOKEN__26__26_', regex: /^&&/ },    { type: 'TOKEN__7C_', regex: /^\|/ },    { type: 'TOKEN__5E_', regex: /^\^/ },    { type: 'TOKEN__26_', regex: /^&/ },    { type: 'TOKEN__3D__3D_', regex: /^==/ },    { type: 'TOKEN__21__3D_', regex: /^!=/ },    { type: 'TOKEN__3C_', regex: /^</ },    { type: 'TOKEN__3E_', regex: /^>/ },    { type: 'TOKEN__3C__3D_', regex: /^<=/ },    { type: 'TOKEN__3E__3D_', regex: /^>=/ },    { type: 'TOKEN__3C__3C_', regex: /^<</ },    { type: 'TOKEN__3E__3E_', regex: /^>>/ },    { type: 'TOKEN__2B_', regex: /^\+/ },    { type: 'TOKEN__2D_', regex: /^-/ },    { type: 'TOKEN__2F_', regex: /^\// },    { type: 'TOKEN__25_', regex: /^%/ },    { type: 'TOKEN__2B__2B_', regex: /^\+\+/ },    { type: 'TOKEN__2D__2D_', regex: /^--/ },    { type: 'TOKEN_sizeof', regex: /^sizeof/ },    { type: 'TOKEN__7E_', regex: /^~/ },    { type: 'TOKEN__21_', regex: /^!/ },    { type: 'TOKEN__2D__3E_', regex: /^->/ },    { type: 'Identifier', regex: /^(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))|[0-9]|·|[\u0300-\u036f]|[\u203f-\u2040]))*/ },    { type: 'IntegerConstant', regex: /^(?:[1-9](?:[0-9])*|0(?:[0-7])*|0[xX](?:[0-9a-fA-F])+|0[bB](?:[01])+)(?:(?:[uU](?:[lL])?|[lL](?:[uU])?))?/ },    { type: 'FloatingConstant', regex: /^(?:(?:(?:[0-9])+\.(?:[0-9])*(?:[eE](?:[+-])?(?:[0-9])+)?(?:[fFlL])?|\.(?:[0-9])+(?:[eE](?:[+-])?(?:[0-9])+)?(?:[fFlL])?|(?:[0-9])+[eE](?:[+-])?(?:[0-9])+(?:[fFlL])?|(?:[0-9])+[fFlL])|(?:0[xX](?:(?:[0-9a-fA-F])+\.(?:[0-9a-fA-F])*|\.(?:[0-9a-fA-F])+|(?:[0-9a-fA-F])+)[pP](?:[+-])?(?:[0-9])+(?:[fFlL])?|0[xX](?:(?:[0-9a-fA-F])+\.(?:[0-9a-fA-F])*|\.(?:[0-9a-fA-F])+|(?:[0-9a-fA-F])+)[pP](?:[+-])?(?:[0-9])+(?:[fFlL])?))/ },    { type: 'CharacterConstant', regex: /^(?:\\\\)?'(?:(?:[\u0020-\u0026]|[\u0028-\u005b]|[\u005d-\u007e]|(?:\\['"?\\abfnrtv]|\\[0-7](?:[0-7])?(?:[0-7])?|\\[xX](?:[0-9a-fA-F])+|(?:\\u[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]|\\U[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]))))+'/ },    { type: 'StringLiteral', regex: /^"(?:(?:[#-[!]|[\u005d-\u007e]|[\u0080-\ud7ff]|(?:[\ue000-\uffff]|[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff])| |\u0009|(?:\\['"?\\abfnrtv]|\\[0-7](?:[0-7])?(?:[0-7])?|\\[xX](?:[0-9a-fA-F])+|(?:\\u[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]|\\U[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]))))*"/ },    { type: 'skip', regex: /^(?:[\u0009\u000A\u000D\u0020]+|\/\/[^\n]*\n?|\/\*(?!\s*ws\s*:)[\s\S]*?\*\/)+/, skip: true },    { type: 'Comment', regex: /^(?:\/\*(?:(?:[^*]|\*[^/]))*\*\/|\/\/(?:[^\\n\\r])*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S])))/ },    { type: 'PreprocessingDirective', regex: /^(?:(?:#(?:(?: |\u0009|\u000b|\u000c))*define(?:(?: |\u0009|\u000b|\u000c))+(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))|[0-9]|·|[\u0300-\u036f]|[\u203f-\u2040]))*(?:(?:(?:(?:(?: |\u0009|\u000b|\u000c))+(?:(?:[\u0020-\u007e]|\u0009))+))?(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|\((?:(?: |\u0009|\u000b|\u000c))*(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))|[0-9]|·|[\u0300-\u036f]|[\u203f-\u2040]))*(?:(?:(?:(?: |\u0009|\u000b|\u000c))*,(?:(?: |\u0009|\u000b|\u000c))*(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))|[0-9]|·|[\u0300-\u036f]|[\u203f-\u2040]))*))*(?:(?:(?:(?: |\u0009|\u000b|\u000c))*,(?:(?: |\u0009|\u000b|\u000c))*\.\.\.))?|\.\.\.))?(?:(?: |\u0009|\u000b|\u000c))*\)(?:(?:(?:(?: |\u0009|\u000b|\u000c))+(?:(?:[\u0020-\u007e]|\u0009))+))?(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S])))|#(?:(?: |\u0009|\u000b|\u000c))*undef(?:(?: |\u0009|\u000b|\u000c))+(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))|[0-9]|·|[\u0300-\u036f]|[\u203f-\u2040]))*(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*include(?:(?: |\u0009|\u000b|\u000c))+(?:<(?:(?:[\u0020-\u003d]|[\u003f-\u007e]|\u0009))+>|"(?:(?:[\u0020-\u0021]|[\u0023-\u007e]|\u0009))*")(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*line(?:(?: |\u0009|\u000b|\u000c))+(?:[1-9](?:[0-9])*|0(?:[0-7])*|0[xX](?:[0-9a-fA-F])+|0[bB](?:[01])+)(?:(?:[uU](?:[lL])?|[lL](?:[uU])?))?(?:(?:(?:(?: |\u0009|\u000b|\u000c))+(?:<(?:(?:[\u0020-\u003d]|[\u003f-\u007e]|\u0009))+>|"(?:(?:[\u0020-\u0021]|[\u0023-\u007e]|\u0009))*")))?(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*error(?:(?:(?:(?: |\u0009|\u000b|\u000c))+(?:(?:[\u0020-\u007e]|\u0009))+))?(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*pragma(?:(?:(?:(?: |\u0009|\u000b|\u000c))+(?:(?:[\u0020-\u007e]|\u0009))+))?(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S])))|(?:#(?:(?: |\u0009|\u000b|\u000c))*if(?:(?: |\u0009|\u000b|\u000c))+(?:(?:(?:[\u0020-\u007e]|\u0009))+)?(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*ifdef(?:(?: |\u0009|\u000b|\u000c))+(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))|[0-9]|·|[\u0300-\u036f]|[\u203f-\u2040]))*(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*ifndef(?:(?: |\u0009|\u000b|\u000c))+(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))(?:(?:(?:[A-Z]|_|[a-z]|[\u00c0-\u00d6]|[\u00d8-\u00f6]|[\u00f8-\u02ff]|[\u0370-\u037d]|[\u037f-\u1fff]|[\u200c-\u200d]|[\u2070-\u218f]|[\u2c00-\u2fef]|[\u3001-\ud7ff]|[\uf900-\ufdcf]|[\ufdf0-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udb7e][\udc00-\udfff]|[\udb7f][\udc00-\udfff]))|[0-9]|·|[\u0300-\u036f]|[\u203f-\u2040]))*(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S])))|#(?:(?: |\u0009|\u000b|\u000c))*elif(?:(?: |\u0009|\u000b|\u000c))+(?:(?:(?:[\u0020-\u007e]|\u0009))+)?(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*else(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*endif(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|#(?:(?: |\u0009|\u000b|\u000c))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S])))/ },    ];
  }

  isTemplateSpanPattern(pos, kind) {
    // Deterministic scan to avoid regex escaping issues in generated code.
    if (this.input[pos] !== '}') return false;
    const BACKTICK = String.fromCharCode(96);
    const max = Math.min(this.input.length, pos + 256);
    let i = pos + 1;
    while (i < max) {
      const ch = this.input[i];
      const next = this.input[i + 1];

      if (ch === '\\') {
        i += 2;
        continue;
      }

      if (ch === '$' && next === '{') {
        return kind === 'TemplateMiddle';
      }

      if (ch === BACKTICK) {
        return kind === 'TemplateTail';
      }

      i++;
    }
    return false;
  }

  enterTemplateSpan() {
    this.templateDepth++;
    this.templateBraceDepthStack.push(0);
  }

  exitTemplateSpan() {
    if (this.templateDepth > 0) {
      this.templateDepth--;
    }
    if (this.templateBraceDepthStack.length > 0) {
      this.templateBraceDepthStack.pop();
    }
  }

  currentTemplateBraceDepth() {
    return this.templateBraceDepthStack.length === 0
      ? 0
      : this.templateBraceDepthStack[this.templateBraceDepthStack.length - 1];
  }

  incrementTemplateBraceDepth() {
    if (this.templateBraceDepthStack.length > 0) {
      this.templateBraceDepthStack[this.templateBraceDepthStack.length - 1] += 1;
    }
  }

  decrementTemplateBraceDepth() {
    const index = this.templateBraceDepthStack.length - 1;
    if (index >= 0 && this.templateBraceDepthStack[index] > 0) {
      this.templateBraceDepthStack[index] -= 1;
    }
  }
  
  tokenize() {
    while (this.position < this.input.length) {
      let bestPattern = null;
      let bestMatch = null;
      const candidates = [];
      const remainingLen = this.input.length - this.position;
      let windowSize = remainingLen < 4096 ? remainingLen : 4096;
      const startCh = this.input[this.position];
      if (startCh === '"' || startCh === "'" || startCh === String.fromCharCode(96)) {
        let j = this.position + 1;
        while (j < this.input.length) {
          const c = this.input[j];
          if (c === '\\') {
            j += 2;
            continue;
          }
          if (c === startCh) {
            j++;
            break;
          }
          j++;
        }
        const needed = j - this.position;
        if (needed > windowSize) {
          windowSize = needed < remainingLen ? needed : remainingLen;
        }
      } else if (startCh === '/') {
        if (this.input[this.position + 1] === '*') {
          const closeComment = this.input.indexOf('*/', this.position + 2);
          const needed = closeComment >= 0 ? (closeComment + 2 - this.position) : remainingLen;
          if (needed > windowSize) {
            windowSize = needed < remainingLen ? needed : remainingLen;
          }
        } else if (this.input[this.position + 1] !== '/') {
          const nlPos = this.input.indexOf('\n', this.position + 1);
          const needed = nlPos >= 0 ? (nlPos + 1 - this.position) : remainingLen;
          if (needed > windowSize) {
            windowSize = needed < remainingLen ? needed : remainingLen;
          }
        }
      }

      const isGenericNameType = (type) => (
        type === 'Name' || type === 'NameChar' || type === 'NameStartChar'
      );

      while (true) {
        let remainingInput = this.input.substring(this.position, this.position + windowSize);
        bestPattern = null;
        bestMatch = null;
        candidates.length = 0;

        for (const pattern of this.tokenPatterns) {
          // Template spans are synthesized only when a closing brace ends the
          // active interpolation. Their raw patterns must not consume ordinary
          // braces from nested expressions.
          if (pattern.type === 'TemplateMiddle' || pattern.type === 'TemplateTail') {
            continue;
          }

          const regex = pattern.regex;
          let match = remainingInput.match(regex);
          while (match && match.index === 0 && match[0].length === windowSize && this.position + windowSize < this.input.length) {
            const nextWindowSize = windowSize * 2;
            windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
            remainingInput = this.input.substring(this.position, this.position + windowSize);
            match = remainingInput.match(regex);
          }

          if (match && match.index === 0 && match[0].length > 0) {
            let effectivePattern = pattern;
            let effectiveMatch = match;
            // When parsing template expressions, disambiguate closing brace as template span boundary.
            if (this.templateDepth > 0
              && pattern.type === 'TOKEN__7D_'
              && this.currentTemplateBraceDepth() === 0) {
              if (this.isTemplateSpanPattern(this.position, 'TemplateMiddle')) {
                const templateMiddle = this.tokenPatterns.find((candidate) => candidate.type === 'TemplateMiddle');
                let templateMatch = templateMiddle
                  ? remainingInput.match(templateMiddle.regex)
                  : null;
                while (templateMatch && templateMatch.index === 0 && templateMatch[0].length === windowSize && this.position + windowSize < this.input.length) {
                  const nextWindowSize = windowSize * 2;
                  windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
                  remainingInput = this.input.substring(this.position, this.position + windowSize);
                  templateMatch = remainingInput.match(templateMiddle.regex);
                }
                if (templateMatch && templateMatch.index === 0 && templateMatch[0].length > 0) {
                  effectivePattern = templateMiddle;
                  effectiveMatch = templateMatch;
                }
              } else if (this.isTemplateSpanPattern(this.position, 'TemplateTail')) {
                const templateTail = this.tokenPatterns.find((candidate) => candidate.type === 'TemplateTail');
                let templateMatch = templateTail
                  ? remainingInput.match(templateTail.regex)
                  : null;
                while (templateMatch && templateMatch.index === 0 && templateMatch[0].length === windowSize && this.position + windowSize < this.input.length) {
                  const nextWindowSize = windowSize * 2;
                  windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
                  remainingInput = this.input.substring(this.position, this.position + windowSize);
                  templateMatch = remainingInput.match(templateTail.regex);
                }
                if (templateMatch && templateMatch.index === 0 && templateMatch[0].length > 0) {
                  effectivePattern = templateTail;
                  effectiveMatch = templateMatch;
                }
              }
            }

            candidates.push({ pattern: effectivePattern, match: effectiveMatch });
            if (!bestMatch
                || effectiveMatch[0].length > bestMatch[0].length
                || (effectiveMatch[0].length === bestMatch[0].length && effectivePattern.skip && !bestPattern.skip)
                || (effectiveMatch[0].length === bestMatch[0].length
                    && bestPattern
                    && isGenericNameType(bestPattern.type)
                    && !isGenericNameType(effectivePattern.type))) {
              bestPattern = effectivePattern;
              bestMatch = effectiveMatch;
            }
          }
        }

        if (bestMatch || windowSize >= remainingLen) {
          break;
        }
        const nextWindowSize = windowSize * 2;
        windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
      }

      // Inside character classes, prefer Char/CharCode/CharRange-like tokens
      // over generic global terminals such as '?>' that can overmatch.
      if (this.charClassDepth > 0 && candidates.length > 0) {
        const preferredTypes = new Set(['CharCodeRange', 'CharRange', 'CharCode', 'Char', 'TOKEN__5D_']);
        const preferred = candidates.filter(c => preferredTypes.has(c.pattern.type));
        if (preferred.length > 0) {
          let localBest = preferred[0];
          for (const c of preferred) {
            if (c.match[0].length > localBest.match[0].length) {
              localBest = c;
            }
          }
          bestPattern = localBest.pattern;
          bestMatch = localBest.match;
        }
      }

      // If current input starts with whitespace and a skip token is available,
      // prefer skipping whitespace first instead of consuming it as grammar data.
      if (candidates.length > 0 && /^\s/.test(this.input.substring(this.position, this.position + 1))) {
        const skipCandidates = candidates.filter(c => c.pattern.skip);
        if (skipCandidates.length > 0) {
          let localBest = skipCandidates[0];
          for (const c of skipCandidates) {
            if (c.match[0].length > localBest.match[0].length) {
              localBest = c;
            }
          }
          bestPattern = localBest.pattern;
          bestMatch = localBest.match;
        }
      }

      if (!bestMatch) {
        throw maiacError(`Unexpected character at position ${this.position}: '${this.input[this.position]}'`);
      }

      if (!bestPattern.skip) {
        const matchedToken = {
          type: bestPattern.type,
          value: bestMatch[0],
          start: this.position,
          end: this.position + bestMatch[0].length
        };
        this.tokens.push(matchedToken);

        if (bestPattern.type === 'TOKEN__5B_' || bestPattern.type === 'TOKEN__5B__5E_') {
          this.charClassDepth++;
        } else if (bestPattern.type === 'TOKEN__5D_' && this.charClassDepth > 0) {
          this.charClassDepth--;
        } else if (bestPattern.type === 'TOKEN__7B_' && this.templateDepth > 0) {
          this.incrementTemplateBraceDepth();
        } else if (bestPattern.type === 'TOKEN__7D_' && this.templateDepth > 0) {
          this.decrementTemplateBraceDepth();
        } else if (bestPattern.type === 'TemplateHead') {
          this.enterTemplateSpan();
        } else if (bestPattern.type === 'TemplateTail') {
          this.exitTemplateSpan();
        }
      }

      this.position += bestMatch[0].length;
    }
    
    // Add EOF token
    this.tokens.push({
      type: 'EOF',
      value: '',
      start: this.position,
      end: this.position
    });
    
    return this.tokens;
  }
}

class Parser {
  constructor(input, eventHandler = null) {
    this.lexer = new Lexer(input);
    this.tokens = this.lexer.tokenize();
    this.position = 0;
    this.errors = [];
    this._lastError = null;
    this.eventHandler = eventHandler;
    this.failureMemo = new Set();
    this.successMemo = new Map();
    this._canMemoSuccess = !eventHandler || typeof eventHandler.appendNode === 'function';
  }
  
  peek(offset = 0) {
    return this.tokens[this.position + offset];
  }
  
  consume(expectedType) {
    const token = this.peek();
    if (!token || token.type !== expectedType) {
      const errObj = {
        expected: expectedType,
        found: token ? token.type : 'EOF',
        position: this.position
      };
      this._lastError = errObj;
      if (this.errors.length === 0 || this.position >= this.errors[this.errors.length - 1].position) {
        this.errors.length = 0;
        this.errors.push(errObj);
      }
      return false;
    }
    if (this.eventHandler && true) {
      ptcTerminal(this.eventHandler, expectedType, token.value, this.position);
    }
    this.position++;
    return true;
  }
  
  match(expectedType) {
    const token = this.peek();
    if (token && token.type === expectedType) {
      if (this.eventHandler && true) {
        ptcTerminal(this.eventHandler, expectedType, token.value, this.position);
      }
      this.position++;
      return true;
    }
    return false;
  }

  consumeContextual(expectedType) {
    const token = this.peek();
    if (token && token.type === expectedType) {
      return this.consume(expectedType);
    }

    const pattern = this.lexer.tokenPatterns.find((candidate) => candidate.type === expectedType);
    const match = pattern && token ? token.value.match(pattern.regex) : null;
    if (!match || match.index !== 0 || match[0].length !== token.value.length) {
      const errObj = {
        expected: expectedType,
        found: token ? token.type : 'EOF',
        position: this.position
      };
      this._lastError = errObj;
      if (this.errors.length === 0 || this.position >= this.errors[this.errors.length - 1].position) {
        this.errors.length = 0;
        this.errors.push(errObj);
      }
      return false;
    }

    if (this.eventHandler && true) {
      ptcTerminal(this.eventHandler, token.type, token.value, this.position);
    }
    this.position++;
    return true;
  }

  markEventState() {
    if (this.eventHandler && true) {
      return ptcCheckpoint(this.eventHandler);
    }
    return null;
  }

  restoreEventState(mark) {
    if (mark !== null && this.eventHandler && true) {
      ptcRestore(this.eventHandler, mark);
    }
  }
  
  getErrorMessage() {
    if (this.errors.length === 0) return 'No errors';
    const err = this.errors[0];
    return `Syntax error: expected ${err.expected}, got ${err.found}`;
  }
  parse() {
    if (!this.parsetranslationUnit()) {
      const err = this._lastError || this.errors[this.errors.length - 1];
      throw maiacError(err ? `Expected '${err.expected}', got '${err.found}'` : this.getErrorMessage());
    }
    const next = this.peek();
    if (!next && this.position === this.tokens.length) {
      return undefined;
    }
    if (!next || next.type !== 'EOF') {
      throw maiacError(`Unexpected token at end: ${next ? next.type : 'EOF(consumed)'}`);
    }
    return undefined;
  }
  parsetranslationUnit() {
    const __memoStart = this.position;
    const __memoKey = 'translationUnit@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'translationUnit', this.position);
    }
    const __ok = this._parsetranslationUnitBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'translationUnit', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'translationUnit', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetranslationUnitBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsetranslationUnitItem()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }

    return true;
  }
  parsetranslationUnitItem() {
    const __memoStart = this.position;
    const __memoKey = 'translationUnitItem@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'translationUnitItem', this.position);
    }
    const __ok = this._parsetranslationUnitItemBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'translationUnitItem', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'translationUnitItem', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetranslationUnitItemBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseexternalDeclaration()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('PreprocessingDirective')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('Comment')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseexternalDeclaration() {
    const __memoStart = this.position;
    const __memoKey = 'externalDeclaration@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'externalDeclaration', this.position);
    }
    const __ok = this._parseexternalDeclarationBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'externalDeclaration', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'externalDeclaration', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseexternalDeclarationBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsefunctionDefinition()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsedeclaration()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsefunctionDefinition() {
    const __memoStart = this.position;
    const __memoKey = 'functionDefinition@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'functionDefinition', this.position);
    }
    const __ok = this._parsefunctionDefinitionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'functionDefinition', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'functionDefinition', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsefunctionDefinitionBody() {
    // Optional: try parsing declarationSpecifiers
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedeclarationSpecifiers()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parsedeclarator()) { return false; }
    // Optional: try parsing declarationList
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedeclarationList()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parsecompoundStatement()) { return false; }

    return true;
  }
  parsedeclaration() {
    const __memoStart = this.position;
    const __memoKey = 'declaration@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'declaration', this.position);
    }
    const __ok = this._parsedeclarationBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'declaration', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'declaration', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedeclarationBody() {
    if (!this.parsedeclarationSpecifiers()) { return false; }
    // Optional: try parsing initDeclaratorList
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseinitDeclaratorList()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('TOKEN__3B_')) { return false; }

    return true;
  }
  parsedeclarationList() {
    const __memoStart = this.position;
    const __memoKey = 'declarationList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'declarationList', this.position);
    }
    const __ok = this._parsedeclarationListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'declarationList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'declarationList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedeclarationListBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsedeclaration()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }

    return true;
  }
  parsedeclarationSpecifiers() {
    const __memoStart = this.position;
    const __memoKey = 'declarationSpecifiers@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'declarationSpecifiers', this.position);
    }
    const __ok = this._parsedeclarationSpecifiersBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'declarationSpecifiers', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'declarationSpecifiers', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedeclarationSpecifiersBody() {
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedeclarationSpecifierPrefix()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }
    if (!this.parsetypeSpecifierSequence()) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedeclarationSpecifierSuffix()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parsedeclarationSpecifierPrefix() {
    const __memoStart = this.position;
    const __memoKey = 'declarationSpecifierPrefix@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'declarationSpecifierPrefix', this.position);
    }
    const __ok = this._parsedeclarationSpecifierPrefixBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'declarationSpecifierPrefix', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'declarationSpecifierPrefix', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedeclarationSpecifierPrefixBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsestorageClassSpecifier()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsetypeQualifier()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsedeclarationSpecifierSuffix() {
    const __memoStart = this.position;
    const __memoKey = 'declarationSpecifierSuffix@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'declarationSpecifierSuffix', this.position);
    }
    const __ok = this._parsedeclarationSpecifierSuffixBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'declarationSpecifierSuffix', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'declarationSpecifierSuffix', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedeclarationSpecifierSuffixBody() {
    if (!this.parsetypeQualifier()) { return false; }

    return true;
  }
  parsestorageClassSpecifier() {
    const __memoStart = this.position;
    const __memoKey = 'storageClassSpecifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'storageClassSpecifier', this.position);
    }
    const __ok = this._parsestorageClassSpecifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'storageClassSpecifier', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'storageClassSpecifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestorageClassSpecifierBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_auto')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_register')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN_static')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN_extern')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN_typedef')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsetypeSpecifier() {
    const __memoStart = this.position;
    const __memoKey = 'typeSpecifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'typeSpecifier', this.position);
    }
    const __ok = this._parsetypeSpecifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'typeSpecifier', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'typeSpecifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetypeSpecifierBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsebuiltinTypeSpecifier()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsenamedTypeSpecifier()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsetypeSpecifierSequence() {
    const __memoStart = this.position;
    const __memoKey = 'typeSpecifierSequence@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'typeSpecifierSequence', this.position);
    }
    const __ok = this._parsetypeSpecifierSequenceBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'typeSpecifierSequence', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'typeSpecifierSequence', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetypeSpecifierSequenceBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsebuiltinTypeSpecifier()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        _ok_1 = false;
      }
    }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsenamedTypeSpecifier()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsebuiltinTypeSpecifier() {
    const __memoStart = this.position;
    const __memoKey = 'builtinTypeSpecifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'builtinTypeSpecifier', this.position);
    }
    const __ok = this._parsebuiltinTypeSpecifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'builtinTypeSpecifier', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'builtinTypeSpecifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsebuiltinTypeSpecifierBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_void')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_char')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN_short')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN_int')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN_long')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN_float')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('TOKEN_double')) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('TOKEN_signed')) { _ok_8 = false; }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (!this.consume('TOKEN_unsigned')) { _ok_9 = false; }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsenamedTypeSpecifier() {
    const __memoStart = this.position;
    const __memoKey = 'namedTypeSpecifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'namedTypeSpecifier', this.position);
    }
    const __ok = this._parsenamedTypeSpecifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'namedTypeSpecifier', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'namedTypeSpecifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsenamedTypeSpecifierBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsestructOrUnionSpecifier()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseenumSpecifier()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.parsetypedefName()) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsetypeQualifier() {
    const __memoStart = this.position;
    const __memoKey = 'typeQualifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'typeQualifier', this.position);
    }
    const __ok = this._parsetypeQualifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'typeQualifier', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'typeQualifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetypeQualifierBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_const')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_volatile')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsestructOrUnionSpecifier() {
    const __memoStart = this.position;
    const __memoKey = 'structOrUnionSpecifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'structOrUnionSpecifier', this.position);
    }
    const __ok = this._parsestructOrUnionSpecifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'structOrUnionSpecifier', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'structOrUnionSpecifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestructOrUnionSpecifierBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsestructOrUnion()) { _ok_1 = false; }
      if (_ok_1) {
    if (this.match('Identifier')) { /* optional token matched */ }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__7B_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parsestructDeclarationList()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__7D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsestructOrUnion()) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('Identifier')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsestructOrUnion() {
    const __memoStart = this.position;
    const __memoKey = 'structOrUnion@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'structOrUnion', this.position);
    }
    const __ok = this._parsestructOrUnionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'structOrUnion', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'structOrUnion', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestructOrUnionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_struct')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_union')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsestructDeclarationList() {
    const __memoStart = this.position;
    const __memoKey = 'structDeclarationList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'structDeclarationList', this.position);
    }
    const __ok = this._parsestructDeclarationListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'structDeclarationList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'structDeclarationList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestructDeclarationListBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsestructDeclaration()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }

    return true;
  }
  parseinitDeclaratorList() {
    const __memoStart = this.position;
    const __memoKey = 'initDeclaratorList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'initDeclaratorList', this.position);
    }
    const __ok = this._parseinitDeclaratorListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'initDeclaratorList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'initDeclaratorList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseinitDeclaratorListBody() {
    if (!this.parseinitDeclarator()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseinitDeclarator()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseinitDeclarator() {
    const __memoStart = this.position;
    const __memoKey = 'initDeclarator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'initDeclarator', this.position);
    }
    const __ok = this._parseinitDeclaratorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'initDeclarator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'initDeclarator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseinitDeclaratorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsedeclarator()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__3D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseinitializer()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsedeclarator()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsestructDeclaration() {
    const __memoStart = this.position;
    const __memoKey = 'structDeclaration@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'structDeclaration', this.position);
    }
    const __ok = this._parsestructDeclarationBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'structDeclaration', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'structDeclaration', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestructDeclarationBody() {
    if (!this.parsespecifierQualifierList()) { return false; }
    if (!this.parsestructDeclaratorList()) { return false; }
    if (!this.consume('TOKEN__3B_')) { return false; }

    return true;
  }
  parsespecifierQualifierList() {
    const __memoStart = this.position;
    const __memoKey = 'specifierQualifierList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'specifierQualifierList', this.position);
    }
    const __ok = this._parsespecifierQualifierListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'specifierQualifierList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'specifierQualifierList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsespecifierQualifierListBody() {
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsetypeQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }
    if (!this.parsetypeSpecifierSequence()) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsetypeQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parsestructDeclaratorList() {
    const __memoStart = this.position;
    const __memoKey = 'structDeclaratorList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'structDeclaratorList', this.position);
    }
    const __ok = this._parsestructDeclaratorListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'structDeclaratorList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'structDeclaratorList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestructDeclaratorListBody() {
    if (!this.parsestructDeclarator()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parsestructDeclarator()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parsestructDeclarator() {
    const __memoStart = this.position;
    const __memoKey = 'structDeclarator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'structDeclarator', this.position);
    }
    const __ok = this._parsestructDeclaratorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'structDeclarator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'structDeclarator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestructDeclaratorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsedeclarator()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    // Optional: try parsing declarator
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedeclarator()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      if (_ok_2) {
    if (!this.consume('TOKEN__3A_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseconstantExpression()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseenumSpecifier() {
    const __memoStart = this.position;
    const __memoKey = 'enumSpecifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'enumSpecifier', this.position);
    }
    const __ok = this._parseenumSpecifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'enumSpecifier', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'enumSpecifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseenumSpecifierBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_enum')) { _ok_1 = false; }
      if (_ok_1) {
    if (this.match('Identifier')) { /* optional token matched */ }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__7B_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseenumeratorList()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__7D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_enum')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('Identifier')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseenumeratorList() {
    const __memoStart = this.position;
    const __memoKey = 'enumeratorList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'enumeratorList', this.position);
    }
    const __ok = this._parseenumeratorListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'enumeratorList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'enumeratorList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseenumeratorListBody() {
    if (!this.parseenumerator()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseenumerator()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseenumerator() {
    const __memoStart = this.position;
    const __memoKey = 'enumerator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'enumerator', this.position);
    }
    const __ok = this._parseenumeratorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'enumerator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'enumerator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseenumeratorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('Identifier')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__3D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseconstantExpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('Identifier')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsedeclarator() {
    const __memoStart = this.position;
    const __memoKey = 'declarator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'declarator', this.position);
    }
    const __ok = this._parsedeclaratorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'declarator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'declarator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedeclaratorBody() {
    // Optional: try parsing pointer
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsepointer()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parsedirectDeclarator()) { return false; }

    return true;
  }
  parsedirectDeclarator() {
    const __memoStart = this.position;
    const __memoKey = 'directDeclarator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'directDeclarator', this.position);
    }
    const __ok = this._parsedirectDeclaratorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'directDeclarator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'directDeclarator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedirectDeclaratorBody() {
    if (!this.parsedirectDeclaratorBase()) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedirectDeclaratorSuffix()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parsedirectDeclaratorBase() {
    const __memoStart = this.position;
    const __memoKey = 'directDeclaratorBase@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'directDeclaratorBase', this.position);
    }
    const __ok = this._parsedirectDeclaratorBaseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'directDeclaratorBase', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'directDeclaratorBase', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedirectDeclaratorBaseBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('Identifier')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parsedeclarator()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsedirectDeclaratorSuffix() {
    const __memoStart = this.position;
    const __memoKey = 'directDeclaratorSuffix@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'directDeclaratorSuffix', this.position);
    }
    const __ok = this._parsedirectDeclaratorSuffixBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'directDeclaratorSuffix', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'directDeclaratorSuffix', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedirectDeclaratorSuffixBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__5B_')) { _ok_1 = false; }
      if (_ok_1) {
    // Optional: try parsing constantExpression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseconstantExpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__5D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseparameterTypeList()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__28_')) { _ok_3 = false; }
      if (_ok_3) {
    // Optional: try parsing identifierList
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseidentifierList()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_3) {
    if (!this.consume('TOKEN__29_')) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsepointer() {
    const __memoStart = this.position;
    const __memoKey = 'pointer@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'pointer', this.position);
    }
    const __ok = this._parsepointerBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'pointer', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'pointer', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsepointerBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_1 = false; }
      if (_ok_1) {
    // Optional: try parsing typeQualifierList
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsetypeQualifierList()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
    if (!this.parsepointer()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_2 = false; }
      if (_ok_2) {
    // Optional: try parsing typeQualifierList
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsetypeQualifierList()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsetypeQualifierList() {
    const __memoStart = this.position;
    const __memoKey = 'typeQualifierList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'typeQualifierList', this.position);
    }
    const __ok = this._parsetypeQualifierListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'typeQualifierList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'typeQualifierList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetypeQualifierListBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsetypeQualifier()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }

    return true;
  }
  parseparameterTypeList() {
    const __memoStart = this.position;
    const __memoKey = 'parameterTypeList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'parameterTypeList', this.position);
    }
    const __ok = this._parseparameterTypeListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'parameterTypeList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'parameterTypeList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseparameterTypeListBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseparameterList()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__2E__2E__2E_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseparameterList()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseparameterList() {
    const __memoStart = this.position;
    const __memoKey = 'parameterList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'parameterList', this.position);
    }
    const __ok = this._parseparameterListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'parameterList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'parameterList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseparameterListBody() {
    if (!this.parseparameterDeclaration()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseparameterDeclaration()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseparameterDeclaration() {
    const __memoStart = this.position;
    const __memoKey = 'parameterDeclaration@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'parameterDeclaration', this.position);
    }
    const __ok = this._parseparameterDeclarationBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'parameterDeclaration', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'parameterDeclaration', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseparameterDeclarationBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsedeclarationSpecifiers()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parsedeclarator()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsedeclarationSpecifiers()) { _ok_2 = false; }
      if (_ok_2) {
    // Optional: try parsing abstractDeclarator
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseabstractDeclarator()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseidentifierList() {
    const __memoStart = this.position;
    const __memoKey = 'identifierList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'identifierList', this.position);
    }
    const __ok = this._parseidentifierListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'identifierList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'identifierList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseidentifierListBody() {
    if (!this.consume('Identifier')) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('Identifier')) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseinitializer() {
    const __memoStart = this.position;
    const __memoKey = 'initializer@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'initializer', this.position);
    }
    const __ok = this._parseinitializerBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'initializer', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'initializer', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseinitializerBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseassignmentExpression()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__7B_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseinitializerList()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__7D_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__7B_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseinitializerList()) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.consume('TOKEN__2C_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.consume('TOKEN__7D_')) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseinitializerList() {
    const __memoStart = this.position;
    const __memoKey = 'initializerList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'initializerList', this.position);
    }
    const __ok = this._parseinitializerListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'initializerList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'initializerList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseinitializerListBody() {
    // Optional: try parsing designation
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedesignation()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseinitializer()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    // Optional: try parsing designation
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedesignation()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
    if (!this.parseinitializer()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parsedesignation() {
    const __memoStart = this.position;
    const __memoKey = 'designation@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'designation', this.position);
    }
    const __ok = this._parsedesignationBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'designation', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'designation', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedesignationBody() {
    if (!this.parsedesignatorList()) { return false; }
    if (!this.consume('TOKEN__3D_')) { return false; }

    return true;
  }
  parsedesignatorList() {
    const __memoStart = this.position;
    const __memoKey = 'designatorList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'designatorList', this.position);
    }
    const __ok = this._parsedesignatorListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'designatorList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'designatorList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedesignatorListBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsedesignator()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }

    return true;
  }
  parsedesignator() {
    const __memoStart = this.position;
    const __memoKey = 'designator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'designator', this.position);
    }
    const __ok = this._parsedesignatorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'designator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'designator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedesignatorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__5B_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseconstantExpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__5D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2E_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('Identifier')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsetypeName() {
    const __memoStart = this.position;
    const __memoKey = 'typeName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'typeName', this.position);
    }
    const __ok = this._parsetypeNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'typeName', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'typeName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetypeNameBody() {
    if (!this.parsespecifierQualifierList()) { return false; }
    // Optional: try parsing abstractDeclarator
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseabstractDeclarator()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseabstractDeclarator() {
    const __memoStart = this.position;
    const __memoKey = 'abstractDeclarator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'abstractDeclarator', this.position);
    }
    const __ok = this._parseabstractDeclaratorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'abstractDeclarator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'abstractDeclarator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseabstractDeclaratorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsepointer()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    // Optional: try parsing pointer
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsepointer()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      if (_ok_2) {
    if (!this.parsedirectAbstractDeclarator()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsedirectAbstractDeclarator() {
    const __memoStart = this.position;
    const __memoKey = 'directAbstractDeclarator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'directAbstractDeclarator', this.position);
    }
    const __ok = this._parsedirectAbstractDeclaratorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'directAbstractDeclarator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'directAbstractDeclarator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedirectAbstractDeclaratorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseabstractDeclarator()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsedirectAbstractDeclaratorSuffix()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsedirectAbstractDeclaratorSuffix()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        _ok_2 = false;
      }
    }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsedirectAbstractDeclaratorSuffix() {
    const __memoStart = this.position;
    const __memoKey = 'directAbstractDeclaratorSuffix@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'directAbstractDeclaratorSuffix', this.position);
    }
    const __ok = this._parsedirectAbstractDeclaratorSuffixBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'directAbstractDeclaratorSuffix', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'directAbstractDeclaratorSuffix', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsedirectAbstractDeclaratorSuffixBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__5B_')) { _ok_1 = false; }
      if (_ok_1) {
    // Optional: try parsing constantExpression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseconstantExpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__5D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      if (_ok_2) {
    // Optional: try parsing parameterTypeList
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseparameterTypeList()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsetypedefName() {
    const __memoStart = this.position;
    const __memoKey = 'typedefName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'typedefName', this.position);
    }
    const __ok = this._parsetypedefNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'typedefName', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'typedefName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsetypedefNameBody() {
    if (!this.consume('Identifier')) { return false; }

    return true;
  }
  parsestatement() {
    const __memoStart = this.position;
    const __memoKey = 'statement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'statement', this.position);
    }
    const __ok = this._parsestatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'statement', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'statement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestatementBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parselabeledStatement()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseexpressionStatement()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.parsecompoundStatement()) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.parseselectionStatement()) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.parseiterationStatement()) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.parsejumpStatement()) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('Comment')) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parselabeledStatement() {
    const __memoStart = this.position;
    const __memoKey = 'labeledStatement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'labeledStatement', this.position);
    }
    const __ok = this._parselabeledStatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'labeledStatement', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'labeledStatement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parselabeledStatementBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('Identifier')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__3A_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parsestatement()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_case')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseconstantExpression()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__3A_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parsestatement()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN_default')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('TOKEN__3A_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.parsestatement()) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseexpressionStatement() {
    const __memoStart = this.position;
    const __memoKey = 'expressionStatement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'expressionStatement', this.position);
    }
    const __ok = this._parseexpressionStatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'expressionStatement', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'expressionStatement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseexpressionStatementBody() {
    // Optional: try parsing expression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseexpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('TOKEN__3B_')) { return false; }

    return true;
  }
  parsecompoundStatement() {
    const __memoStart = this.position;
    const __memoKey = 'compoundStatement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'compoundStatement', this.position);
    }
    const __ok = this._parsecompoundStatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'compoundStatement', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'compoundStatement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsecompoundStatementBody() {
    if (!this.consume('TOKEN__7B_')) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseblockItem()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }
    if (!this.consume('TOKEN__7D_')) { return false; }

    return true;
  }
  parseblockItem() {
    const __memoStart = this.position;
    const __memoKey = 'blockItem@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'blockItem', this.position);
    }
    const __ok = this._parseblockItemBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'blockItem', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'blockItem', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseblockItemBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsestatement()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parsedeclaration()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsestatementList() {
    const __memoStart = this.position;
    const __memoKey = 'statementList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'statementList', this.position);
    }
    const __ok = this._parsestatementListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'statementList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'statementList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsestatementListBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parsestatement()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }

    return true;
  }
  parseselectionStatement() {
    const __memoStart = this.position;
    const __memoKey = 'selectionStatement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'selectionStatement', this.position);
    }
    const __ok = this._parseselectionStatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'selectionStatement', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'selectionStatement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseselectionStatementBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_if')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseexpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parsestatement()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN_else')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parsestatement()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_if')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseexpression()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parsestatement()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN_switch')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('TOKEN__28_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.parseexpression()) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.consume('TOKEN__29_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.parsestatement()) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseiterationStatement() {
    const __memoStart = this.position;
    const __memoKey = 'iterationStatement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'iterationStatement', this.position);
    }
    const __ok = this._parseiterationStatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'iterationStatement', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'iterationStatement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseiterationStatementBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_while')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseexpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parsestatement()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_do')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parsestatement()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN_while')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseexpression()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__3B_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN_for')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('TOKEN__28_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.parsedeclaration()) { _ok_3 = false; }
      }
      if (_ok_3) {
    // Optional: try parsing expression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseexpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_3) {
    if (!this.consume('TOKEN__3B_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    // Optional: try parsing expression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseexpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_3) {
    if (!this.consume('TOKEN__29_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.parsestatement()) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN_for')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.consume('TOKEN__28_')) { _ok_4 = false; }
      }
      if (_ok_4) {
    // Optional: try parsing expression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseexpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__3B_')) { _ok_4 = false; }
      }
      if (_ok_4) {
    // Optional: try parsing expression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseexpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__3B_')) { _ok_4 = false; }
      }
      if (_ok_4) {
    // Optional: try parsing expression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseexpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__29_')) { _ok_4 = false; }
      }
      if (_ok_4) {
    if (!this.parsestatement()) { _ok_4 = false; }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsejumpStatement() {
    const __memoStart = this.position;
    const __memoKey = 'jumpStatement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'jumpStatement', this.position);
    }
    const __ok = this._parsejumpStatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'jumpStatement', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'jumpStatement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsejumpStatementBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN_goto')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('Identifier')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__3B_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN_continue')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('TOKEN__3B_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN_break')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('TOKEN__3B_')) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN_return')) { _ok_4 = false; }
      if (_ok_4) {
    // Optional: try parsing expression
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseexpression()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__3B_')) { _ok_4 = false; }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseexpression() {
    const __memoStart = this.position;
    const __memoKey = 'expression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'expression', this.position);
    }
    const __ok = this._parseexpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'expression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'expression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseexpressionBody() {
    if (!this.parseassignmentExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseassignmentExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseassignmentExpression() {
    const __memoStart = this.position;
    const __memoKey = 'assignmentExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'assignmentExpression', this.position);
    }
    const __ok = this._parseassignmentExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'assignmentExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'assignmentExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseassignmentExpressionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseconditionalExpression()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseassignmentOperator()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseassignmentExpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseconditionalExpression()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseassignmentOperator() {
    const __memoStart = this.position;
    const __memoKey = 'assignmentOperator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'assignmentOperator', this.position);
    }
    const __ok = this._parseassignmentOperatorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'assignmentOperator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'assignmentOperator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseassignmentOperatorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__3D_')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2A__3D_')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__2F__3D_')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__25__3D_')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2B__3D_')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN__2D__3D_')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('TOKEN__3C__3C__3D_')) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('TOKEN__3E__3E__3D_')) { _ok_8 = false; }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (!this.consume('TOKEN__26__3D_')) { _ok_9 = false; }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_10 = true;
    if (!this.consume('TOKEN__5E__3D_')) { _ok_10 = false; }
      if (_ok_10) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_11 = true;
    if (!this.consume('TOKEN__7C__3D_')) { _ok_11 = false; }
      if (_ok_11) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseconditionalExpression() {
    const __memoStart = this.position;
    const __memoKey = 'conditionalExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'conditionalExpression', this.position);
    }
    const __ok = this._parseconditionalExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'conditionalExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'conditionalExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseconditionalExpressionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parselogicalOrExpression()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__3F_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseexpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__3A_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseconditionalExpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parselogicalOrExpression()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseconstantExpression() {
    const __memoStart = this.position;
    const __memoKey = 'constantExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'constantExpression', this.position);
    }
    const __ok = this._parseconstantExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'constantExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'constantExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseconstantExpressionBody() {
    if (!this.parseconditionalExpression()) { return false; }

    return true;
  }
  parselogicalOrExpression() {
    const __memoStart = this.position;
    const __memoKey = 'logicalOrExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'logicalOrExpression', this.position);
    }
    const __ok = this._parselogicalOrExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'logicalOrExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'logicalOrExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parselogicalOrExpressionBody() {
    if (!this.parselogicalAndExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__7C__7C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parselogicalAndExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parselogicalAndExpression() {
    const __memoStart = this.position;
    const __memoKey = 'logicalAndExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'logicalAndExpression', this.position);
    }
    const __ok = this._parselogicalAndExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'logicalAndExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'logicalAndExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parselogicalAndExpressionBody() {
    if (!this.parseinclusiveOrExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__26__26_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseinclusiveOrExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseinclusiveOrExpression() {
    const __memoStart = this.position;
    const __memoKey = 'inclusiveOrExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'inclusiveOrExpression', this.position);
    }
    const __ok = this._parseinclusiveOrExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'inclusiveOrExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'inclusiveOrExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseinclusiveOrExpressionBody() {
    if (!this.parseexclusiveOrExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__7C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseexclusiveOrExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseexclusiveOrExpression() {
    const __memoStart = this.position;
    const __memoKey = 'exclusiveOrExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'exclusiveOrExpression', this.position);
    }
    const __ok = this._parseexclusiveOrExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'exclusiveOrExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'exclusiveOrExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseexclusiveOrExpressionBody() {
    if (!this.parseandExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__5E_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseandExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseandExpression() {
    const __memoStart = this.position;
    const __memoKey = 'andExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'andExpression', this.position);
    }
    const __ok = this._parseandExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'andExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'andExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseandExpressionBody() {
    if (!this.parseequalityExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__26_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseequalityExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseequalityExpression() {
    const __memoStart = this.position;
    const __memoKey = 'equalityExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'equalityExpression', this.position);
    }
    const __ok = this._parseequalityExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'equalityExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'equalityExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseequalityExpressionBody() {
    if (!this.parserelationalExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__3D__3D_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__21__3D_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parserelationalExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parserelationalExpression() {
    const __memoStart = this.position;
    const __memoKey = 'relationalExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'relationalExpression', this.position);
    }
    const __ok = this._parserelationalExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'relationalExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'relationalExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parserelationalExpressionBody() {
    if (!this.parseshiftExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__3C_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__3E_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('TOKEN__3C__3D_')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('TOKEN__3E__3D_')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parseshiftExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseshiftExpression() {
    const __memoStart = this.position;
    const __memoKey = 'shiftExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'shiftExpression', this.position);
    }
    const __ok = this._parseshiftExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'shiftExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'shiftExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseshiftExpressionBody() {
    if (!this.parseadditiveExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__3C__3C_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__3E__3E_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parseadditiveExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseadditiveExpression() {
    const __memoStart = this.position;
    const __memoKey = 'additiveExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'additiveExpression', this.position);
    }
    const __ok = this._parseadditiveExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'additiveExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'additiveExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseadditiveExpressionBody() {
    if (!this.parsemultiplicativeExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__2B_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__2D_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parsemultiplicativeExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parsemultiplicativeExpression() {
    const __memoStart = this.position;
    const __memoKey = 'multiplicativeExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'multiplicativeExpression', this.position);
    }
    const __ok = this._parsemultiplicativeExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'multiplicativeExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'multiplicativeExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsemultiplicativeExpressionBody() {
    if (!this.parsecastExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__2F_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('TOKEN__25_')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parsecastExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parsecastExpression() {
    const __memoStart = this.position;
    const __memoKey = 'castExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'castExpression', this.position);
    }
    const __ok = this._parsecastExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'castExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'castExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsecastExpressionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseunaryExpression()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parsetypeName()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parsecastExpression()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseunaryExpression() {
    const __memoStart = this.position;
    const __memoKey = 'unaryExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'unaryExpression', this.position);
    }
    const __ok = this._parseunaryExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'unaryExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'unaryExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseunaryExpressionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parsepostfixExpression()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('Comment')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseunaryExpression()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__2B__2B_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseunaryExpression()) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__2D__2D_')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.parseunaryExpression()) { _ok_4 = false; }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.parseunaryOperator()) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parsecastExpression()) { _ok_5 = false; }
      }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN_sizeof')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.parseunaryExpression()) { _ok_6 = false; }
      }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('TOKEN_sizeof')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.consume('TOKEN__28_')) { _ok_7 = false; }
      }
      if (_ok_7) {
    if (!this.parsetypeName()) { _ok_7 = false; }
      }
      if (_ok_7) {
    if (!this.consume('TOKEN__29_')) { _ok_7 = false; }
      }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseunaryOperator() {
    const __memoStart = this.position;
    const __memoKey = 'unaryOperator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'unaryOperator', this.position);
    }
    const __ok = this._parseunaryOperatorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'unaryOperator', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'unaryOperator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseunaryOperatorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__26_')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__2B_')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__2D_')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__7E_')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN__21_')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parsepostfixExpression() {
    const __memoStart = this.position;
    const __memoKey = 'postfixExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'postfixExpression', this.position);
    }
    const __ok = this._parsepostfixExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'postfixExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'postfixExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsepostfixExpressionBody() {
    if (!this.parseprimaryExpression()) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsepostfixSuffix()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parsepostfixSuffix() {
    const __memoStart = this.position;
    const __memoKey = 'postfixSuffix@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'postfixSuffix', this.position);
    }
    const __ok = this._parsepostfixSuffixBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'postfixSuffix', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'postfixSuffix', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsepostfixSuffixBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__5B_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseexpression()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__5D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      if (_ok_2) {
    // Optional: try parsing argumentExpressionList
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseargumentExpressionList()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__2E_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('Identifier')) { _ok_3 = false; }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__2D__3E_')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.consume('Identifier')) { _ok_4 = false; }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2B__2B_')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN__2D__2D_')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseprimaryExpression() {
    const __memoStart = this.position;
    const __memoKey = 'primaryExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'primaryExpression', this.position);
    }
    const __ok = this._parseprimaryExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'primaryExpression', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'primaryExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseprimaryExpressionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('Identifier')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseconstant()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('StringLiteral')) { _ok_3 = false; } else { while (this.match('StringLiteral')) { /* one or more */ } }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__28_')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.parseexpression()) { _ok_4 = false; }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__29_')) { _ok_4 = false; }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseargumentExpressionList() {
    const __memoStart = this.position;
    const __memoKey = 'argumentExpressionList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'argumentExpressionList', this.position);
    }
    const __ok = this._parseargumentExpressionListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'argumentExpressionList', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'argumentExpressionList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseargumentExpressionListBody() {
    if (!this.parseassignmentExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseassignmentExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseconstant() {
    const __memoStart = this.position;
    const __memoKey = 'constant@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'constant', this.position);
    }
    const __ok = this._parseconstantBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'constant', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'constant', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseconstantBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('IntegerConstant')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('CharacterConstant')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('FloatingConstant')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('Identifier')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseIgnore() {
    const __memoStart = this.position;
    const __memoKey = 'Ignore@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          ptcAppendNode(this.eventHandler, __memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && true) {
      ptcStartNonterminal(this.eventHandler, 'Ignore', this.position);
    }
    const __ok = this._parseIgnoreBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && true) {
        ptcEndNonterminal(this.eventHandler, 'Ignore', this.position);
      }
      if (!__ok && true) {
        ptcAbortNonterminal(this.eventHandler, 'Ignore', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseIgnoreBody() {
    if (!this.consume('WhiteSpace')) { return false; }

    return true;
  }
}


function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isIdentStartCode(code) {
  const c = code | 0;
  if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95) return 1;
  return 0;
}

function isIdentCharCode(code) {
  const c = code | 0;
  if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c === 95) return 1;
  return 0;
}

function parseCIntegerLiteral(text) {
  const value = String(text || '').trim().replace(/[uUlL]+$/g, '');
  if (/^0[xX][0-9a-fA-F]+$/.test(value)) return maiacParseInt(value.slice(2), 16);
  if (/^0[bB][01]+$/.test(value)) return maiacParseInt(value.slice(2), 2);
  if (/^0[0-7]+$/.test(value) && value.length > 1) return maiacParseInt(value.slice(1), 8);
  return maiacParseInt(value, 10);
}

function parseCCharacterLiteral(text) {
  const raw = String(text || '').trim();
  const body = raw.replace(/^L?'/, '').replace(/'$/, '');

  const escapes = {
    '\\n': 10,
    '\\r': 13,
    '\\t': 9,
    '\\0': 0,
    '\\a': 7,
    '\\b': 8,
    '\\f': 12,
    '\\v': 11,
    "\\'": 39,
    '\\"': 34,
    '\\\\': 92
  };

  if (Object.prototype.hasOwnProperty.call(escapes, body)) {
    return escapes[body];
  }

  if (/^\\x[0-9a-fA-F]+$/.test(body)) {
    return maiacParseInt(body.slice(2), 16);
  }

  if (/^\\[0-7]{1,3}$/.test(body)) {
    return maiacParseInt(body.slice(1), 8);
  }

  return body.charCodeAt(0);
}

function normalizeNewlines(source) {
  return String(source || '').replace(/\r\n?/g, '\n');
}

function joinLineContinuations(source) {
  return normalizeNewlines(source).replace(/\\\n/g, ' ');
}

function synthesizeTypedefTag(kind, alias) {
  return `__maiac_${kind}_${alias}`;
}

function skipWs(text, i) {
  let pos = i | 0;
  while (pos < text.length) {
    const c = text.charCodeAt(pos) | 0;
    if (c === 32 || c === 9 || c === 10 || c === 13) pos = (pos + 1) | 0;
    else break;
  }
  return pos | 0;
}

function readIdentEnd(text, i) {
  const pos = i | 0;
  if (pos >= text.length || !isIdentStartCode(text.charCodeAt(pos) | 0)) return 0;
  let k = (pos + 1) | 0;
  while (k < text.length && isIdentCharCode(text.charCodeAt(k) | 0)) k = (k + 1) | 0;
  return k | 0;
}

function injectAnonymousTypedefTags(source) {
  const text = `${source || ''}`;
  const openBrace = String.fromCharCode(123);
  const closeBrace = String.fromCharCode(125);
  const parts = [];
  let chunkStart = 0 | 0;
  let i = 0;
  while (i < text.length) {
    const c = text.charCodeAt(i) | 0;
    if (isIdentStartCode(c) && (i === 0 || !isIdentCharCode(text.charCodeAt(i - 1) | 0))) {
      const kwEnd = readIdentEnd(text, i) | 0;
      const kw = text.slice(i, kwEnd);
      if (kw === 'typedef') {
        let p = skipWs(text, kwEnd) | 0;
        const kindEnd = readIdentEnd(text, p) | 0;
        if (kindEnd > 0) {
          const kindName = text.slice(p, kindEnd);
          if (kindName === 'struct' || kindName === 'union' || kindName === 'enum') {
            p = skipWs(text, kindEnd) | 0;
            if (p < text.length && text.charCodeAt(p) === 123) {
              let depth = 1;
              let q = (p + 1) | 0;
              while (q < text.length && depth > 0) {
                const qc = text.charCodeAt(q) | 0;
                if (qc === 123) depth += 1;
                else if (qc === 125) depth -= 1;
                q = (q + 1) | 0;
              }
              if (depth === 0) {
                const body = text.slice(p + 1, q - 1);
                let r = skipWs(text, q) | 0;
                const aliasEnd = readIdentEnd(text, r) | 0;
                if (aliasEnd > 0) {
                  const aliasName = text.slice(r, aliasEnd);
                  r = skipWs(text, aliasEnd) | 0;
                  if (r < text.length && text.charCodeAt(r) === 59) {
                    const tag = synthesizeTypedefTag(kindName, aliasName);
                    if (i > chunkStart) parts.push(text.slice(chunkStart, i));
                    parts.push(`typedef ${kindName} ${tag} ${openBrace}${body}${closeBrace} ${aliasName};`);
                    i = (r + 1) | 0;
                    chunkStart = i;
                    continue;
                  }
                }
              }
            }
          }
        }
      }
      i = kwEnd;
      continue;
    }
    i = (i + 1) | 0;
  }
  if (chunkStart === 0) return text;
  if (chunkStart < text.length) parts.push(text.slice(chunkStart));
  return parts.join('');
}

function collectNamedAggregateTags(source) {
  const tags = [];
  const text = `${source || ''}`;
  let i = 0;
  while (i < text.length) {
    if (isIdentStartCode(text.charCodeAt(i) | 0) && (i === 0 || !isIdentCharCode(text.charCodeAt(i - 1) | 0))) {
      const kwEnd = readIdentEnd(text, i) | 0;
      const kw = text.slice(i, kwEnd);
      if (kw === 'struct' || kw === 'union') {
        const p = skipWs(text, kwEnd) | 0;
        const tagEnd = readIdentEnd(text, p) | 0;
        if (tagEnd > 0) {
          const q = skipWs(text, tagEnd) | 0;
          if (q < text.length && text.charCodeAt(q) === 123) {
            tags.push(text.slice(p, tagEnd));
          }
        }
      }
      i = kwEnd;
      continue;
    }
    i = (i + 1) | 0;
  }
  return tags;
}

function collectTypedefAliases(source) {
  const text = `${source || ''}`;
  const aliases = new Map();
  aliases.set('size_t', 'unsigned int');

  let i = 0;
  while (i < text.length) {
    if (isIdentStartCode(text.charCodeAt(i) | 0) && (i === 0 || !isIdentCharCode(text.charCodeAt(i - 1) | 0))) {
      const kwEnd = readIdentEnd(text, i) | 0;
      const kw = text.slice(i, kwEnd);
      if (kw === 'typedef') {
        let p = skipWs(text, kwEnd) | 0;
        let depth = 0;
        let semi = p;
        while (semi < text.length) {
          const sc = text.charCodeAt(semi) | 0;
          if (sc === 123) depth += 1;
          else if (sc === 125 && depth > 0) depth -= 1;
          else if (sc === 59 && depth === 0) break;
          semi = (semi + 1) | 0;
        }
        if (semi < text.length && text.charCodeAt(semi) === 59) {
          const stmt = text.slice(p, semi).trim();
          const fpMatch = stmt.match(/^([A-Za-z_][\w\s]*?)\s*\(\s*\*\s*([A-Za-z_]\w*)\s*\)\s*\([^;]*\)$/);
          if (fpMatch) {
            const aliasName = `${fpMatch[2]}`.trim();
            if (aliasName && !aliases.has(aliasName)) {
              aliases.set(aliasName, (`${fpMatch[1]}`.trim() + ' *').trim());
            }
          } else {
            const aggEnd = readIdentEnd(stmt, 0) | 0;
            const aggName = aggEnd > 0 ? stmt.slice(0, aggEnd) : '';
            if (aggName === 'struct' || aggName === 'union' || aggName === 'enum') {
              const p1 = skipWs(stmt, aggEnd) | 0;
              const tagEnd = readIdentEnd(stmt, p1) | 0;
              if (tagEnd > 0) {
                const tagName = stmt.slice(p1, tagEnd);
                let p2 = skipWs(stmt, tagEnd) | 0;
                if (p2 < stmt.length && stmt.charCodeAt(p2) === 123) {
                  let d2 = 1;
                  p2 = (p2 + 1) | 0;
                  while (p2 < stmt.length && d2 > 0) {
                    const c2 = stmt.charCodeAt(p2) | 0;
                    if (c2 === 123) d2 += 1;
                    else if (c2 === 125) d2 -= 1;
                    p2 = (p2 + 1) | 0;
                  }
                  p2 = skipWs(stmt, p2) | 0;
                }
                const aliasEnd = readIdentEnd(stmt, p2) | 0;
                const afterAlias = aliasEnd > 0 ? skipWs(stmt, aliasEnd) : 0;
                if (aliasEnd > 0 && afterAlias === stmt.length) {
                  const aliasName = stmt.slice(p2, aliasEnd);
                  if (!aliases.has(aliasName)) {
                    aliases.set(aliasName, `${aggName} ${tagName}`);
                  }
                }
              }
            } else {
              let endIdx = (stmt.length - 1) | 0;
              while (endIdx >= 0) {
                const ec = stmt.charCodeAt(endIdx) | 0;
                if (ec === 32 || ec === 9 || ec === 10 || ec === 13) endIdx = (endIdx - 1) | 0;
                else break;
              }
              let startAlias = endIdx;
              while (startAlias >= 0 && isIdentCharCode(stmt.charCodeAt(startAlias) | 0)) startAlias = (startAlias - 1) | 0;
              startAlias = (startAlias + 1) | 0;
              const aliasName = stmt.slice(startAlias, endIdx + 1);
              if (aliasName && isIdentStartCode(aliasName.charCodeAt(0) | 0)) {
                const basePart = stmt.slice(0, startAlias).trim().replace(/\s+/g, ' ');
                if (basePart && /^[A-Za-z_][A-Za-z0-9_\s\*]*$/.test(basePart) && !aliases.has(aliasName)) {
                  aliases.set(aliasName, basePart);
                }
              }
            }
          }
          i = (semi + 1) | 0;
          continue;
        }
      }
      i = kwEnd;
      continue;
    }
    i = (i + 1) | 0;
  }

  return aliases;
}

function parseDefineDirective(rest, macros) {
  const text = `${rest || ''}`;
  const nameEnd = readIdentEnd(text, 0) | 0;
  if (nameEnd <= 0) return;
  const name = text.slice(0, nameEnd);

  if (nameEnd < text.length && text.charCodeAt(nameEnd) === 40) {
    const closeIdx = text.indexOf(')', nameEnd + 1) | 0;
    if (closeIdx >= 0) {
      const paramsText = text.slice(nameEnd + 1, closeIdx);
      const bodyText = text.slice(closeIdx + 1).trim();
      const params = [];
      let cur = '';
      for (let pi = 0; pi < paramsText.length; pi += 1) {
        if (paramsText.charCodeAt(pi) === 44) {
          const trimmed = cur.trim();
          if (trimmed) params.push(trimmed);
          cur = '';
        } else {
          cur += paramsText.slice(pi, pi + 1);
        }
      }
      const lastTrimmed = cur.trim();
      if (lastTrimmed) params.push(lastTrimmed);
      macros.set(name, {
        kind: 'function',
        params,
        body: bodyText
      });
      return;
    }
  }

  const bodyStart = skipWs(text, nameEnd) | 0;
  const objBody = bodyStart < text.length ? text.slice(bodyStart).trim() : '1';
  macros.set(name, {
    kind: 'object',
    params: [],
    body: objBody || '1'
  });
}

function evaluateConditionalExpression(expression, macros) {
  let expr = String(expression || '').trim();
  if (!expr) return false;

  expr = expr
    .replace(/defined\s*\(\s*([A-Za-z_]\w*)\s*\)/g, (_match, name) => (macros.has(name) ? '1' : '0'))
    .replace(/defined\s+([A-Za-z_]\w*)/g, (_match, name) => (macros.has(name) ? '1' : '0'))
    .replace(/L?'([^'\\]|\\.)*'/g, (literal) => String(parseCCharacterLiteral(literal)))
    .replace(/\b(0[xX][0-9a-fA-F]+|0[bB][01]+|0[0-7]+|[0-9]+)\s*[uUlL]+\b/g, '$1')
    .replace(/\b([A-Za-z_]\w*)\b/g, (name) => {
      if (name === 'true') return '1';
      if (name === 'false') return '0';
      const macro = macros.get(name);
      if (!macro || macro.kind !== 'object') return '0';
      const body = String(macro.body || '').trim();
      if (!body) return '0';
      if (/^[-+]?\d+$/.test(body) || /^0[xX][0-9a-fA-F]+$/.test(body) || /^0[bB][01]+$/.test(body) || /^0[0-7]+$/.test(body)) {
        return String(parseCIntegerLiteral(body));
      }
      return '0';
    });

  return Number(expr) ? true : false;
}

function createIncludeContext(options = {}) {
  const includeStack = new Set();
  const sourcePath = options.sourcePath || null;
  const sourceDir = sourcePath ? path.dirname(path.resolve(sourcePath)) : process.cwd();
  const resolveSystemIncludes = options.resolveSystemIncludes === true;

  // Extra directories to search for #include "..." (user includes).
  // Always appended after the source-file directory.
  const includeDirs = Array.isArray(options.includeDirs) ? options.includeDirs : [];

  const resolveInclude = options.resolveInclude || ((includePath, includeKind, fromDir) => {
    if (includeKind === 'system' && !resolveSystemIncludes) {
      return null;
    }

    if (includeKind !== 'system') {
      // 1. Local include: relative to the currently-processed file.
      const primary = path.resolve(fromDir || sourceDir, includePath);
      if (fs.existsSync(primary)) return primary;
    }

    // 2. System include (and local fallback): walk configured include dirs.
    for (const dir of includeDirs) {
      const candidate = path.resolve(dir, includePath);
      if (fs.existsSync(candidate)) return candidate;
    }

    return null;
  });

  return {
    includeStack,
    sourceDir,
    resolveInclude
  };
}

function processPreprocessorDirectives(source, options = {}) {
  const context = createIncludeContext(options);
  const macros = new Map();

  // Predefined macros
  macros.set('__MAIAC__', { kind: 'object', tokens: ['1'] });
  macros.set('__MAIAC_VERSION__', { kind: 'object', tokens: ['1'] });

  const processText = (text, currentDir) => {
    const outputLines = [];
    const conditionStack = [{ parentActive: true, isActive: true, branchTaken: false }];
    const lines = normalizeNewlines(text).split('\n');

    const isActive = () => conditionStack[conditionStack.length - 1].isActive;

    for (const line of lines) {
      const trimmed = line.trim();
      const directiveMatch = trimmed.match(/^#\s*([A-Za-z_][A-Za-z0-9_]*)\b(.*)$/);

      if (!directiveMatch) {
        outputLines.push(isActive() ? line : '');
        continue;
      }

      const directive = directiveMatch[1];
      const rest = String(directiveMatch[2] || '').trim();

      if (directive === 'if' || directive === 'ifdef' || directive === 'ifndef') {
        const parentActive = isActive();
        let cond = false;

        if (directive === 'if') {
          cond = evaluateConditionalExpression(rest, macros);
        } else if (directive === 'ifdef') {
          cond = macros.has(rest);
        } else {
          cond = !macros.has(rest);
        }

        const active = parentActive && cond;
        conditionStack.push({ parentActive, isActive: active, branchTaken: active });
        outputLines.push('');
        continue;
      }

      if (directive === 'elif') {
        if (conditionStack.length > 1) {
          const current = conditionStack[conditionStack.length - 1];
          const cond = current.parentActive && !current.branchTaken && evaluateConditionalExpression(rest, macros);
          current.isActive = cond;
          current.branchTaken = current.branchTaken || cond;
        }
        outputLines.push('');
        continue;
      }

      if (directive === 'else') {
        if (conditionStack.length > 1) {
          const current = conditionStack[conditionStack.length - 1];
          const cond = current.parentActive && !current.branchTaken;
          current.isActive = cond;
          current.branchTaken = true;
        }
        outputLines.push('');
        continue;
      }

      if (directive === 'endif') {
        if (conditionStack.length > 1) {
          conditionStack.pop();
        }
        outputLines.push('');
        continue;
      }

      if (!isActive()) {
        outputLines.push('');
        continue;
      }

      if (directive === 'define') {
        parseDefineDirective(rest, macros);
        outputLines.push('');
        continue;
      }

      if (directive === 'undef') {
        const name = rest.split(/\s+/)[0] || '';
        if (name) {
          macros.delete(name);
        }
        outputLines.push('');
        continue;
      }

      if (directive === 'include') {
        const includeMatch = rest.match(/^"([^"]+)"|^<([^>]+)>/);
        if (!includeMatch) {
          outputLines.push('');
          continue;
        }

        const includePath = includeMatch[1] || includeMatch[2] || '';
        const includeKind = includeMatch[1] ? 'local' : 'system';
        const resolvedPath = context.resolveInclude(includePath, includeKind, currentDir || context.sourceDir);

        if (!resolvedPath || context.includeStack.has(resolvedPath)) {
          outputLines.push('');
          continue;
        }

        try {
          context.includeStack.add(resolvedPath);
          const includedSource = fs.readFileSync(resolvedPath, 'utf8');
          const normalizedIncluded = injectAnonymousTypedefTags(joinLineContinuations(includedSource));
          outputLines.push(processText(normalizedIncluded, path.dirname(resolvedPath)));
        } catch (_error) {
          outputLines.push('');
        } finally {
          context.includeStack.delete(resolvedPath);
        }

        continue;
      }

      outputLines.push('');
    }

    return outputLines.join('\n');
  };

  return {
    macros,
    text: processText(source, context.sourceDir)
  };
}

function readMacroInvocation(text, openParenIndex) {
  const startIdx = openParenIndex | 0;
  if (text.charCodeAt(startIdx) !== 40) {
    return null;
  }

  const args = [];
  let current = '';
  let depth = 0;
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let index = startIdx;

  while (index < text.length) {
    const code = text.charCodeAt(index);
    const ch = text.slice(index, index + 1);

    if (inSingleQuote) {
      current += ch;
      if (code === 92 && index + 1 < text.length) {
        current += text.slice(index + 1, index + 2);
        index = (index + 2) | 0;
        continue;
      }
      if (code === 39) {
        inSingleQuote = false;
      }
      index = (index + 1) | 0;
      continue;
    }

    if (inDoubleQuote) {
      current += ch;
      if (code === 92 && index + 1 < text.length) {
        current += text.slice(index + 1, index + 2);
        index = (index + 2) | 0;
        continue;
      }
      if (code === 34) {
        inDoubleQuote = false;
      }
      index = (index + 1) | 0;
      continue;
    }

    if (code === 39) {
      current += ch;
      inSingleQuote = true;
      index = (index + 1) | 0;
      continue;
    }

    if (code === 34) {
      current += ch;
      inDoubleQuote = true;
      index = (index + 1) | 0;
      continue;
    }

    if (code === 40) {
      depth += 1;
      if (depth > 1) {
        current += ch;
      }
      index = (index + 1) | 0;
      continue;
    }

    if (code === 41) {
      depth -= 1;
      if (depth === 0) {
        const finalArg = current.trim();
        if (finalArg || args.length > 0) {
          args.push(finalArg);
        }
        return {
          args,
          endIndex: (index + 1) | 0
        };
      }
      current += ch;
      index = (index + 1) | 0;
      continue;
    }

    if (code === 44 && depth === 1) {
      args.push(current.trim());
      current = '';
      index = (index + 1) | 0;
      continue;
    }

    current += ch;
    index = (index + 1) | 0;
  }

  return null;
}

function expandFunctionMacro(macro, args) {
  let expanded = String(macro.body || '');
  const params = macro.params || [];

  // Token pasting (##): concatenate raw argument tokens before regular substitution.
  if (expanded.indexOf('##') !== -1) {
    expanded = expanded.replace(/\b([A-Za-z_]\w*)\b\s*##\s*\b([A-Za-z_]\w*)\b/g, (_match, left, right) => {
      let leftValue = left;
      let rightValue = right;
      for (let pi = 0; pi < params.length; pi += 1) {
        if (params[pi] === left) leftValue = String(args[pi] || '').trim();
        if (params[pi] === right) rightValue = String(args[pi] || '').trim();
      }
      return `${String(leftValue || '').trim()}${String(rightValue || '').trim()}`;
    });
  }

  // Stringification (#) and parameter substitution without dynamic RegExp or Map.get.
  let out = '';
  let idx = 0;
  while (idx < expanded.length) {
    const chCode = expanded.charCodeAt(idx);
    if (chCode === 35) {
      let j = idx + 1;
      while (j < expanded.length && (expanded.charCodeAt(j) === 32 || expanded.charCodeAt(j) === 9)) j += 1;
      if (j < expanded.length && isIdentStartCode(expanded.charCodeAt(j))) {
        let k = j + 1;
        while (k < expanded.length && isIdentCharCode(expanded.charCodeAt(k))) k += 1;
        const name = expanded.slice(j, k);
        let foundIdx = -1;
        for (let pi = 0; pi < params.length; pi += 1) {
          if (params[pi] === name) {
            foundIdx = pi;
            break;
          }
        }
        if (foundIdx >= 0) {
          const rawValue = String(args[foundIdx] || '').trim();
          out += '"' + rawValue.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
          idx = k;
          continue;
        }
      }
      out += '#';
      idx += 1;
      continue;
    }
    if (isIdentStartCode(chCode)) {
      let k = idx + 1;
      while (k < expanded.length && isIdentCharCode(expanded.charCodeAt(k))) k += 1;
      const ident = expanded.slice(idx, k);
      let foundIdx = -1;
      for (let pi = 0; pi < params.length; pi += 1) {
        if (params[pi] === ident) {
          foundIdx = pi;
          break;
        }
      }
      if (foundIdx >= 0) {
        const rawValue = String(args[foundIdx] || '').trim();
        out += `(${rawValue})`;
      } else {
        out += ident;
      }
      idx = k;
      continue;
    }
    out += expanded.slice(idx, idx + 1);
    idx += 1;
  }
  expanded = out;

  return expanded ? `(${expanded})` : '';
}

function expandStdargBuiltinMacro(name, args) {
  const apExpr = String(args[0] || '0').trim();
  const typeExpr = String(args[1] || 'int').trim() || 'int';

  if (name === 'va_start') {
    // Bind va_list directly to the compiler-provided variadic-base pointer.
    return `((${apExpr} = (char *)__maiac_va_base))`;
  }

  if (name === 'va_arg') {
    // Expand to parseable C cast form: (type *) ...
    return `(*((` + typeExpr + ` *)(((` + apExpr + ` += sizeof(` + typeExpr + `)) - sizeof(` + typeExpr + `)))))`;
  }

  if (name === 'va_end') {
    return `((${apExpr} = (char *)0))`;
  }

  return null;
}

function expandMacrosOnce(source, macros) {
  const parts = [];
  let chunkStart = 0 | 0;
  let index = 0 | 0;
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;

  while (index < source.length) {
    const chCode = source.charCodeAt(index) | 0;
    const nextCode = index + 1 < source.length ? (source.charCodeAt(index + 1) | 0) : -1;

    if (inLineComment) {
      if (chCode === 10) {
        inLineComment = false;
      }
      index += 1;
      continue;
    }

    if (inBlockComment) {
      if (chCode === 42 && nextCode === 47) {
        index += 2;
        inBlockComment = false;
        continue;
      }
      index += 1;
      continue;
    }

    if (inSingleQuote) {
      if (chCode === 92 && nextCode >= 0) {
        index += 2;
        continue;
      }
      if (chCode === 39) {
        inSingleQuote = false;
      }
      index += 1;
      continue;
    }

    if (inDoubleQuote) {
      if (chCode === 92 && nextCode >= 0) {
        index += 2;
        continue;
      }
      if (chCode === 34) {
        inDoubleQuote = false;
      }
      index += 1;
      continue;
    }

    if (chCode === 47 && nextCode === 47) {
      index += 2;
      inLineComment = true;
      continue;
    }

    if (chCode === 47 && nextCode === 42) {
      index += 2;
      inBlockComment = true;
      continue;
    }

    if (chCode === 39) {
      index += 1;
      inSingleQuote = true;
      continue;
    }

    if (chCode === 34) {
      index += 1;
      inDoubleQuote = true;
      continue;
    }

    if (isIdentStartCode(chCode)) {
      let cursor = index + 1;
      while (cursor < source.length && isIdentCharCode(source.charCodeAt(cursor) | 0)) {
        cursor += 1;
      }

      const identifier = source.slice(index, cursor);
      const macro = macros.get(identifier);

      if (!macro) {
        index = cursor;
        continue;
      }

      if (macro.kind === 'object') {
        if (index > chunkStart) parts.push(source.slice(chunkStart, index));
        parts.push(macro.body ? `(${macro.body})` : '1');
        index = cursor;
        chunkStart = index;
        continue;
      }

      let callIndex = cursor;
      while (callIndex < source.length && (source.charCodeAt(callIndex) === 32 || source.charCodeAt(callIndex) === 9 || source.charCodeAt(callIndex) === 10 || source.charCodeAt(callIndex) === 13)) {
        callIndex += 1;
      }

      if (source.charCodeAt(callIndex) !== 40) {
        index = cursor;
        continue;
      }

      const invocation = readMacroInvocation(source, callIndex);
      if (!invocation) {
        index = cursor;
        continue;
      }

      if (index > chunkStart) parts.push(source.slice(chunkStart, index));
      const stdargBuiltin = expandStdargBuiltinMacro(identifier, invocation.args);
      if (stdargBuiltin != null) {
        parts.push(stdargBuiltin);
      } else {
        parts.push(expandFunctionMacro(macro, invocation.args));
      }
      index = invocation.endIndex;
      chunkStart = index;
      continue;
    }

    index += 1;
  }

  if (chunkStart === 0) return source;
  if (chunkStart < source.length) parts.push(source.slice(chunkStart));
  return parts.join('');
}

function expandMacros(source, macros) {
  let text = String(source || '');

  for (let iteration = 0; iteration < 8; iteration += 1) {
    const expanded = expandMacrosOnce(text, macros);
    if (expanded === text) {
      break;
    }
    text = expanded;
  }

  return text;
}

function isPrepIdentCode(chVal) {
  const v = chVal | 0;
  return (v >= 65 && v <= 90)
    || (v >= 97 && v <= 122)
    || (v >= 48 && v <= 57)
    || v === 95;
}

function isPrepSpaceCode(chVal) {
  const v = chVal | 0;
  return v === 32 || v === 9 || v === 10 || v === 13 || v === 11 || v === 12;
}

function previousIdentifierAt(text, index) {
  const s = String(text || '');
  const idx = index | 0;
  let cursor = idx - 1;
  while (cursor >= 0 && isPrepSpaceCode(s.charCodeAt(cursor))) {
    cursor -= 1;
  }
  if (cursor < 0 || !isPrepIdentCode(s.charCodeAt(cursor))) {
    return '';
  }
  const end = cursor + 1;
  while (cursor >= 0 && isPrepIdentCode(s.charCodeAt(cursor))) {
    cursor -= 1;
  }
  return s.slice(cursor + 1, end);
}

function preprocessCSource(source, options = {}) {
  // This layer still performs source-to-source normalization before parsing.
  // It is intentionally more than a directive expander because the current
  // parser/compiler pipeline relies on textual rewrites for typedef aliases,
  // pointer/function-pointer aliases, and a few token-shape compat paths.
  let text = injectAnonymousTypedefTags(joinLineContinuations(source));
  const ppRes = processPreprocessorDirectives(text, options);
  const macros = ppRes.macros;
  const withoutDirectives = ppRes.text;
  text = expandMacros(withoutDirectives, macros);

  const typedefAliases = collectTypedefAliases(text);
  const functionPointerAliases = new Map();
  const strippedKeywords = new Set(['register', 'auto']);

  text = text.replace(
    /([A-Za-z_][\w\s*]*?)\(\s*\*\s*([A-Za-z_]\w*)\s*\)\s*\(([^;{}]*)\)\s*=\s*&\s*([A-Za-z_]\w*)\s*;/g,
    (_match, returnType, aliasName, _params, targetName) => {
      functionPointerAliases.set(aliasName, targetName);
      const normalizedType = String(returnType || 'int').trim().replace(/\s+/g, ' ');
      return normalizedType + ' *' + aliasName + ' = 0;';
    }
  );

  for (const entry of functionPointerAliases.entries()) {
    const aliasName = entry[0];
    const targetName = entry[1];
    text = text.replace(new RegExp('\\(\\s*\\*\\s*' + escapeRegex(aliasName) + '\\s*\\)\\s*\\(', 'g'), targetName + '(');
    text = text.replace(new RegExp('\\b' + escapeRegex(aliasName) + '\\s*\\(', 'g'), targetName + '(');
  }

  const parts = [];
  let index = 0;
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;
  let inPreprocessor = false;
  let inTypedefStatement = false;
  let typedefBraceDepth = 0;
  let lineHasOnlyWhitespace = true;

  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];

    if (inPreprocessor) {
      if (char === '\n') {
        parts.push('\n');
        inPreprocessor = false;
        lineHasOnlyWhitespace = true;
      } else {
        parts.push(' ');
      }
      index += 1;
      continue;
    }

    if (inLineComment) {
      if (char === '\n') {
        parts.push('\n');
        inLineComment = false;
        lineHasOnlyWhitespace = true;
      } else {
        parts.push(' ');
      }
      index += 1;
      continue;
    }

    if (inBlockComment) {
      if (char === '*' && next === '/') {
        parts.push('  ');
        index += 2;
        inBlockComment = false;
        continue;
      }
      parts.push(char === '\n' ? '\n' : ' ');
      if (char === '\n') {
        lineHasOnlyWhitespace = true;
      }
      index += 1;
      continue;
    }

    if (inSingleQuote) {
      parts.push(char);
      if (char === '\\' && next != null) {
        parts.push(next);
        index += 2;
        continue;
      }
      if (char === "'") {
        inSingleQuote = false;
      }
      index += 1;
      lineHasOnlyWhitespace = false;
      continue;
    }

    if (inDoubleQuote) {
      parts.push(char);
      if (char === '\\' && next != null) {
        parts.push(next);
        index += 2;
        continue;
      }
      if (char === '"') {
        inDoubleQuote = false;
      }
      index += 1;
      lineHasOnlyWhitespace = false;
      continue;
    }

    if (lineHasOnlyWhitespace && char === '#') {
      parts.push(' ');
      index += 1;
      inPreprocessor = true;
      continue;
    }

    if (char === '/' && next === '/') {
      parts.push('  ');
      index += 2;
      inLineComment = true;
      continue;
    }

    if (char === '/' && next === '*') {
      parts.push('  ');
      index += 2;
      inBlockComment = true;
      continue;
    }

    if (char === "'") {
      let literal = `${char}`;
      let cursor = index + 1;
      let closed = false;

      while (cursor < text.length) {
        const current = text[cursor];
        literal = `${literal}${current}`;

        if (current === '\\' && cursor + 1 < text.length) {
          literal = `${literal}${text[cursor + 1]}`;
          cursor += 2;
          continue;
        }

        cursor += 1;
        if (current === "'") {
          closed = true;
          break;
        }
      }

      if (closed) {
        try {
          parts.push(`${parseCCharacterLiteral(literal) | 0}`);
          index = cursor;
          lineHasOnlyWhitespace = false;
          continue;
        } catch (_error) {
          parts.push(literal);
          index = cursor;
          lineHasOnlyWhitespace = false;
          continue;
        }
      }

      parts.push(char);
      inSingleQuote = true;
      index += 1;
      lineHasOnlyWhitespace = false;
      continue;
    }

    if (char === '"') {
      parts.push(char);
      inDoubleQuote = true;
      index += 1;
      lineHasOnlyWhitespace = false;
      continue;
    }

    if (isIdentStartCode(char.charCodeAt(0) | 0)) {
      let cursor = index + 1;
      while (cursor < text.length && isIdentCharCode(text.charCodeAt(cursor) | 0)) {
        cursor += 1;
      }

      const identifier = text.slice(index, cursor);
      if (identifier === 'typedef') {
        inTypedefStatement = true;
      }

      const allowTypedefSubstitution = !inTypedefStatement || typedefBraceDepth > 0;

      if (allowTypedefSubstitution && strippedKeywords.has(identifier)) {
        parts.push(maiacRepeat(' ', identifier.length));
      } else if (allowTypedefSubstitution && typedefAliases.has(identifier)) {
        let replacement = '';
        const rawRepl = typedefAliases.get(identifier);
        if (rawRepl) replacement = rawRepl;
        const previousIdentifier = previousIdentifierAt(text, index);
        const beginsWithStruct = replacement.startsWith('struct ');
        const beginsWithUnion = replacement.startsWith('union ');
        const beginsWithEnum = replacement.startsWith('enum ');
        if ((beginsWithStruct && previousIdentifier === 'struct') ||
            (beginsWithUnion && previousIdentifier === 'union') ||
            (beginsWithEnum && previousIdentifier === 'enum')) {
          parts.push(identifier);
        } else {
          parts.push(replacement);
        }
      } else {
        parts.push(identifier);
      }

      index = cursor;
      lineHasOnlyWhitespace = false;
      continue;
    }

    const chCode = char.charCodeAt(0) | 0;
    if (chCode >= 48 && chCode <= 57) {
      const prevCode = index > 0 ? (text.charCodeAt(index - 1) | 0) : 0;
      if (!isIdentCharCode(prevCode) && prevCode !== 46) {
        const remaining = text.slice(index, index + 64);
        const numericMatch = remaining.match(/^(0[xX][0-9a-fA-F]+|0[bB][01]+|0[0-7]+|[0-9]+)([uUlL]+)?\b/);
        if (numericMatch && (numericMatch[2] || /^0[xXbB]/.test(numericMatch[1]) || /^0[0-7]+$/.test(numericMatch[1]))) {
          parts.push(String(parseCIntegerLiteral(numericMatch[1])) + (numericMatch[2] || ''));
          index += numericMatch[0].length;
          lineHasOnlyWhitespace = false;
          continue;
        }
      }
    }

    parts.push(char);
    if (inTypedefStatement && char === '{') {
      typedefBraceDepth += 1;
    } else if (inTypedefStatement && char === '}') {
      typedefBraceDepth = Math.max(0, typedefBraceDepth - 1);
    }
    if (char === ';' && (!inTypedefStatement || typedefBraceDepth === 0)) {
      inTypedefStatement = false;
    }
    if (char === '\n') {
      lineHasOnlyWhitespace = true;
    } else if (chCode !== 32 && chCode !== 9 && chCode !== 13) {
      lineHasOnlyWhitespace = false;
    }
    index += 1;
  }

  return parts.join('');
}


function indent(text, level) {
  if (!level) level = 1;
  const padding = maiacRepeat('  ', level);
  return String(text)
    .split('\n')
    .map((line) => (line.length > 0 ? `${padding}${line}` : line))
    .join('\n');
}

function renderGlobal(globalDef) {
  const typeExpr = globalDef.mutable === false
    ? globalDef.watType
    : '(mut ' + globalDef.watType + ')';
  const initExpr = globalDef.initExpression || ('(' + globalDef.watType + '.const 0)');
  return [
    '  ;; global ' + globalDef.name,
    '  (global $' + globalDef.name + ' ' + typeExpr + ' ' + initExpr + ')'
  ].join('\n');
}

function renderImport(importDef) {
  const params = Array.isArray(importDef.paramTypes) && importDef.paramTypes.length > 0
    ? ' (param ' + importDef.paramTypes.join(' ') + ')'
    : '';
  const result = importDef.resultType ? ' (result ' + importDef.resultType + ')' : '';
  return '  (import "' + importDef.module + '" "' + importDef.field + '" (func $' + importDef.internalName + params + result + '))';
}

function renderInstructionLines(instructions, baseIndent) {
  if (!baseIndent) baseIndent = 2;
  const lines = [];
  let indentLevel = baseIndent;

  for (const instruction of instructions) {
    const text = String(instruction || '').trim();
    if (!text) continue;

    if (/^(end|else)\b/.test(text)) {
      indentLevel = Math.max(baseIndent, indentLevel - 1);
    }

    lines.push(`${maiacRepeat('  ', indentLevel)}${text}`);

    if (/^(block|loop|if)\b/.test(text)) {
      indentLevel += 1;
    } else if (/^else\b/.test(text)) {
      indentLevel += 1;
    }
  }

  return lines;
}

function renderFunction(functionDef) {
  const signatureParts = ['(func $' + functionDef.name];

  for (const param of functionDef.params || []) {
    signatureParts.push('(param $' + param.name + ' ' + param.watType + ')');
  }

  if (functionDef.resultType) {
    signatureParts.push('(result ' + functionDef.resultType + ')');
  }

  const lines = [
    '  ;; function ' + functionDef.name,
    '  ' + signatureParts.join(' ')
  ];

  for (const local of functionDef.locals || []) {
    lines.push('    (local $' + local.name + ' ' + local.watType + ')');
  }

  const bodyInstructions = functionDef.instructions && functionDef.instructions.length > 0
    ? functionDef.instructions
    : ['nop'];

  const rendered = renderInstructionLines(bodyInstructions, 2);
  for (let i = 0; i < rendered.length; i++) {
    lines.push(rendered[i]);
  }

  lines.push('  )');
  return lines.join('\n');
}

function escapeWatData(bytes) {
  if (!bytes) bytes = [];
  const hexDigits = ['0','1','2','3','4','5','6','7','8','9','a','b','c','d','e','f'];
  const out = [];
  for (let i = 0; i < bytes.length; i++) {
    const byte = Number(bytes[i]) & 0xFF;
    if (byte >= 0x20 && byte <= 0x7E && byte !== 0x22 && byte !== 0x5C) {
      out.push(String.fromCharCode(byte));
    } else {
      const h1 = hexDigits[(byte >> 4) & 0xF];
      const h2 = hexDigits[byte & 0xF];
      out.push(`\\${h1}${h2}`);
    }
  }
  return out.join('');
}

function renderDataSegment(segment) {
  const off = (segment.offset || 0) | 0;
  return `  (data (i32.const ${off}) "${escapeWatData(segment.bytes || [])}")`;
}

function renderExport(exportDef) {
  return '  (export "' + exportDef.exportName + '" (' + exportDef.kind + ' $' + exportDef.internalName + '))';
}

function renderType(typeDef) {
  const params = Array.isArray(typeDef.paramTypes) && typeDef.paramTypes.length > 0
    ? ' (param ' + typeDef.paramTypes.join(' ') + ')'
    : '';
  const result = typeDef.resultType ? (' (result ' + typeDef.resultType + ')') : '';
  return '  (type (func' + params + result + '))';
}

function renderTable(tableDef) {
  const min = tableDef.min ? (tableDef.min | 0) : 0;
  const max = tableDef.max ? (' ' + (tableDef.max | 0)) : '';
  const name = tableDef.name ? (' $' + tableDef.name) : '';
  return '  (table' + name + ' ' + min + max + ' funcref)';
}

function renderElement(elementDef) {
  const target = elementDef.tableName ? ('(table $' + elementDef.tableName + ') ') : '';
  const offset = elementDef.offset ? (elementDef.offset | 0) : 0;
  const fnNames = elementDef.functionNames;
  const fnParts = [];
  if (Array.isArray(fnNames) && fnNames.length > 0) {
    for (let i = 0; i < fnNames.length; i++) {
      fnParts.push(`${"$"}${fnNames[i]}`);
    }
  }
  const functions = fnParts.join(' ');
  return `  (elem ${target}(i32.const ${offset}) func ${functions})`;
}

function renderModule(moduleDef) {
  const lines = [
    ';; Generated by MaiaC',
    ';; Template backend: human-readable WAT',
    ';; Style inspired by maiawasm/assembler/tests/fixtures',
    '',
    '(module'
  ];

  const sections = [];

  // Spec: imports must appear before any other definitions.
  if (moduleDef.imports && moduleDef.imports.length > 0) {
    sections.push(moduleDef.imports.map(renderImport).join('\n'));
  }

  if (moduleDef.types && moduleDef.types.length > 0) {
    sections.push(moduleDef.types.map(renderType).join('\n'));
  }

  if (moduleDef.memories && moduleDef.memories.length > 0) {
    sections.push(moduleDef.memories.map((memory) => {
      const pages = (memory.pages || 1) | 0;
      return `  (memory ${"$"}${memory.name} ${pages})`;
    }).join('\n'));
  }

  if (moduleDef.tables && moduleDef.tables.length > 0) {
    sections.push(moduleDef.tables.map(renderTable).join('\n'));
  }

  if (moduleDef.globals && moduleDef.globals.length > 0) {
    sections.push(moduleDef.globals.map(renderGlobal).join('\n\n'));
  }

  if (moduleDef.dataSegments && moduleDef.dataSegments.length > 0) {
    sections.push(moduleDef.dataSegments.map(renderDataSegment).join('\n'));
  }

  if (moduleDef.elements && moduleDef.elements.length > 0) {
    sections.push(moduleDef.elements.map(renderElement).join('\n'));
  }

  if (moduleDef.functions && moduleDef.functions.length > 0) {
    sections.push(moduleDef.functions.map(renderFunction).join('\n\n'));
  }

  if (moduleDef.exports && moduleDef.exports.length > 0) {
    sections.push(moduleDef.exports.map(renderExport).join('\n'));
  }

  if (sections.length > 0) {
    lines.push(sections.join('\n\n'));
  }

  lines.push(')');
  return lines.join('\n');
}



'use strict';

function collectTypedefAliasesFromPreprocessor(s) { return collectTypedefAliases(s); }
function CompilationError(message, nodeName) {
  return { name: 'CompilationError', message: nodeName ? (message + ' (' + nodeName + ')') : message };
}

function getNodeName(node) {
  return node && node.kind === 'nonterminal' ? String(node.name || '').trim() : null;
}

function isNonterminal(node, name) {
  if (!node || node.kind !== 'nonterminal') return 0;
  if (!name) return 1;
  return getNodeName(node) === name ? 1 : 0;
}

function isTerminal(node, token) {
  if (!node || node.kind !== 'terminal') return 0;
  if (!token) return 1;
  return node.token === token ? 1 : 0;
}

function childNodes(node) {
  return Array.isArray(node && node.children) ? node.children : [];
}

function nonterminalChildren(node, name = null) {
  return childNodes(node).filter((child) => isNonterminal(child, name));
}

function terminalChildren(node, token = null) {
  return childNodes(node).filter((child) => isTerminal(child, token));
}

function firstNonterminal(node, name) {
  return nonterminalChildren(node, name)[0] || null;
}

function firstTerminal(node, token = null) {
  return terminalChildren(node, token)[0] || null;
}

function findFirst(node, predicate) {
  if (!node) return null;
  if (predicate(node)) return node;
  for (const child of childNodes(node)) {
    const match = findFirst(child, predicate);
    if (match) return match;
  }
  return null;
}

function findAll(node, predicate, results) {
  if (!results) results = [];
  if (!node) return results;
  if (predicate(node)) results.push(node);
  for (const child of childNodes(node)) {
    findAll(child, predicate, results);
  }
  return results;
}

function findFirstNonterminal(node, name) {
  return findFirst(node, (candidate) => isNonterminal(candidate, name));
}

function findFirstTerminal(node, token) {
  return findFirst(node, (candidate) => isTerminal(candidate, token));
}

function sanitizeIdentifier(name) {
  return String(name || 'unnamed').replace(/[^A-Za-z0-9_.$-]/g, '_');
}

function alignTo(value, alignment) {
  const safeAlignment = Math.max(1, alignment || 1) | 0;
  const v = value | 0;
  const rem = v % safeAlignment;
  return rem === 0 ? v : (v + (safeAlignment - rem));
}

function countPointerDepthInDeclarator(declaratorNode) {
  return findAll(
    declaratorNode,
    (candidate) => candidate && candidate.kind === 'terminal' && candidate.token === 'TOKEN__2A_'
  ).length;
}

function getTypeSize(watType) {
  if (!watType) watType = 'i32';
  const __sw_107 = watType;
  if (__sw_107 === 'i64' || __sw_107 === 'f64') {
      return 8;
  }
  else if (__sw_107 === 'i8') {
      return 1;
  }
  else {
      return 4;
  }
}

function getDimensionProduct(dimensions) {
  if (!dimensions || !Array.isArray(dimensions)) return 1;
  let product = 1;
  for (let i = 0; i < dimensions.length; i++) {
    const v = dimensions[i] | 0;
    if (v > 0) product = product * v;
  }
  return product;
}

function getSymbolArrayDimensions(symbol) {
  if (!symbol) return [];
  if (Array.isArray(symbol.arrayDimensions) && symbol.arrayDimensions.length > 0) {
    return [...symbol.arrayDimensions];
  }
  if (maiacIsInteger(symbol.arrayLength) && symbol.arrayLength > 0) {
    return [symbol.arrayLength];
  }
  return [];
}

function getAlignmentForSymbol(symbol) {
  if (!symbol) return 4;
  // Arrays: alignment = element type alignment (NOT total array size)
  // e.g. char[32] has element alignment 1, int[4] has element alignment 4
  if (symbol.isArray && (symbol.pointerDepth || 0) === 0) {
    if (symbol.isStruct || symbol.typeKind === 'struct') return 4;
    const elementType = symbol.baseWatType || symbol.watType || 'i32';
    return Math.min(4, getTypeSize(elementType));
  }
  // Structs by value: align to 4
  if (symbol.isStruct || symbol.typeKind === 'struct') return 4;
  const size = getSymbolSize(symbol);
  return size >= 8 ? 8 : 4;
}

function getSymbolSize(symbol) {
  if (!symbol) return 4;
  if (symbol.isArray) {
    // An array of pointers (char *arr[], int *arr[]) stores i32 addresses per element,
    // not elements of the base type (char/int). Use pointer size (4) in that case.
    const elementSize = (symbol.pointerDepth || 0) > 0
      ? 4
      : (symbol.structLayout && (symbol.isStruct || symbol.typeKind === 'struct')
        ? (symbol.structLayout.size || 4)
        : getTypeSize(symbol.baseWatType || symbol.watType || 'i32'));
    return elementSize * getDimensionProduct(getSymbolArrayDimensions(symbol));
  }
  if ((symbol.pointerDepth || 0) > 0) return 4;
  if (symbol.structLayout && (symbol.isStruct || symbol.typeKind === 'struct')) {
    return symbol.structLayout.size || 4;
  }
  return getTypeSize(symbol.baseWatType || symbol.watType || 'i32');
}

function getStorageTypeForSymbol(symbol) {
  if (!symbol) return 'i32';
  if (symbol.isArray || symbol.isStruct || (symbol.pointerDepth || 0) > 0) {
    return 'i32';
  }
  return symbol.baseWatType || symbol.watType || 'i32';
}

function getPointerStepForSymbol(symbol) {
  if (!symbol || (symbol.pointerDepth || 0) <= 0) return 1;
  // Pointer arithmetic scales by the pointee size.
  // For pointer-to-pointer (char **, int **, etc.) the pointee is itself
  // an address, so stride must be 4 bytes regardless of base scalar type.
  const pointerDepth = symbol.pointerDepth || 0;
  if (pointerDepth === 1 && symbol.typeKind === 'struct' && symbol.structLayout) {
    return symbol.structLayout.size * getDimensionProduct(symbol.pointeeArrayDimensions || []);
  }
  const pointeeWatType = pointerDepth > 1 ? 'i32' : (symbol.baseWatType || 'i32');
  return getStrideForAccess(pointeeWatType, symbol.pointeeArrayDimensions || []);
}

function resolveDirectSymbol(name, context) {
  if (name === 'this') {
    const receiverParamNames = ['self', '__self', 'this'];

    for (const paramName of receiverParamNames) {
      const directParam = context.params.get(paramName);
      if (directParam) {
        return directParam;
      }
    }

    for (const [paramName, paramSymbol] of context.params.entries()) {
      if (/^(?:self|this)$/i.test(String(paramName || ''))) {
        return paramSymbol;
      }
    }

    for (const [, paramSymbol] of context.params.entries()) {
      if (paramSymbol && (paramSymbol.pointerDepth || 0) > 0) {
        return paramSymbol;
      }
    }
  }

  return context.locals.get(name)
    || context.params.get(name)
    || context.module.globalsByName.get(name)
    || null;
}

function extractStructTagNameFromSpecifierNode(structSpecifier) {
  if (!structSpecifier) return null;

  for (const child of childNodes(structSpecifier)) {
    if (isNonterminal(child, 'structDeclarationList')) {
      break;
    }

    if (isTerminal(child, 'Identifier')) {
      return child.value;
    }

    const nestedIdentifier = findFirstTerminal(child, 'Identifier');
    if (nestedIdentifier) {
      return nestedIdentifier.value;
    }
  }

  return null;
}

function createStructLayout(fields = [], preferredName = null) {
  let offset = 0;
  const layout = {
    name: preferredName || null,
    size: 0,
    fields: [],
    fieldsByName: new Map()
  };

  for (const field of fields) {
    const fieldSize = getSymbolSize(field);
    const alignment = getAlignmentForSymbol(field);
    offset = alignTo(offset, alignment);

    const layoutField = {
      ...field,
      offset,
      size: fieldSize
    };

    layout.fields.push(layoutField);
    layout.fieldsByName.set(layoutField.sourceName, layoutField);
    offset += fieldSize;
  }

  layout.size = alignTo(offset, 4);
  return layout;
}

function extractStructFieldDefinitions(structDeclarationList, moduleModel = null) {
  if (!structDeclarationList) {
    return [];
  }

  const fields = [];

  for (const structDeclaration of nonterminalChildren(structDeclarationList, 'structDeclaration')) {
    const specifierQualifierList = firstNonterminal(structDeclaration, 'specifierQualifierList');
    const fieldTypeInfo = extractDeclarationTypeInfo(specifierQualifierList, moduleModel);
    const structDeclaratorList = firstNonterminal(structDeclaration, 'structDeclaratorList');

    for (const structDeclarator of nonterminalChildren(structDeclaratorList, 'structDeclarator')) {
      const declaratorNode = firstNonterminal(structDeclarator, 'declarator');
      if (!declaratorNode) {
        continue;
      }

      const declaratorInfo = extractDeclaratorInfo(declaratorNode);
      const arrayDimensions = extractArrayDimensionsFromDeclarator(declaratorNode);
      const pointeeArrayDimensions = extractPointerPointeeArrayDimensionsFromDeclarator(declaratorNode);
      const isFunctionDeclaration = hasFunctionDeclaratorSuffix(declaratorNode);
      const isArray = arrayDimensions.length > 0;
      const pointerDepth = declaratorInfo.pointerDepth || 0;
      const hasCallableSignatureHints = isFunctionDeclaration
        || !!declaratorInfo.hasParameterTypeList
        || !!declaratorInfo.isVoidParameterList
        || !!declaratorInfo.isVariadic
        || (Array.isArray(declaratorInfo.params) && declaratorInfo.params.length > 0);
      const isStruct = fieldTypeInfo.typeKind === 'struct' && pointerDepth === 0 && !hasCallableSignatureHints;
      const watType = toWatType((isStruct || pointerDepth > 0 || isArray) ? 'i32' : fieldTypeInfo.baseWatType);

      fields.push({
        sourceName: declaratorInfo.sourceName,
        name: declaratorInfo.name,
        cType: fieldTypeInfo.cType,
        typeKind: fieldTypeInfo.typeKind,
        structName: fieldTypeInfo.structName || null,
        structLayout: fieldTypeInfo.structLayout || null,
        isStruct,
        pointerDepth,
        isUnsigned: !!fieldTypeInfo.isUnsigned && pointerDepth === 0,
        pointeeIsUnsigned: !!fieldTypeInfo.isUnsigned && pointerDepth === 1,
        pointeeArrayDimensions,
        baseWatType: fieldTypeInfo.baseWatType,
        watType,
        isArray,
        isFunctionDeclaration,
        params: declaratorInfo.params || [],
        isVariadic: !!declaratorInfo.isVariadic,
        hasParameterTypeList: !!declaratorInfo.hasParameterTypeList,
        hasIdentifierList: !!declaratorInfo.hasIdentifierList,
        isVoidParameterList: !!declaratorInfo.isVoidParameterList,
        arrayLength: isArray ? (arrayDimensions.length > 0 ? arrayDimensions[0] : null) : null,
        arrayDimensions
      });
    }
  }

  return fields;
}

function extractDeclarationTypeInfo(specifierNode, moduleModel = null) {
  if (countTypeQualifier(specifierNode, 'TOKEN_const') > 1) {
    throw CompilationError("Duplicate 'const' qualifier", getNodeName(specifierNode));
  }

  const structSpecifier = findTypeSpecifierNode(specifierNode, 'structOrUnionSpecifier');

  if (structSpecifier) {
    const structName = extractStructTagNameFromSpecifierNode(structSpecifier);
    const structDeclarationList = firstNonterminal(structSpecifier, 'structDeclarationList');
    const structLayout = structDeclarationList
      ? createStructLayout(extractStructFieldDefinitions(structDeclarationList, moduleModel), structName)
      : (structName && moduleModel ? resolveStructLayout(structName, moduleModel, null) : null);

    return {
      typeKind: 'struct',
      cType: structName ? `struct ${structName}` : 'struct',
      structName,
      structLayout,
      baseWatType: 'i32',
      isConst: declarationHasTypeQualifier(specifierNode, 'TOKEN_const'),
      isUnsigned: false
    };
  }

  const enumSpecifier = findTypeSpecifierNode(specifierNode, 'enumSpecifier');
  if (enumSpecifier) {
    const enumTagIdentifier = findFirst(enumSpecifier, (candidate) => isTerminal(candidate, 'Identifier'));
    const enumTagName = enumTagIdentifier ? enumTagIdentifier.value : null;
    return {
      typeKind: 'enum',
      cType: enumTagName ? `enum ${enumTagName}` : 'enum',
      enumTagName,
      structName: null,
      structLayout: null,
      baseWatType: 'i32',
      isConst: declarationHasTypeQualifier(specifierNode, 'TOKEN_const'),
      isUnsigned: false
    };
  }

  const cType = extractBuiltinType(specifierNode);
  return {
    typeKind: 'builtin',
    cType,
    structName: null,
    structLayout: null,
    baseWatType: mapCTypeToWat(cType),
    isConst: declarationHasTypeQualifier(specifierNode, 'TOKEN_const'),
    isUnsigned: isUnsignedCType(cType)
  };
}

function registerStructLayout(layout, moduleModel, explicitName = null) {
  if (!layout || !moduleModel) {
    return layout || null;
  }

  if (!moduleModel.structsByName) {
    moduleModel.structsByName = new Map();
  }
  if (!moduleModel.pendingStructLayouts) {
    moduleModel.pendingStructLayouts = [];
  }

  const name = explicitName || layout.name;

  if (name) {
    layout.name = name;
    moduleModel.structsByName.set(name, layout);
    moduleModel.pendingStructLayouts = moduleModel.pendingStructLayouts.filter((candidate) => candidate !== layout);
  } else if (!moduleModel.pendingStructLayouts.includes(layout)) {
    moduleModel.pendingStructLayouts.push(layout);
  }

  return layout;
}

function finalizeStructLayout(layout, moduleModel, seenLayouts) {
  if (!seenLayouts) seenLayouts = new Set();
  if (!layout || !moduleModel || seenLayouts.has(layout)) {
    return layout || null;
  }

  seenLayouts.add(layout);

  let offset = 0;
  for (const field of layout.fields || []) {
    if (field.isStruct && !field.structLayout && field.structName) {
      field.structLayout = resolveStructLayout(field.structName, moduleModel, null, seenLayouts);
    } else if (field.structLayout) {
      finalizeStructLayout(field.structLayout, moduleModel, seenLayouts);
    }

    const fieldSize = getSymbolSize(field);
    const alignment = getAlignmentForSymbol(field);
    offset = alignTo(offset, alignment);
    field.offset = offset;
    field.size = fieldSize;
    offset += fieldSize;
  }

  layout.size = alignTo(offset, 4);
  return layout;
}

function resolveStructLayout(structName, moduleModel, inlineLayout, seenLayouts) {
  if (!seenLayouts) seenLayouts = new Set();
  if (!moduleModel) {
    return inlineLayout || null;
  }

  let layout = null;

  if (inlineLayout) {
    layout = registerStructLayout(inlineLayout, moduleModel, structName || inlineLayout.name || null);
  } else if (structName && moduleModel.structsByName && moduleModel.structsByName.has(structName)) {
    layout = moduleModel.structsByName.get(structName);
  } else if (structName && moduleModel.pendingStructLayouts && moduleModel.pendingStructLayouts.length > 0) {
    const matchingPending = moduleModel.pendingStructLayouts.find((candidate) => candidate && candidate.name === structName);
    if (matchingPending) {
      layout = registerStructLayout(matchingPending, moduleModel, structName);
    }
  } else if (!structName && moduleModel.pendingStructLayouts && moduleModel.pendingStructLayouts.length > 0) {
    const unnamedPending = moduleModel.pendingStructLayouts.find((candidate) => candidate && !candidate.name);
    const fallbackLayout = unnamedPending || moduleModel.pendingStructLayouts[0];
    layout = registerStructLayout(fallbackLayout, moduleModel, (fallbackLayout && fallbackLayout.name) || null);
  }

  return layout ? finalizeStructLayout(layout, moduleModel, seenLayouts) : null;
}

// Dot access requires a struct object, but its storage need not be a stack frame.
// Use the same backing allocation as address-of and pointer aliases.
function getStructObjectAddress(symbol, context) {
  if (!symbol.isStruct || (symbol.pointerDepth || 0) > 0 || symbol.isArray) {
    throw CompilationError(`Struct member access requires a struct object ('${symbol.sourceName}')`, context.function.sourceName);
  }
  const address = getAddressableStorageInstructionsForSymbol(symbol, context);
  if (!address) {
    throw CompilationError(`Struct member access requires addressable storage ('${symbol.sourceName}')`, context.function.sourceName);
  }
  return address;
}

function resolveMemberAccess(name, context) {
  const parts = String(name || '').split('.').filter((x) => !!x);
  if (parts.length < 2) {
    return null;
  }

  const baseName = parts[0];
  const baseSymbol = resolveDirectSymbol(baseName, context);
  if (!baseSymbol) {
    throw CompilationError(`Unknown base symbol '${baseName}'`, context.function.sourceName);
  }

  let index = 1;
  let structLayout = null;
  let addressInstructions = null;
  let readOnly = !!baseSymbol.isConst;

  if (parts[index] === '__arrow__') {
    if ((baseSymbol.pointerDepth || 0) <= 0) {
      throw CompilationError(`'${baseName}' is not a pointer-to-struct value`, context.function.sourceName);
    }

    structLayout = resolveStructLayout(baseSymbol.structName, context.module, baseSymbol.structLayout || null);
    if (!structLayout) {
      throw CompilationError(`Unknown struct layout for pointer '${baseName}'`, context.function.sourceName);
    }

    addressInstructions = compileExpression(
      { kind: 'terminal', token: 'Identifier', value: baseName },
      context,
      { keepValue: true }
    );
    readOnly = !!baseSymbol.pointeeIsConst;
    index += 1;
  } else {
    addressInstructions = getStructObjectAddress(baseSymbol, context);
    structLayout = resolveStructLayout(baseSymbol.structName, context.module, baseSymbol.structLayout || null);
    if (!structLayout) {
      throw CompilationError(`Unknown struct layout for '${baseName}'`, context.function.sourceName);
    }
  }

  let field = null;

  while (index < parts.length) {
    const fieldName = parts[index];
    if (fieldName === '__arrow__') {
      throw CompilationError(`Malformed struct pointer access near '${name}'`, context.function.sourceName);
    }

    field = structLayout.fieldsByName.get(fieldName);
    if (!field) {
      throw CompilationError(`Unknown struct field '${fieldName}' on '${parts.slice(0, index).join('.')}'`, context.function.sourceName);
    }

    addressInstructions = [...addressInstructions, `i32.const ${field.offset | 0}`, 'i32.add'];
    const nextPart = parts[index + 1] || null;

    if (nextPart === '__arrow__') {
      if ((field.pointerDepth || 0) <= 0) {
        throw CompilationError(`Field '${fieldName}' is not a pointer and cannot use '->'`, context.function.sourceName);
      }

      structLayout = resolveStructLayout(field.structName, context.module, field.structLayout || null);
      if (!structLayout) {
        throw CompilationError(`Unknown pointed struct layout for field '${fieldName}'`, context.function.sourceName);
      }

      addressInstructions = addressInstructions.concat(getLoadOpcodeForType(field.watType || 'i32'));
      readOnly = !!field.pointeeIsConst;
      index += 2;
      continue;
    }

    if (nextPart) {
      if (!field.isStruct) {
        throw CompilationError(`Field '${fieldName}' is not a nested struct`, context.function.sourceName);
      }

      structLayout = resolveStructLayout(field.structName, context.module, field.structLayout || null);
      if (!structLayout) {
        throw CompilationError(`Unknown nested struct layout for field '${fieldName}'`, context.function.sourceName);
      }
    } else {
      structLayout = field.isStruct
        ? resolveStructLayout(field.structName, context.module, field.structLayout || null)
        : null;
    }

    index += 1;
  }

  return {
    baseSymbol,
    field,
    addressInstructions,
    readOnly,
    watType: field ? getStorageTypeForSymbol(field) : getStorageTypeForSymbol(baseSymbol),
    baseWatType: field ? (field.baseWatType || field.watType || 'i32') : (baseSymbol.baseWatType || baseSymbol.watType || 'i32'),
    pointerDepth: field ? (field.pointerDepth || 0) : (baseSymbol.pointerDepth || 0),
    pointeeArrayDimensions: field ? (field.pointeeArrayDimensions || []) : (baseSymbol.pointeeArrayDimensions || []),
    isStruct: !!(field && field.isStruct),
    structLayout
  };
}

function parseCIntegerLiteral(text) {
  const value = String(text).trim().replace(/[uUlL]+$/, '');
  if (/^0[xX][0-9a-fA-F]+$/.test(value)) return maiacParseInt(value.slice(2), 16);
  if (/^0[bB][01]+$/.test(value)) return maiacParseInt(value.slice(2), 2);
  if (/^0[0-7]+$/.test(value) && value.length > 1) return maiacParseInt(value.slice(1), 8);
  return maiacParseInt(value, 10);
}

function parseCFloatingLiteral(text) {
  return maiacParseFloat(text);
}

function parseCCharacterLiteral(text) {
  const raw = String(text).trim();
  const body = raw.replace(/^L?'/, '').replace(/'$/, '');

  const escapes = {
    '\\n': 10,
    '\\r': 13,
    '\\t': 9,
    '\\0': 0,
    '\\a': 7,
    '\\b': 8,
    '\\f': 12,
    '\\v': 11,
    "\\'": 39,
    '\\"': 34,
    '\\\\': 92
  };

  if (Object.prototype.hasOwnProperty.call(escapes, body)) {
    return escapes[body];
  }

  if (/^\\x[0-9a-fA-F]+$/.test(body)) {
    return maiacParseInt(body.slice(2), 16);
  }

  if (/^\\[0-7]{1,3}$/.test(body)) {
    return maiacParseInt(body.slice(1), 8);
  }

  return body.charCodeAt(0);
}

function parseCStringLiteral(text) {
  const raw = String(text).trim();
  const body = raw.replace(/^L?"/, '').replace(/"$/, '');
  const escapes = {
    'n': 10,
    'r': 13,
    't': 9,
    'a': 7,
    'b': 8,
    'f': 12,
    'v': 11,
    "'": 39,
    '"': 34,
    '\\': 92
  };
  const values = [];

  for (let index = 0; index < body.length; index += 1) {
    const char = body[index];

    if (char !== '\\') {
      const codePoint = body.charCodeAt(index);
      // Raw narrow-string scalars use UTF-8. Numeric escapes below remain
      // explicit byte values and must not be re-encoded as Unicode text.
      if (codePoint <= 0x7F) {
        values.push(codePoint);
      } else if (codePoint <= 0x7FF) {
        values.push(0xC0 | (codePoint >>> 6), 0x80 | (codePoint & 0x3F));
      } else if (codePoint <= 0xFFFF) {
        values.push(0xE0 | (codePoint >>> 12),
          0x80 | ((codePoint >>> 6) & 0x3F), 0x80 | (codePoint & 0x3F));
      } else {
        values.push(0xF0 | (codePoint >>> 18), 0x80 | ((codePoint >>> 12) & 0x3F),
          0x80 | ((codePoint >>> 6) & 0x3F), 0x80 | (codePoint & 0x3F));
      }
      if (codePoint > 0xFFFF) {
        index += 1;
      }
      continue;
    }

    const next = body[index + 1];
    if (next == null) {
      values.push(92);
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(escapes, next)) {
      values.push(escapes[next]);
      index += 1;
      continue;
    }

    if (next === 'x' || next === 'X') {
      let hex = '';
      let cursor = index + 2;
      while (cursor < body.length && /[0-9a-fA-F]/.test(body[cursor])) {
        hex += body[cursor];
        cursor += 1;
      }
      if (hex) {
        values.push(maiacParseInt(hex, 16));
        index = cursor - 1;
        continue;
      }
    }

    if (/[0-7]/.test(next)) {
      let octal = next;
      let cursor = index + 2;
      while (cursor < body.length && octal.length < 3 && /[0-7]/.test(body[cursor])) {
        octal += body[cursor];
        cursor += 1;
      }
      values.push(maiacParseInt(octal, 8));
      index = cursor - 1;
      continue;
    }

    values.push(next.charCodeAt(0));
    index += 1;
  }

  return values;
}

function encodeI32WordsAsBytes(values) {
  const bytes = [];

  for (const value of values) {
    const normalized = Number(value) >>> 0;
    bytes.push(
      normalized & 0xFF,
      (normalized >>> 8) & 0xFF,
      (normalized >>> 16) & 0xFF,
      (normalized >>> 24) & 0xFF
    );
  }

  return bytes;
}

function findTypeSpecifierNode(specifierNode, targetName, visited) {
  if (!visited) visited = new Set();
  if (!specifierNode || visited.has(specifierNode)) {
    return null;
  }

  if (isNonterminal(specifierNode, targetName)) {
    return specifierNode;
  }

  visited.add(specifierNode);

  const allowedContainers = new Set([
    'declarationSpecifiers',
    'declarationSpecifier',
    'specifierQualifierList',
    'specifierQualifier',
    'typeSpecifier',
    'typeSpecifierSequence',
    'namedTypeSpecifier',
    'typeQualifier',
    'storageClassSpecifier'
  ]);

  for (const child of childNodes(specifierNode)) {
    if (isNonterminal(child, targetName)) {
      return child;
    }

    if (child && child.kind === 'nonterminal' && allowedContainers.has(getNodeName(child))) {
      const nested = findTypeSpecifierNode(child, targetName, visited);
      if (nested) {
        return nested;
      }
    }
  }

  return null;
}

function extractBuiltinType(specifierNode) {
  const builtinTypes = findAll(specifierNode, (candidate) => isNonterminal(candidate, 'builtinTypeSpecifier'));
  if (builtinTypes.length === 0) return 'int';

  const keywords = [];
  for (let i = 0; i < builtinTypes.length; i++) {
    const terms = findAll(
      builtinTypes[i],
      (candidate) => candidate && candidate.kind === 'terminal' && /^TOKEN_[A-Za-z]/.test(candidate.token)
    );
    for (let j = 0; j < terms.length; j++) {
      keywords.push(terms[j].value);
    }
  }

  return keywords.join(' ').trim() || 'int';
}

function isUnsignedCType(cType) {
  const normalized = String(cType || '').replace(/\s+/g, ' ').trim();
  return normalized === 'unsigned' || normalized.startsWith('unsigned ');
}

// Maps a C type name to an internal pseudo WAT type.
// 'i8' is used internally for char: size=1, load8_u/store8. It must be
// converted to 'i32' before appearing in any WAT text (see toWatType).
function mapCTypeToWat(cType) {
  const normalized = String(cType || 'int').replace(/\s+/g, ' ').trim();

  if (normalized.includes('void')) return null;
  if (normalized.includes('double')) return 'f64';
  if (normalized.includes('float')) return 'f32';
  if (normalized.includes('long')) return 'i64';
  if (normalized === 'char' || normalized === 'unsigned char' || normalized === 'signed char') return 'i8';
  return 'i32';
}

// Converts pseudo-types to real WAT value types (WAT has no i8 locals/params).
function toWatType(t) {
  return t === 'i8' ? 'i32' : (t || 'i32');
}

function selectCommonWatType(leftType, rightType) {
  if (!leftType) leftType = 'i32';
  if (!rightType) rightType = 'i32';
  if (leftType === rightType) return leftType;
  if (leftType === 'f64' || rightType === 'f64') return 'f64';
  if (leftType === 'f32' || rightType === 'f32') return 'f32';
  if (leftType === 'i64' || rightType === 'i64') return 'i64';
  return 'i32';
}

function inferResultTypeFromInstructions(instructions, context = null) {
  if (!Array.isArray(instructions) || instructions.length === 0) {
    return null;
  }

  for (let index = instructions.length - 1; index >= 0; index -= 1) {
    const instruction = String(instructions[index] || '').trim();
    if (!instruction) {
      continue;
    }

    if (/^(?:i32|i64|f32|f64)\.(?:eq|ne|lt|gt|le|ge)(?:_|$)/.test(instruction)) return 'i32';
    if (/^f32\./.test(instruction)) return 'f32';
    if (/^f64\./.test(instruction)) return 'f64';
    if (/^i64\./.test(instruction)) return 'i64';
    if (/^i32\./.test(instruction)) return 'i32';

    const structuredResultMatch = instruction.match(/^(?:if|block|loop)\s+\(result\s+(i32|i64|f32|f64)\)$/);
    if (structuredResultMatch) {
      return structuredResultMatch[1];
    }

    const directCallMatch = instruction.match(/^call \$([^\s]+)$/);
    if (directCallMatch && context && context.module) {
      const calleeName = directCallMatch[1];
      if (Array.isArray(context.module.functions)) {
        const functionModel = context.module.functions.find(
          (candidate) => candidate && (candidate.name === calleeName || sanitizeIdentifier(candidate.sourceName) === calleeName)
        );
        if (functionModel && Object.prototype.hasOwnProperty.call(functionModel, 'resultType')) {
          return functionModel.resultType;
        }
      }
      if (Array.isArray(context.module.imports)) {
        const importModel = context.module.imports.find(
          (candidate) => candidate && (candidate.internalName === calleeName || sanitizeIdentifier(candidate.internalName) === calleeName)
        );
        if (importModel && Object.prototype.hasOwnProperty.call(importModel, 'resultType')) {
          return importModel.resultType;
        }
      }
    }

    const localGetMatch = instruction.match(/^local\.get \$([^\s]+)$/);
    if (localGetMatch && context) {
      const localName = localGetMatch[1];
      const symbols = [
        ...Array.from((context.locals || new Map()).values()),
        ...Array.from((context.params || new Map()).values())
      ];
      const symbol = symbols.find(
        (candidate) => candidate && (candidate.name === localName || sanitizeIdentifier(candidate.sourceName) === localName)
      );
      if (symbol && symbol.watType) {
        return toWatType(symbol.watType);
      }
    }

    const globalGetMatch = instruction.match(/^global\.get \$([^\s]+)$/);
    if (globalGetMatch && context && context.module && context.module.globalsByName) {
      const globalName = globalGetMatch[1];
      const symbol = Array.from(context.module.globalsByName.values()).find(
        (candidate) => candidate && (candidate.name === globalName || sanitizeIdentifier(candidate.sourceName) === globalName)
      );
      if (symbol && symbol.watType) {
        return toWatType(symbol.watType);
      }
    }
  }

  return null;
}

function coerceInstructionsToType(instructions, sourceType, targetType, context) {
  if (!sourceType) sourceType = 'i32';
  if (!targetType) targetType = 'i32';
  const from = inferResultTypeFromInstructions(instructions, context) || sourceType || targetType || 'i32';
  const to = targetType || from || 'i32';

  if (!instructions || from === to || !to) {
    return Array.isArray(instructions) ? [...instructions] : [];
  }

  const result = [...instructions];

  if (to === 'i32') {
    if (from === 'f64') return result.concat('i32.trunc_f64_s');
    if (from === 'f32') return result.concat('i32.trunc_f32_s');
    if (from === 'i64') return result.concat('i32.wrap_i64');
    return result;
  }

  if (to === 'i64') {
    if (from === 'i32') return result.concat('i64.extend_i32_s');
    if (from === 'f32') return result.concat('i64.trunc_f32_s');
    if (from === 'f64') return result.concat('i64.trunc_f64_s');
    return result;
  }

  if (to === 'f32') {
    if (from === 'i32') return result.concat('f32.convert_i32_s');
    if (from === 'i64') return result.concat('f32.convert_i64_s');
    if (from === 'f64') return result.concat('f32.demote_f64');
    return result;
  }

  if (to === 'f64') {
    if (from === 'i32') return result.concat('f64.convert_i32_s');
    if (from === 'i64') return result.concat('f64.convert_i64_s');
    if (from === 'f32') return result.concat('f64.promote_f32');
    return result;
  }

  return result;
}

function extractTypeInfoFromTypeName(typeNameNode) {
  const specifierQualifierList = firstNonterminal(typeNameNode, 'specifierQualifierList') || typeNameNode;
  const typeInfo = extractDeclarationTypeInfo(specifierQualifierList);
  const pointerDepth = countPointerDepthInDeclarator(typeNameNode);
  const isStruct = typeInfo.typeKind === 'struct' && pointerDepth === 0;
  const baseWatType = (typeInfo.baseWatType === undefined) ? 'i32' : typeInfo.baseWatType;
  const watType = toWatType((pointerDepth > 0 || isStruct) ? 'i32' : baseWatType);

  return {
    ...typeInfo,
    pointerDepth,
    isStruct,
    baseWatType,
    watType
  };
}

function getCTypeSizeForSizeof(cType) {
  const normalized = String(cType || 'int').replace(/\s+/g, ' ').trim();
  if (normalized === 'char' || normalized === 'unsigned char' || normalized === 'signed char') return 1;
  if (normalized === 'short' || normalized === 'unsigned short' || normalized === 'short int' || normalized === 'unsigned short int' || normalized === 'signed short' || normalized === 'signed short int') return 2;
  if (normalized === 'long' || normalized === 'unsigned long' || normalized === 'long int' || normalized === 'unsigned long int' || normalized === 'signed long' || normalized === 'signed long int') return 8;
  if (normalized === 'long long' || normalized === 'unsigned long long' || normalized === 'long long int') return 8;
  if (normalized === 'float') return 4;
  if (normalized === 'double') return 8;
  if (normalized === 'long double') return 8;
  return 4;
}

function getSizeFromTypeInfo(typeInfo, context = null) {
  if (!typeInfo) {
    return 4;
  }

  if ((typeInfo.pointerDepth || 0) > 0) {
    return 4;
  }

  if (typeInfo.isStruct || typeInfo.typeKind === 'struct') {
    const structLayout = context
      ? resolveStructLayout(typeInfo.structName || null, context.module, typeInfo.structLayout || null)
      : typeInfo.structLayout;
    return (structLayout && structLayout.size) || 4;
  }

  // Use C89-standard sizes, not WAT type sizes
  if (typeInfo.cType) {
    return getCTypeSizeForSizeof(typeInfo.cType);
  }

  return getTypeSize(typeInfo.baseWatType || typeInfo.watType || 'i32');
}

function extractTypeInfoFromTypeNameWithContext(typeNameNode, context) {
  const moduleModel = context ? context.module : null;
  const specifierQualifierList = firstNonterminal(typeNameNode, 'specifierQualifierList') || typeNameNode;
  const typeInfo = extractDeclarationTypeInfo(specifierQualifierList, moduleModel);
  const pointerDepth = countPointerDepthInDeclarator(typeNameNode);
  const isStruct = typeInfo.typeKind === 'struct' && pointerDepth === 0;
  const baseWatType = (typeInfo.baseWatType === undefined) ? 'i32' : typeInfo.baseWatType;
  const watType = toWatType((pointerDepth > 0 || isStruct) ? 'i32' : baseWatType);

  return {
    ...typeInfo,
    pointerDepth,
    isStruct,
    baseWatType,
    watType
  };
}

function getSizeOfTypeNameNode(typeNameNode, context) {
  return getSizeFromTypeInfo(extractTypeInfoFromTypeNameWithContext(typeNameNode, context), context);
}

function getSizeOfExpressionNode(node, context) {
  // A string literal has array type here; the usual pointer decay does not
  // apply to sizeof. Only unwrap transparent expression/parenthesis nodes.
  let stringOperand = node;
  while (stringOperand && stringOperand.kind === 'nonterminal') {
    const terminals = terminalChildren(stringOperand);
    const nested = nonterminalChildren(stringOperand);
    if (terminals.length === 1 && terminals[0].token === 'StringLiteral' && nested.length === 0) {
      return parseCStringLiteral(terminals[0].value).length + 1;
    }
    const parentheses = terminals.length === 2 && terminals[0].value === '(' && terminals[1].value === ')';
    if (nested.length !== 1 || (terminals.length !== 0 && !parentheses)) break;
    stringOperand = nested[0];
  }
  // sizeof observes the dereferenced aggregate type without evaluating it.
  // Descending to its identifier would measure the pointer instead.
  if (isNonterminal(stringOperand, 'unaryExpression')) {
    const opNode = firstNonterminal(stringOperand, 'unaryOperator');
    const opTerm = opNode ? firstTerminal(opNode) : null;
    if (opTerm && opTerm.token === 'TOKEN__2A_') {
      const operand = nonterminalChildren(stringOperand).find(child => child !== opNode);
      const layout = inferStructPointeeLayout(operand, context);
      if (layout) return layout.size || 4;
    }
  }
  const simpleIdentifier = getSimpleIdentifierName(node) || extractIdentifierFromNode(node);
  if (simpleIdentifier) {
    if (simpleIdentifier === 'NULL') {
      return 4;
    }
    const symbol = resolveSymbol(simpleIdentifier, context);
    if (symbol) {
      return getSymbolSize(symbol);
    }
  }

  return getTypeSize(inferExpressionType(node, context) || 'i32');
}

function evaluateConstantExpression(node, constants) {
  if (!constants) constants = new Map();
  if (!node) {
    return 0;
  }

  if (node.kind === 'terminal') {
    if (node.token === 'IntegerConstant') return parseCIntegerLiteral(node.value);
    if (node.token === 'FloatingConstant') return parseCFloatingLiteral(node.value);
    if (node.token === 'CharacterConstant') return parseCCharacterLiteral(node.value);
    if (node.token === 'Identifier') {
      if (constants.has(node.value)) {
        return constants.get(node.value);
      }
      if (node.value === 'NULL') {
        return 0;
      }
      throw CompilationError(`Unknown constant '${node.value}'`, 'constantExpression');
    }
    return 0;
  }

  const nodeName = getNodeName(node);
  const nestedChildren = nonterminalChildren(node);
  const pieces = childNodes(node).filter((child) => child.kind === 'nonterminal' || child.kind === 'terminal');

  if (nodeName === 'castExpression') {
    const typeName = firstNonterminal(node, 'typeName');
    if (typeName) {
      const type = extractTypeInfoFromTypeName(typeName);
      const operand = nestedChildren.find((child) => child !== typeName);
      const value = evaluateConstantExpression(operand, constants);
      if (type.isStruct || (type.pointerDepth === 0 && type.baseWatType === null) || !maiacIsFinite(value)) {
        throw CompilationError('Unsupported constant cast', 'constantExpression');
      }
      if (type.pointerDepth > 0 && value !== 0) {
        throw CompilationError('Unsupported non-null pointer constant cast', 'constantExpression');
      }
      if (type.pointerDepth === 0 && type.watType === 'f32') return maiacFround(value);
      if (type.pointerDepth === 0 && type.watType === 'f64') return value;
      const integer = maiacTrunc(value);
      if (!maiacIsSafeInteger(integer)) {
        throw CompilationError('Constant cast operand exceeds exact integer range', 'constantExpression');
      }
      const bits = type.pointerDepth > 0 ? 32 : 8 * getCTypeSizeForSizeof(type.cType);
      const isUnsigned = type.isUnsigned || type.pointerDepth > 0;
      let result = integer;
      if (bits === 8) {
        result = isUnsigned ? (integer & 0xff) : ((integer << 24) >> 24);
      } else if (bits === 16) {
        result = isUnsigned ? (integer & 0xffff) : ((integer << 16) >> 16);
      } else if (bits === 32) {
        result = isUnsigned ? (integer >>> 0) : (integer | 0);
      } else if (bits === 64 && isUnsigned && integer < 0) {
        throw CompilationError('Constant cast result exceeds exact integer range', 'constantExpression');
      }
      if (!maiacIsSafeInteger(result)) {
        throw CompilationError('Constant cast result exceeds exact integer range', 'constantExpression');
      }
      return result;
    }
  }

  if (['expression', 'assignmentExpression'].includes(nodeName) && nestedChildren.length > 0) {
    return evaluateConstantExpression(nestedChildren[nestedChildren.length - 1], constants);
  }

  if (['constant', 'primaryExpression'].includes(nodeName)) {
    if (nestedChildren.length > 0) {
      return evaluateConstantExpression(nestedChildren[nestedChildren.length - 1], constants);
    }
    // A bare terminal child (e.g. an identifier used as an enum constant inside a designator)
    const valueTerminal = childNodes(node).find(
      (child) => child.kind === 'terminal' &&
        ['Identifier', 'IntegerConstant', 'FloatingConstant', 'CharacterConstant'].includes(child.token)
    );
    if (valueTerminal) {
      return evaluateConstantExpression(valueTerminal, constants);
    }
    return 0;
  }

  if (nodeName === 'conditionalExpression') {
    if (!firstTerminal(node, 'TOKEN__3F_')) {
      return nestedChildren.length > 0 ? evaluateConstantExpression(nestedChildren[0], constants) : 0;
    }

    const conditionNode = firstNonterminal(node, 'logicalOrExpression');
    const trueNode = firstNonterminal(node, 'expression');
    const falseNode = nestedChildren[nestedChildren.length - 1];
    return evaluateConstantExpression(conditionNode, constants)
      ? evaluateConstantExpression(trueNode, constants)
      : evaluateConstantExpression(falseNode, constants);
  }

  if (nodeName === 'unaryExpression') {
    const unaryOperatorNode = firstNonterminal(node, 'unaryOperator');
    const operatorTerminal = unaryOperatorNode ? firstTerminal(unaryOperatorNode) : null;
    const operandNode = nestedChildren.find((child) => child !== unaryOperatorNode);

    if (operatorTerminal) {
      const value = evaluateConstantExpression(operandNode, constants);
      const __sw_1162 = operatorTerminal.token;
      if (__sw_1162 === 'TOKEN__2B_') {
           return value;
      }
      else if (__sw_1162 === 'TOKEN__2D_') {
           return -value;
      }
      else if (__sw_1162 === 'TOKEN__7E_') {
           return ~value;
      }
      else if (__sw_1162 === 'TOKEN__21_') {
           return value ? 0 : 1;
      }
      else {
      }
    }
  }

  const evaluableNodeNames = new Set([
    'multiplicativeExpression',
    'additiveExpression',
    'shiftExpression',
    'relationalExpression',
    'equalityExpression',
    'andExpression',
    'exclusiveOrExpression',
    'inclusiveOrExpression',
    'logicalAndExpression',
    'logicalOrExpression'
  ]);

  if (evaluableNodeNames.has(nodeName) && pieces.length > 0) {
    let value = evaluateConstantExpression(pieces[0], constants);

    for (let index = 1; index < pieces.length; index += 2) {
      const operatorNode = pieces[index];
      const rightNode = pieces[index + 1];
      if (!operatorNode || operatorNode.kind !== 'terminal' || !rightNode) {
        continue;
      }
      const right = evaluateConstantExpression(rightNode, constants);
      const __sw_1195 = operatorNode.value;
      if (__sw_1195 === '*') {
        value *= right;
      } else if (__sw_1195 === '/') {
        value = right === 0 ? 0 : maiacTrunc(value / right);
      } else if (__sw_1195 === '%') {
        value = right === 0 ? 0 : (value % right);
      } else if (__sw_1195 === '+') {
        value += right;
      } else if (__sw_1195 === '-') {
        value -= right;
      } else if (__sw_1195 === '<<') {
        value = value << right;
      } else if (__sw_1195 === '>>') {
        value = value >> right;
      } else if (__sw_1195 === '<') {
        value = value < right ? 1 : 0;
      } else if (__sw_1195 === '<=') {
        value = value <= right ? 1 : 0;
      } else if (__sw_1195 === '>') {
        value = value > right ? 1 : 0;
      } else if (__sw_1195 === '>=') {
        value = value >= right ? 1 : 0;
      } else if (__sw_1195 === '==') {
        value = value === right ? 1 : 0;
      } else if (__sw_1195 === '!=') {
        value = value !== right ? 1 : 0;
      } else if (__sw_1195 === '&') {
        value &= right;
      } else if (__sw_1195 === '^') {
        value ^= right;
      } else if (__sw_1195 === '|') {
        value |= right;
      } else if (__sw_1195 === '&&') {
        value = (value && right) ? 1 : 0;
      } else if (__sw_1195 === '||') {
        value = (value || right) ? 1 : 0;
      }
    }

    return value;
  }

  return nestedChildren.length > 0 ? evaluateConstantExpression(nestedChildren[0], constants) : 0;
}

function registerEnumConstantsFromDeclaration(declarationNode, moduleModel) {
  const enumSpecifier = findFirstNonterminal(declarationNode, 'enumSpecifier');
  if (!enumSpecifier || !moduleModel) {
    return;
  }

  if (!moduleModel.enumValues) {
    moduleModel.enumValues = new Map();
  }

  if (!moduleModel.definedEnumTags) {
    moduleModel.definedEnumTags = new Set();
  }

  const enumTagIdentifier = findFirst(
    enumSpecifier,
    (candidate) => isTerminal(candidate, 'Identifier')
  );
  const enumTag = enumTagIdentifier ? enumTagIdentifier.value : null;
  const hasBody = !!firstNonterminal(enumSpecifier, 'enumeratorList');

  if (hasBody && enumTag) {
    if (moduleModel.definedEnumTags.has(enumTag)) {
      throw CompilationError(
        `Redefinition of enum '${enumTag}'`,
        getNodeName(enumSpecifier)
      );
    }
    moduleModel.definedEnumTags.add(enumTag);
  }

  let nextValue = 0;
  for (const enumerator of findAll(enumSpecifier, (candidate) => isNonterminal(candidate, 'enumerator'))) {
    const identifier = firstTerminal(enumerator, 'Identifier');
    if (!identifier) {
      continue;
    }

    if (moduleModel.enumValues.has(identifier.value)) {
      throw CompilationError(`Duplicate enumerator name '${identifier.value}'`, getNodeName(enumerator));
    }

    const constantExpression = firstNonterminal(enumerator, 'constantExpression');
    let value = nextValue | 0;
    if (constantExpression) {
      value = evaluateConstantExpression(constantExpression, moduleModel.enumValues) | 0;
    }
    nextValue = (value + 1) | 0;
    moduleModel.enumValues.set(identifier.value, value);

    if (!moduleModel.globalsByName.has(identifier.value)) {
      const enumDef = {
        sourceName: identifier.value,
        name: sanitizeIdentifier(identifier.value),
        exportName: identifier.value,
        cType: 'enum',
        typeKind: 'enum',
        watType: 'i32',
        baseWatType: 'i32',
        pointerDepth: 0,
        mutable: false,
        exported: false,
        initExpression: `(i32.const ${value | 0})`
      };
      moduleModel.globals.push(enumDef);
      moduleModel.globalsByName.set(enumDef.sourceName, enumDef);
    }
  }
}
function extractParameters(parameterListNode, moduleModel = null) {
  if (!parameterListNode) return [];

  return nonterminalChildren(parameterListNode, 'parameterDeclaration')
    .map((parameterNode, index) => {
      const declarationSpecifiers = firstNonterminal(parameterNode, 'declarationSpecifiers');
      const declaratorNode = firstNonterminal(parameterNode, 'declarator');
      const abstractDeclaratorNode = firstNonterminal(parameterNode, 'abstractDeclarator');
      const declaratorForType = declaratorNode || abstractDeclaratorNode;
      const typeInfo = extractDeclarationTypeInfo(declarationSpecifiers, moduleModel);
      const rawPointerDepth = declaratorForType ? countPointerDepthInDeclarator(declaratorForType) : 0;
      const declaredAsArray = declaratorNode ? hasArrayDeclaratorSuffix(declaratorNode) : false;
      const arrayDimensions = declaratorNode ? extractArrayDimensionsFromDeclarator(declaratorNode) : [];
      const pointeeArrayDimensions = declaratorForType ? extractPointerPointeeArrayDimensionsFromDeclarator(declaratorForType) : [];
      const pointerDepth = declaredAsArray ? rawPointerDepth + 1 : rawPointerDepth;
      const isStruct = typeInfo.typeKind === 'struct' && pointerDepth === 0;
      const baseWatType = typeInfo.baseWatType || 'i32';
      const watType = toWatType((pointerDepth > 0 || isStruct) ? 'i32' : baseWatType);
      const nameTerminal = declaratorNode ? findFirstTerminal(declaratorNode, 'Identifier') : null;
      const originalName = nameTerminal ? nameTerminal.value : `arg${index | 0}`;

      if (!nameTerminal && !typeInfo.baseWatType && pointerDepth === 0) {
        return null;
      }

      return {
        sourceName: originalName,
        name: sanitizeIdentifier(originalName),
        cType: typeInfo.cType,
        typeKind: typeInfo.typeKind,
        structName: typeInfo.structName || null,
        structLayout: typeInfo.structLayout || null,
        isStruct,
        pointerDepth,
        rawPointerDepth,
        pointeeArrayDimensions,
        declaredAsArray,
        arrayLength: declaredAsArray ? (arrayDimensions.length > 0 ? arrayDimensions[0] : null) : null,
        arrayDimensions: declaredAsArray ? arrayDimensions : [],
        baseWatType,
        watType,
        // In C, `const T *p` means the pointee is const; the pointer variable remains mutable.
        isConst: !!typeInfo.isConst && pointerDepth === 0,
        pointeeIsConst: !!typeInfo.isConst && pointerDepth === 1,
        isUnsigned: !!typeInfo.isUnsigned && pointerDepth === 0,
        pointeeIsUnsigned: !!typeInfo.isUnsigned && pointerDepth === 1
      };
    })
    .filter((x) => !!x);
}

function countLeadingPointerDepthInDeclarator(declaratorNode) {
  if (!declaratorNode || declaratorNode.kind !== 'nonterminal') {
    return 0;
  }

  for (const child of childNodes(declaratorNode)) {
    if (isNonterminal(child, 'pointer')) {
      return (findAll(
        child,
        (candidate) => candidate && candidate.kind === 'terminal' && candidate.token === 'TOKEN__2A_'
      ).length) | 0;
    }
    if (isNonterminal(child, 'directDeclarator')) {
      break;
    }
  }

  return 0;
}

function isExplicitVoidParameterList(parameterListNode) {
  if (!parameterListNode) {
    return false;
  }

  const declarations = nonterminalChildren(parameterListNode, 'parameterDeclaration');
  if (declarations.length !== 1) {
    return false;
  }

  const parameterDeclaration = declarations[0];
  const declarationSpecifiers = firstNonterminal(parameterDeclaration, 'declarationSpecifiers');
  const declaratorNode = firstNonterminal(parameterDeclaration, 'declarator');
  const abstractDeclaratorNode = firstNonterminal(parameterDeclaration, 'abstractDeclarator');
  if (declaratorNode || abstractDeclaratorNode) {
    return false;
  }

  const typeInfo = extractDeclarationTypeInfo(declarationSpecifiers, null);
  return typeInfo && typeInfo.baseWatType === null && (typeInfo.cType || '').trim() === 'void';
}

function extractDeclaratorInfo(declaratorNode, moduleModel = null) {
  const directDeclarator = firstNonterminal(declaratorNode, 'directDeclarator')
    || findFirstNonterminal(declaratorNode, 'directDeclarator');

  if (!directDeclarator) {
    throw CompilationError('Expected a direct declarator', getNodeName(declaratorNode));
  }

  const identifier = findFirstTerminal(directDeclarator, 'Identifier');
  if (!identifier) {
    throw CompilationError('Could not find an identifier inside the declarator', getNodeName(directDeclarator));
  }

  // Use identifier-scoped suffixes to find the parameter list that belongs to
  // the function being declared (not a nested fn-ptr return type's params).
  // e.g. for `int (*getOp())(int,int)`, the identifier-scoped suffix is `()`
  // not `(int,int)` which belongs to the return-type's fn-ptr signature.
  const identifierScopedSuffixes = getIdentifierScopedDeclaratorSuffixes(declaratorNode);
  const identifierScopedFnSuffix = identifierScopedSuffixes.find((suffix) => !!firstTerminal(suffix, 'TOKEN__28_'));
  const parameterList = identifierScopedFnSuffix
    ? (firstNonterminal(identifierScopedFnSuffix, 'parameterList') || findFirstNonterminal(identifierScopedFnSuffix, 'parameterList'))
    : findFirstNonterminal(directDeclarator, 'parameterList');
  const parameterTypeList = identifierScopedFnSuffix
    ? findFirstNonterminal(identifierScopedFnSuffix, 'parameterTypeList')
    : findFirstNonterminal(directDeclarator, 'parameterTypeList');
  const identifierList = identifierScopedFnSuffix
    ? findFirstNonterminal(identifierScopedFnSuffix, 'identifierList')
    : findFirstNonterminal(directDeclarator, 'identifierList');
  const isVariadic = !!(parameterTypeList && findFirstTerminal(parameterTypeList, 'TOKEN__2E__2E__2E_'));
  const hasParameterTypeList = !!parameterTypeList;
  const hasIdentifierList = !!identifierList;
  const isVoidParameterList = hasParameterTypeList && isExplicitVoidParameterList(parameterList);

  const params = extractParameters(parameterList, moduleModel);
  const scopedDirectDeclarator = getIdentifierScopedDirectDeclarator(declaratorNode);
  const scopedDeclarator = findAll(declaratorNode, (candidate) => isNonterminal(candidate, 'declarator'))
    .find((candidate) => firstNonterminal(candidate, 'directDeclarator') === scopedDirectDeclarator);
  // Parenthesized object declarators carry their pointer beside the identifier,
  // outside the return-type prefix. Do not count stars in callback parameters.
  const nestedObjectPointerDepth = (!identifierScopedFnSuffix && scopedDeclarator
    && scopedDeclarator !== declaratorNode ? countLeadingPointerDepthInDeclarator(scopedDeclarator) : 0) | 0;
  const seenParamNames = new Set();
  for (const param of params) {
    if (!param || !param.sourceName) {
      continue;
    }
    if (seenParamNames.has(param.sourceName)) {
      throw CompilationError(
        `Duplicate parameter name '${param.sourceName}' in function '${identifier.value}'`,
        getNodeName(declaratorNode)
      );
    }
    seenParamNames.add(param.sourceName);
  }

  return {
    sourceName: identifier.value,
    name: sanitizeIdentifier(identifier.value),
    pointerDepth: (countLeadingPointerDepthInDeclarator(declaratorNode) | 0) + (nestedObjectPointerDepth | 0),
    params,
    isVariadic,
    hasParameterTypeList,
    hasIdentifierList,
    isVoidParameterList
  };
}

function emitCopyBytesFromAddress(destinationAddressInstructions, sourceAddressInstructions, byteSize, context) {
  const safeByteSize = Math.max(0, Number(byteSize) || 0);
  const wordCount = maiacFloor(safeByteSize / 4);
  const remainderBytes = safeByteSize % 4;
  const destination = ensureInternalLocal(context, createLabel(context, '__copy_destination'), 'i32');
  const source = ensureInternalLocal(context, createLabel(context, '__copy_source'), 'i32');
  const instructions = [
    ...destinationAddressInstructions, `local.set ${"$"}${destination.name}`,
    ...sourceAddressInstructions, `local.set ${"$"}${source.name}`,
  ];

  for (let offset = 0; offset < wordCount * 4; offset += 4) {
    instructions.push(
      ...withAddressOffset([`local.get ${"$"}${destination.name}`], offset),
      `local.get ${"$"}${source.name}`,
      `i32.const ${offset}`,
      'i32.add',
      'i32.load',
      'i32.store'
    );
  }

  for (let offset = wordCount * 4; offset < wordCount * 4 + remainderBytes; offset += 1) {
    instructions.push(
      ...withAddressOffset([`local.get ${"$"}${destination.name}`], offset),
      `local.get ${"$"}${source.name}`,
      `i32.const ${offset}`,
      'i32.add',
      'i32.load8_u',
      'i32.store8'
    );
  }

  return instructions;
}

function createVariadicBaseParam() {
  return {
    sourceName: '__maiac_va_base',
    name: sanitizeIdentifier('__maiac_va_base'),
    cType: 'void *',
    typeKind: 'builtin',
    structName: null,
    structLayout: null,
    isStruct: false,
    pointerDepth: 1,
    pointeeArrayDimensions: [],
    declaredAsArray: false,
    arrayLength: null,
    arrayDimensions: [],
    baseWatType: 'i32',
    watType: 'i32'
  };
}

function getIdentifierScopedDirectDeclarator(declaratorNode) {
  const identifier = findFirstTerminal(declaratorNode, 'Identifier');
  if (!identifier) {
    return null;
  }

  const directDeclarators = findAll(declaratorNode, (candidate) => isNonterminal(candidate, 'directDeclarator'));
  const matches = directDeclarators.filter((directDeclarator) => {
    const base = firstNonterminal(directDeclarator, 'directDeclaratorBase');
    const directIdentifier = base ? terminalChildren(base, 'Identifier')[0] : null;
    return !!directIdentifier && directIdentifier.value === identifier.value;
  });

  if (matches.length === 0) {
    return null;
  }

  // Prefer the deepest identifier-scoped directDeclarator (typically the final match).
  return matches[matches.length - 1];
}

function getIdentifierScopedDeclaratorSuffixes(declaratorNode) {
  // Follow the declarator spine, never parameter declarators. Parentheses
  // around a bare name are transparent: (f)(int) still declares a function.
  // A pointer or an earlier suffix binds first: (*f)(int) is an object,
  // and (*getOp())(int) gets its parameters from the inner () suffix.
  function visit(node) {
    const direct = firstNonterminal(node, 'directDeclarator');
    if (!direct) return { suffixes: [], bound: false };
    const base = firstNonterminal(direct, 'directDeclaratorBase');
    const nested = base && firstNonterminal(base, 'declarator');
    const inner = nested ? visit(nested) : { suffixes: [], bound: false };
    const suffixes = inner.bound ? inner.suffixes
      : nonterminalChildren(direct, 'directDeclaratorSuffix');
    return {
      suffixes,
      bound: inner.bound || suffixes.length > 0 || countLeadingPointerDepthInDeclarator(node) > 0
    };
  }
  return visit(declaratorNode).suffixes;
}

function hasArrayDeclaratorSuffix(declaratorNode) {
  return getIdentifierScopedDeclaratorSuffixes(declaratorNode)
    .some((suffix) => !!firstTerminal(suffix, 'TOKEN__5B_'));
}

function hasFunctionDeclaratorSuffix(declaratorNode) {
  return getIdentifierScopedDeclaratorSuffixes(declaratorNode)
    .some((suffix) => !!firstTerminal(suffix, 'TOKEN__28_'));
}

function extractArrayDimensionsFromDeclarator(declaratorNode) {
  const suffixes = getIdentifierScopedDeclaratorSuffixes(declaratorNode);
  const dimensions = [];

  for (const suffix of suffixes) {
    if (!firstTerminal(suffix, 'TOKEN__5B_')) {
      continue;
    }

    const lengthNode = firstNonterminal(suffix, 'constantExpression');
    dimensions.push(lengthNode ? evaluateConstantExpression(lengthNode) : null);
  }

  return dimensions;
}

function extractPointerPointeeArrayDimensionsFromDeclarator(declaratorNode) {
  if (!declaratorNode) {
    return [];
  }

  const allArraySuffixes = findAll(
    declaratorNode,
    (candidate) => isNonterminal(candidate, 'directDeclaratorSuffix') && !!firstTerminal(candidate, 'TOKEN__5B_')
  );
  const allDimensions = allArraySuffixes.map((suffix) => {
    const lengthNode = firstNonterminal(suffix, 'constantExpression');
    return lengthNode ? evaluateConstantExpression(lengthNode) : null;
  });

  const identifierScopedDimensions = extractArrayDimensionsFromDeclarator(declaratorNode);
  const pointeeCount = Math.max(0, allDimensions.length - identifierScopedDimensions.length);
  return allDimensions.slice(0, pointeeCount);
}

function extractArrayLengthFromDeclarator(declaratorNode) {
  const dimensions = extractArrayDimensionsFromDeclarator(declaratorNode)
    .filter((value) => maiacIsInteger(value) && value > 0);
  return dimensions.length > 0 ? dimensions[0] : null;
}

function inferArrayLengthFromInitializer(initializerNode) {
  if (!initializerNode) {
    return null;
  }

  const stringValues = getStringLiteralInitializerValues(initializerNode);
  if (stringValues) {
    return stringValues.length + 1;
  }

  const initializerList = firstNonterminal(initializerNode, 'initializerList');
  if (!initializerList) {
    return null;
  }

  const elements = nonterminalChildren(initializerList, 'initializer');
  return elements.length > 0 ? elements.length : null;
}

function extractDeclarationItems(declarationNode, moduleModel = null) {
  const declarationSpecifiers = firstNonterminal(declarationNode, 'declarationSpecifiers');
  const typeInfo = extractDeclarationTypeInfo(declarationSpecifiers, moduleModel);
  const hasStaticSpecifier = declarationHasStorageClassSpecifier(declarationSpecifiers, 'TOKEN_static');
  const hasExternSpecifier = declarationHasStorageClassSpecifier(declarationSpecifiers, 'TOKEN_extern');
  const baseWatType = typeInfo.baseWatType || 'i32';
  const initDeclaratorList = firstNonterminal(declarationNode, 'initDeclaratorList');

  if (!initDeclaratorList) {
    return [];
  }

  return nonterminalChildren(initDeclaratorList, 'initDeclarator').map((initDeclaratorNode, index) => {
    const declaratorNode = firstNonterminal(initDeclaratorNode, 'declarator');
    const declaratorInfo = extractDeclaratorInfo(declaratorNode, moduleModel);
    const initializerNode = firstNonterminal(initDeclaratorNode, 'initializer');
    const isFunctionDeclaration = hasFunctionDeclaratorSuffix(declaratorNode);
    const arrayDimensions = extractArrayDimensionsFromDeclarator(declaratorNode);
    const pointeeArrayDimensions = extractPointerPointeeArrayDimensionsFromDeclarator(declaratorNode);
    const normalizedArrayDimensions = arrayDimensions.slice();

    if (
      normalizedArrayDimensions.length > 0
      && !(maiacIsInteger(normalizedArrayDimensions[0]) && normalizedArrayDimensions[0] > 0)
    ) {
      const inferredLength = inferArrayLengthFromInitializer(initializerNode);
      if (maiacIsInteger(inferredLength) && inferredLength > 0) {
        normalizedArrayDimensions[0] = inferredLength;
      }
    }

    const isArray = normalizedArrayDimensions.length > 0;
    const hasCallableSignatureHints = isFunctionDeclaration
      || !!declaratorInfo.hasParameterTypeList
      || !!declaratorInfo.isVoidParameterList
      || !!declaratorInfo.isVariadic
      || (Array.isArray(declaratorInfo.params) && declaratorInfo.params.length > 0);
    const isStruct = typeInfo.typeKind === 'struct' && declaratorInfo.pointerDepth === 0 && !hasCallableSignatureHints;
    const watType = toWatType((declaratorInfo.pointerDepth > 0 || isArray || isStruct) ? 'i32' : baseWatType);

    return {
      sourceName: declaratorInfo.sourceName || `value${index}`,
      name: declaratorInfo.name || `value${index}`,
      cType: typeInfo.cType,
      typeKind: typeInfo.typeKind,
      structName: typeInfo.structName || null,
      structLayout: typeInfo.structLayout || null,
      isStruct,
      pointerDepth: declaratorInfo.pointerDepth || 0,
      pointeeArrayDimensions,
      baseWatType,
      watType,
      isArray,
      isFunctionDeclaration,
      params: declaratorInfo.params || [],
      isVariadic: !!declaratorInfo.isVariadic,
      hasParameterTypeList: !!declaratorInfo.hasParameterTypeList,
      hasIdentifierList: !!declaratorInfo.hasIdentifierList,
      isVoidParameterList: !!declaratorInfo.isVoidParameterList,
      arrayLength: isArray ? (normalizedArrayDimensions.length > 0 ? normalizedArrayDimensions[0] : null) : null,
      arrayDimensions: normalizedArrayDimensions,
      isStaticStorage: hasStaticSpecifier,
      isExternStorage: hasExternSpecifier,
      // Only mark the declared object as read-only when const qualifies a non-pointer object.
      isConst: !!typeInfo.isConst && declaratorInfo.pointerDepth === 0,
      // const-qualified base type with one pointer level => read-only pointee.
      pointeeIsConst: !!typeInfo.isConst && declaratorInfo.pointerDepth === 1,
      isUnsigned: !!typeInfo.isUnsigned && declaratorInfo.pointerDepth === 0,
      pointeeIsUnsigned: !!typeInfo.isUnsigned && declaratorInfo.pointerDepth === 1,
      initializer: initializerNode
    };
  });
}

function normalizeSourceForCurrentParser(source, options = {}) {
  return preprocessCSource(source, options);
}

function parseCSource(source, options = {}) {
  const normalizedSource = normalizeSourceForCurrentParser(source, {
    sourcePath: options.sourcePath || null,
    includeDirs: options.includeDirs || [],
    resolveSystemIncludes: options.resolveSystemIncludes === true
  });
  const collector = ptcCreate();
  const parser = new Parser(normalizedSource, collector);

  parser.parse();

  if (!collector.root) {
    throw maiacError('No AST was generated from the parsed input');
  }

  // Translation phase 6. The generated grammar recognizes adjacent literals;
  // concatenate decoded values, preserving escape boundaries ("\\x1" "F"
  // must not become "\\x1F"). Later lowering sees one ordinary literal.
  const concatenateStringLiterals = (node) => {
    if (!node || node.kind !== 'nonterminal') return;
    const children = childNodes(node);
    if (node.name === 'primaryExpression' && children.length > 1
        && children.every((child) => child.kind === 'terminal' && child.token === 'StringLiteral')) {
      const values = [];
      for (let i = 0; i < children.length; i++) {
        const parsedVals = parseCStringLiteral(children[i].value);
        for (let j = 0; j < parsedVals.length; j++) values.push(parsedVals[j]);
      }
      const encoded = values.map((value) => {
        if (value <= 255) {
          const hex = value.toString(16);
          return '\\x' + (hex.length < 2 ? '0' + hex : hex);
        }
        return String.fromCharCode(value);
      }).join('');
      node.children = [{ kind: children[0].kind, token: children[0].token, value: '"' + encoded + '"' }];
      return;
    }
    for (const child of children) concatenateStringLiterals(child);
  };
  concatenateStringLiterals(collector.root);

  return {
    ast: collector.root,
    json: options.serializeParseTrees === false ? null : collector.toJSON(),
    xml: options.serializeParseTrees === false ? null : collector.toXml(),
    collector,
    normalizedSource
  };
}

function declarationHasTypedefSpecifier(specifierNode) {
  return findFirst(specifierNode, (candidate) => isTerminal(candidate, 'TOKEN_typedef')) ? 1 : 0;
}

function declarationHasStorageClassSpecifier(specifierNode, token) {
  return findFirst(specifierNode, (candidate) => isTerminal(candidate, token)) ? 1 : 0;
}

function declarationHasTypeQualifier(specifierNode, token) {
  return countTypeQualifier(specifierNode, token) > 0;
}

function countTypeQualifier(specifierNode, token) {
  if (!specifierNode || isNonterminal(specifierNode, 'structOrUnionSpecifier')
      || isNonterminal(specifierNode, 'enumSpecifier')) return 0;
  if (isTerminal(specifierNode, token)) return 1;
  return (specifierNode.children || []).reduce(
    (count, child) => count + countTypeQualifier(child, token), 0,
  );
}

function normalizeCTypeForSignature(cType) {
  return String(cType || 'int').replace(/\s+/g, ' ').trim();
}

function buildFunctionReturnSignature(typeInfo, pointerDepth = 0) {
  const returnTypeInfo = typeInfo || {};
  return {
    cType: normalizeCTypeForSignature(returnTypeInfo.cType || 'int'),
    pointerDepth: pointerDepth || 0,
    typeKind: returnTypeInfo.typeKind || null,
    structName: returnTypeInfo.structName || null
  };
}

function buildFunctionParamSignature(param) {
  const sourceParam = param || {};
  return {
    cType: normalizeCTypeForSignature(sourceParam.cType || 'int'),
    pointerDepth: sourceParam.pointerDepth || 0,
    typeKind: sourceParam.typeKind || null,
    structName: sourceParam.structName || null,
    declaredAsArray: !!sourceParam.declaredAsArray
  };
}

function areFunctionReturnTypesCompatible(left, right) {
  if (!left || !right) {
    return false;
  }

  return left.cType === right.cType
    && left.pointerDepth === right.pointerDepth
    && left.typeKind === right.typeKind
    && left.structName === right.structName;
}

function areFunctionParamsCompatible(left, right) {
  if (!left || !right) {
    return false;
  }

  return left.cType === right.cType
    && left.pointerDepth === right.pointerDepth
    && left.typeKind === right.typeKind
    && left.structName === right.structName;
}

function assertFunctionSignaturesCompatible(existingSignature, currentSignature, contextName) {
  if (!existingSignature || !currentSignature) {
    return;
  }

  if (!areFunctionReturnTypesCompatible(existingSignature.returnSignature, currentSignature.returnSignature)) {
    throw CompilationError(
      `Conflicting return type for function '${currentSignature.sourceName}'`,
      contextName || currentSignature.sourceName
    );
  }

  if (existingSignature.linkage && currentSignature.linkage && existingSignature.linkage !== currentSignature.linkage) {
    throw CompilationError(
      `Conflicting linkage for function '${currentSignature.sourceName}'`,
      contextName || currentSignature.sourceName
    );
  }

  if (existingSignature.hasIdentifierList || currentSignature.hasIdentifierList) {
    throw CompilationError(
      `K&R-style identifier list declarations are not supported for function '${currentSignature.sourceName}'`,
      contextName || currentSignature.sourceName
    );
  }

  const existingHasPrototype = existingSignature.hasParameterTypeList || existingSignature.isVoidParameterList;
  const currentHasPrototype = currentSignature.hasParameterTypeList || currentSignature.isVoidParameterList;
  if (!existingHasPrototype || !currentHasPrototype) {
    return;
  }

  if (existingSignature.isVariadic !== currentSignature.isVariadic) {
    throw CompilationError(
      `Conflicting variadic signature for function '${currentSignature.sourceName}'`,
      contextName || currentSignature.sourceName
    );
  }

  if (existingSignature.isVoidParameterList !== currentSignature.isVoidParameterList) {
    throw CompilationError(
      `Conflicting parameter list for function '${currentSignature.sourceName}'`,
      contextName || currentSignature.sourceName
    );
  }

  const existingParams = existingSignature.parameterSignatures || [];
  const currentParams = currentSignature.parameterSignatures || [];

  if (existingParams.length !== currentParams.length) {
    throw CompilationError(
      `Conflicting parameter count for function '${currentSignature.sourceName}'`,
      contextName || currentSignature.sourceName
    );
  }

  for (let index = 0; index < existingParams.length; index += 1) {
    if (!areFunctionParamsCompatible(existingParams[index], currentParams[index])) {
      throw CompilationError(
        `Conflicting parameter type at position ${index + 1} for function '${currentSignature.sourceName}'`,
        contextName || currentSignature.sourceName
      );
    }
  }
}

function computeFunctionResultType(typeInfo, pointerDepth = 0) {
  const safeTypeInfo = typeInfo || {};
  const isStructReturn = safeTypeInfo.typeKind === 'struct' && pointerDepth === 0;
  const baseWatType = safeTypeInfo.baseWatType || 'i32';
  const isVoidReturn = safeTypeInfo.baseWatType === null && pointerDepth === 0 && !isStructReturn;

  if (isVoidReturn) {
    return null;
  }

  return toWatType((pointerDepth > 0 || isStructReturn) ? 'i32' : baseWatType);
}

function buildFunctionSignature(typeInfo, declaratorInfo, linkage = 'external') {
  const params = Array.isArray(declaratorInfo.params) ? declaratorInfo.params : [];
  const parameterSignatures = params.map((param) => buildFunctionParamSignature(param));

  return {
    sourceName: declaratorInfo.sourceName,
    returnSignature: buildFunctionReturnSignature(typeInfo, declaratorInfo.pointerDepth || 0),
    parameterSignatures,
    linkage,
    isVariadic: !!declaratorInfo.isVariadic,
    hasParameterTypeList: !!declaratorInfo.hasParameterTypeList,
    hasIdentifierList: !!declaratorInfo.hasIdentifierList,
    isVoidParameterList: !!declaratorInfo.isVoidParameterList,
    resultType: computeFunctionResultType(typeInfo, declaratorInfo.pointerDepth || 0)
  };
}

function functionRequiresLinearMemory(functionNode) {
  const found = findFirst(functionNode, (candidate) => {
    if (isNonterminal(candidate, 'pointer')) {
      return 1;
    }

    if (isNonterminal(candidate, 'structOrUnionSpecifier')) {
      return 1;
    }

    if (isTerminal(candidate, 'Identifier') && /\./.test(String(candidate.value || ''))) {
      return 1;
    }

    if (isNonterminal(candidate, 'directDeclaratorSuffix') && firstTerminal(candidate, 'TOKEN__5B_')) {
      return 1;
    }

    if (isNonterminal(candidate, 'postfixSuffix') && firstTerminal(candidate, 'TOKEN__5B_')) {
      return 1;
    }

    if (isNonterminal(candidate, 'unaryOperator')) {
      const operator = firstTerminal(candidate);
      return (operator && ['TOKEN__26_', 'TOKEN__2A_'].includes(operator.token)) ? 1 : 0;
    }

    return 0;
  });
  return found ? 1 : 0;
}

function buildGlobalInitializerExpression(initializerNode, globalDef, moduleModel) {
  if (globalDef && (globalDef.isArray || globalDef.isStruct)) {
    return '(i32.const 0)';
  }
  if (!initializerNode) {
    return `(${globalDef.watType}.const 0)`;
  }

  const assignmentExpression = firstNonterminal(initializerNode, 'assignmentExpression');
  const hasStringLiteral = !!findFirstTerminal(initializerNode, 'StringLiteral');
  const terminals = findAll(initializerNode, (node) => node.kind === 'terminal');
  if ((globalDef.pointerDepth || 0) > 0 && terminals.length === 1
      && terminals[0].token === 'StringLiteral' && moduleModel) {
    return `(i32.const ${registerStringLiteral(terminals[0].value, moduleModel).offset | 0})`;
  }
  const hasConstantCast = !!findFirst(initializerNode, (node) =>
    isNonterminal(node, 'castExpression') && firstNonterminal(node, 'typeName'));
  if (assignmentExpression && !hasStringLiteral && (['i32', 'i64'].includes(globalDef.watType) || hasConstantCast)) {
    const value = evaluateConstantExpression(assignmentExpression, moduleModel ? moduleModel.enumValues : new Map());
    const opcode = `${globalDef.watType}.const`;
    const formatted = globalDef.watType === 'i64'
      ? maiacTrunc(Number(value) || 0)
      : ((globalDef.watType === 'f32' || globalDef.watType === 'f64') ? (Number(value) || 0) : (value | 0));
    return `(${opcode} ${formatted})`;
  }

  const charConstant = findFirstTerminal(initializerNode, 'CharacterConstant');
  if (charConstant) {
    return `(i32.const ${parseCCharacterLiteral(charConstant.value) | 0})`;
  }

  const floatingConstant = findFirstTerminal(initializerNode, 'FloatingConstant');
  if (floatingConstant) {
    const numericValue = parseCFloatingLiteral(floatingConstant.value);
    if (globalDef.watType === 'f32') {
      return `(f32.const ${numericValue})`;
    }
    if (globalDef.watType === 'f64') {
      return `(f64.const ${numericValue})`;
    }
    if (globalDef.watType === 'i64') {
      return `(i64.const ${maiacTrunc(numericValue)})`;
    }
    return `(i32.const ${maiacTrunc(numericValue) | 0})`;
  }

  throw CompilationError(
    `Only literal global initializers are supported right now for '${globalDef.sourceName}'`,
    getNodeName(initializerNode)
  );
}

function buildModuleModel(ast, options = {}) {
  const translationItems = nonterminalChildren(ast, 'translationUnitItem');
  const moduleModel = {
    types: [],
    imports: [],
    globals: [],
    functions: [],
    tables: [],
    elements: [],
    exports: [],
    memories: [],
    dataSegments: [],
    usesLinearMemory: false,
    globalsByName: new Map(),
    functionsByName: new Map(),
    functionSignaturesByName: new Map(),
    structsByName: new Map(),
    pendingStructLayouts: [],
    enumValues: new Map(),
    definedEnumTags: new Set(),
    externVariableDeclarations: new Map(),
    stringLiterals: new Map(),
    nextDataOffset: 1024
  };

  moduleModel.functionTypes = new Map();

  const definedFunctionNames = new Set();
  for (const item of translationItems) {
    const externalDeclaration = firstNonterminal(item, 'externalDeclaration');
    if (!externalDeclaration) continue;
    const functionDefinition = firstNonterminal(externalDeclaration, 'functionDefinition');
    if (!functionDefinition) continue;
    const declaratorNode = firstNonterminal(functionDefinition, 'declarator');
    const identifier = declaratorNode ? findFirstTerminal(declaratorNode, 'Identifier') : null;
    if (identifier && identifier.value) {
      definedFunctionNames.add(identifier.value);
    }
  }

  const functionBodies = [];

  for (const item of translationItems) {
    const externalDeclaration = firstNonterminal(item, 'externalDeclaration');
    if (!externalDeclaration) continue;

    const functionDefinition = firstNonterminal(externalDeclaration, 'functionDefinition');
    if (functionDefinition) {
      const declarationSpecifiers = firstNonterminal(functionDefinition, 'declarationSpecifiers');
      const declaratorNode = firstNonterminal(functionDefinition, 'declarator');
      const declaratorInfo = extractDeclaratorInfo(declaratorNode, moduleModel);
      const returnTypeInfo = extractDeclarationTypeInfo(declarationSpecifiers, moduleModel);
      const hasStaticSpecifier = declarationHasStorageClassSpecifier(declarationSpecifiers, 'TOKEN_static');
      const functionLinkage = hasStaticSpecifier ? 'internal' : 'external';
      const signature = buildFunctionSignature(returnTypeInfo, declaratorInfo, functionLinkage);
      const resultType = signature.resultType;

      if (declaratorInfo.hasIdentifierList) {
        throw CompilationError(
          `K&R-style identifier list definitions are not supported for function '${declaratorInfo.sourceName}'`,
          getNodeName(functionDefinition)
        );
      }

      const existingSignature = moduleModel.functionSignaturesByName.get(declaratorInfo.sourceName);
      if (existingSignature) {
        assertFunctionSignaturesCompatible(existingSignature, signature, getNodeName(functionDefinition));
      }

      const existingFunction = moduleModel.functionsByName.get(declaratorInfo.sourceName);
      if (existingFunction && !existingFunction.declaredOnly) {
        throw CompilationError(`Redefinition of function '${declaratorInfo.sourceName}'`, getNodeName(functionDefinition));
      }

      const functionModel = {
        userParams: declaratorInfo.params,
        sourceName: declaratorInfo.sourceName,
        name: declaratorInfo.name,
        exportName: declaratorInfo.sourceName,
        cType: returnTypeInfo.cType,
        returnPointerDepth: declaratorInfo.pointerDepth || 0,
        resultType,
        params: declaratorInfo.isVariadic
          ? [...declaratorInfo.params, createVariadicBaseParam()]
          : declaratorInfo.params,
        isVariadic: !!declaratorInfo.isVariadic,
        hasParameterTypeList: !!declaratorInfo.hasParameterTypeList,
        hasIdentifierList: !!declaratorInfo.hasIdentifierList,
        isVoidParameterList: !!declaratorInfo.isVoidParameterList,
        linkage: functionLinkage,
        exported: functionLinkage !== 'internal',
        returnsStructByValue: returnTypeInfo.typeKind === 'struct' && (declaratorInfo.pointerDepth || 0) === 0,
        structReturnLayout: returnTypeInfo.structLayout || null,
        locals: [],
        instructions: []
      };

      if (functionModel.returnsStructByValue) {
        functionModel.resultType = null;
        const sretParam = {
          sourceName: '__maiac_sret',
          name: '__maiac_sret',
          cType: 'int *',
          typeKind: 'builtin',
          structName: null,
          structLayout: null,
          isStruct: false,
          pointerDepth: 1,
          rawPointerDepth: 1,
          pointeeArrayDimensions: [],
          declaredAsArray: false,
          arrayLength: null,
          arrayDimensions: [],
          baseWatType: 'i32',
          watType: 'i32',
          isInternalAbiParam: true
        };
        functionModel.structReturnParamName = sretParam.sourceName;
        functionModel.params = [sretParam, ...functionModel.params];
      }

      moduleModel.functionSignaturesByName.set(functionModel.sourceName, signature);
      moduleModel.functions.push(functionModel);
      moduleModel.functionsByName.set(functionModel.sourceName, functionModel);
      functionBodies.push({ node: functionDefinition, model: functionModel });
      continue;
    }

    const declaration = firstNonterminal(externalDeclaration, 'declaration');
    if (declaration) {
      registerEnumConstantsFromDeclaration(declaration, moduleModel);

      const declarationSpecifiers = firstNonterminal(declaration, 'declarationSpecifiers');
      const isTypedefDeclaration = declarationHasTypedefSpecifier(declarationSpecifiers);
      const hasStaticSpecifier = declarationHasStorageClassSpecifier(declarationSpecifiers, 'TOKEN_static');
      const typeInfo = extractDeclarationTypeInfo(declarationSpecifiers, moduleModel);
      if (typeInfo.typeKind === 'struct') {
        registerStructLayout(typeInfo.structLayout, moduleModel, typeInfo.structName || null);
      }

      if (isTypedefDeclaration) {
        continue;
      }

      for (const itemDef of extractDeclarationItems(declaration, moduleModel)) {
        if (itemDef.isFunctionDeclaration) {
          const declarationSignature = buildFunctionSignature(typeInfo, itemDef, hasStaticSpecifier ? 'internal' : 'external');
          const existingSignature = moduleModel.functionSignaturesByName.get(itemDef.sourceName);
          if (existingSignature) {
            assertFunctionSignaturesCompatible(existingSignature, declarationSignature, getNodeName(declaration));
          }
          moduleModel.functionSignaturesByName.set(itemDef.sourceName, declarationSignature);

          // Functions whose names begin with '__' are host-provided imports,
          // unless they are actually defined in this translation unit.
          // Register them so call sites can emit the correct WAT call.
          if (!definedFunctionNames.has(itemDef.sourceName) && parseHostExternName(itemDef.sourceName)) {
            registerHostExternImport(itemDef, moduleModel);
            continue;
          }

          if ((itemDef.pointerDepth || 0) > 0) {
            continue;
          }

          if (!definedFunctionNames.has(itemDef.sourceName)) {
            continue;
          }

          const existingFunction = moduleModel.functionsByName.get(itemDef.sourceName);
          if (!existingFunction) {
            moduleModel.functionsByName.set(itemDef.sourceName, {
              userParams: itemDef.params,
              sourceName: itemDef.sourceName,
              name: itemDef.name,
              exportName: itemDef.sourceName,
              cType: typeInfo.cType,
              resultType: declarationSignature.resultType,
              params: itemDef.isVariadic
                ? [...itemDef.params, createVariadicBaseParam()]
                : itemDef.params,
              isVariadic: !!itemDef.isVariadic,
              hasParameterTypeList: !!itemDef.hasParameterTypeList,
              hasIdentifierList: !!itemDef.hasIdentifierList,
              isVoidParameterList: !!itemDef.isVoidParameterList,
              linkage: declarationSignature.linkage,
              returnsStructByValue: typeInfo.typeKind === 'struct' && (itemDef.pointerDepth || 0) === 0,
              structReturnLayout: typeInfo.structLayout || null,
              declaredOnly: true
            });
          }
          continue;
        }

        const globalDef = {
          sourceName: itemDef.sourceName,
          name: itemDef.name,
          exportName: itemDef.sourceName,
          cType: itemDef.cType,
          typeKind: itemDef.typeKind,
          structName: itemDef.structName || null,
          structLayout: itemDef.structLayout || null,
          isStruct: !!itemDef.isStruct,
          isArray: !!itemDef.isArray,
          arrayLength: itemDef.arrayLength,
          arrayDimensions: Array.isArray(itemDef.arrayDimensions) ? [...itemDef.arrayDimensions] : [],
          initializer: itemDef.initializer,
          initializerBytes: itemDef.isArray
            ? getStringLiteralInitializerValues(itemDef.initializer)
            : null,
          watType: itemDef.watType,
          baseWatType: itemDef.baseWatType,
          pointerDepth: itemDef.pointerDepth || 0,
          isConst: !!itemDef.isConst,
          pointeeIsConst: !!itemDef.pointeeIsConst,
          isUnsigned: !!itemDef.isUnsigned,
          pointeeIsUnsigned: !!itemDef.pointeeIsUnsigned,
          mutable: !itemDef.isConst,
          exported: true,
          initExpression: buildGlobalInitializerExpression(itemDef.initializer, itemDef, moduleModel)
        };

        if (itemDef.isExternStorage && !itemDef.initializer) {
          if (!moduleModel.globalsByName.has(itemDef.sourceName)) {
            moduleModel.externVariableDeclarations.set(itemDef.sourceName, itemDef);
          }
          continue;
        }

        if (moduleModel.externVariableDeclarations.has(itemDef.sourceName)) {
          moduleModel.externVariableDeclarations.delete(itemDef.sourceName);
        }

        moduleModel.globals.push(globalDef);
        moduleModel.globalsByName.set(globalDef.sourceName, globalDef);
      }
    }
  }

  if (moduleModel.externVariableDeclarations.size > 0) {
    for (const [externName, externDef] of moduleModel.externVariableDeclarations.entries()) {
      if (moduleModel.globalsByName.has(externName)) {
        continue;
      }

      const fallbackGlobal = {
        sourceName: externDef.sourceName,
        name: externDef.name,
        exportName: externDef.sourceName,
        cType: externDef.cType,
        typeKind: externDef.typeKind,
        structName: externDef.structName || null,
        structLayout: externDef.structLayout || null,
        isStruct: !!externDef.isStruct,
        watType: externDef.watType,
        baseWatType: externDef.baseWatType,
        pointerDepth: externDef.pointerDepth || 0,
        isConst: !!externDef.isConst,
        pointeeIsConst: !!externDef.pointeeIsConst,
        isUnsigned: !!externDef.isUnsigned,
        pointeeIsUnsigned: !!externDef.pointeeIsUnsigned,
        mutable: !externDef.isConst,
        exported: true,
        // Current MaiaC policy for unresolved extern variables is zero fallback.
        initExpression: buildGlobalInitializerExpression(null, externDef, moduleModel)
      };

      moduleModel.globals.push(fallbackGlobal);
      moduleModel.globalsByName.set(fallbackGlobal.sourceName, fallbackGlobal);
    }
  }

  // Keep a deterministic function table so C function pointers can lower to call_indirect.
  moduleModel.functionTable = [];
  moduleModel.functionTableByName = new Map();
  for (let fti = 0; fti < moduleModel.functions.length; fti++) {
    const fn = moduleModel.functions[fti];
    fn.tableIndex = fti;
    moduleModel.functionTable.push(fn);
    moduleModel.functionTableByName.set(fn.sourceName, fn);
  }

  for (const body of functionBodies) {
    compileFunctionBody(body.node, body.model, moduleModel);
  }

  if (moduleModel.functionTable.length > 0) {
    moduleModel.tables = [{ name: 'fn_table', min: moduleModel.functionTable.length }];
    moduleModel.elements = [{ tableName: 'fn_table', offset: 0, functionNames: moduleModel.functionTable.map((fn) => fn.name) }];
  }

  if (moduleModel.usesLinearMemory) {
    const stackStart = alignTo(Math.max(1024, moduleModel.nextDataOffset), 16);
    moduleModel.memories = [{ name: 'mem', pages: maiacFloor((stackStart + 65536 + 65535) / 65536) }];

    if (!moduleModel.globalsByName.has('__stack_ptr')) {
      const stackPointerGlobal = {
        sourceName: '__stack_ptr',
        name: '__stack_ptr',
        exportName: '__stack_ptr',
        watType: 'i32',
        baseWatType: 'i32',
        pointerDepth: 0,
        mutable: true,
        exported: true,
        // Place the stack above all string-literal data. With 1-byte-per-char
        // storage the data region can easily exceed the old hard-coded 1024 byte
        // limit, causing the stack to overwrite string constants.
        initExpression: `(i32.const ${alignTo(Math.max(1024, moduleModel.nextDataOffset), 16)})`
      };
      moduleModel.globals = [stackPointerGlobal, ...moduleModel.globals];
      moduleModel.globalsByName.set(stackPointerGlobal.sourceName, stackPointerGlobal);
    }

    if (!moduleModel.globalsByName.has('__frame_ptr')) {
      const framePointerGlobal = {
        sourceName: '__frame_ptr',
        name: '__frame_ptr',
        exportName: '__frame_ptr',
        cType: 'int',
        watType: 'i32',
        baseWatType: 'i32',
        pointerDepth: 0,
        mutable: true,
        exported: true,
        initExpression: '(i32.const 0)'
      };
      moduleModel.globals = [framePointerGlobal, ...moduleModel.globals];
      moduleModel.globalsByName.set(framePointerGlobal.sourceName, framePointerGlobal);
    }
  }

  moduleModel.exports = [];
  for (let efi = 0; efi < moduleModel.functions.length; efi++) {
    const fn = moduleModel.functions[efi];
    if (fn.exported !== false) {
      moduleModel.exports.push({
        kind: 'func',
        internalName: fn.name,
        exportName: fn.exportName
      });
    }
  }
  if (moduleModel.usesLinearMemory) {
    moduleModel.exports.push({ kind: 'memory', internalName: 'mem', exportName: 'memory' });
  }
  for (let egi = 0; egi < moduleModel.globals.length; egi++) {
    const globalDef = moduleModel.globals[egi];
    if (globalDef.exported !== false) {
      moduleModel.exports.push({
        kind: 'global',
        internalName: globalDef.name,
        exportName: globalDef.exportName
      });
    }
  }

  return moduleModel;
}

function ensureImportedFunction(moduleModel, options = {}) {
  if (!moduleModel) {
    return null;
  }

  if (!moduleModel.importsBySourceName) {
    moduleModel.importsBySourceName = new Map();
  }

  const sourceName = options.sourceName;
  if (!sourceName) {
    return null;
  }

  if (moduleModel.importsBySourceName.has(sourceName)) {
    return moduleModel.importsBySourceName.get(sourceName);
  }

  const importDef = {
    sourceName,
    internalName: options.internalName || `imp_${sanitizeIdentifier(sourceName)}`,
    module: options.module || 'env',
    field: options.field || sourceName,
    paramTypes: Array.isArray(options.paramTypes) ? [...options.paramTypes] : [],
    resultType: options.resultType || null
  };

  moduleModel.imports.push(importDef);
  moduleModel.importsBySourceName.set(sourceName, importDef);
  return importDef;
}

/**
 * Parses a host-extern function name that follows the __object__method convention.
 *
 * Examples:
 *   '__console__log'  → { envKey: '__console__log', jsExpr: 'console.log', parts: ['console', 'log'] }
 *   '__alert'         → { envKey: '__alert',         jsExpr: 'alert',       parts: ['alert'] }
 *   '__Math__floor'   → { envKey: '__Math__floor',   jsExpr: 'Math.floor',  parts: ['Math', 'floor'] }
 *
 * Returns null for names that do not start with '__'.
 */
function parseHostExternName(name) {
  if (!name || !String(name).startsWith('__')) return null;
  let body = '';
  body = String(name).slice(2); // strip leading __
  const parts = body.split('__').filter((x) => !!x);
  if (parts.length === 0) return null;
  const isMaiaAbiImport = parts[0] === 'maia' && parts.length >= 3;
  return {
    envKey: name,
    jsExpr: parts.join('.'),
    parts,
    module: isMaiaAbiImport ? `maia.${parts[1]}` : 'env',
    field: isMaiaAbiImport ? parts.slice(2).join('__') : name,
    isMaiaAbiImport
  };
}

/**
 * Registers a function whose name starts with '__' as a WAT import from the
 * 'env' module and adds a lightweight stub into moduleModel.functionsByName so
 * call sites can resolve it.
 *
 * The importDef is annotated with:
 *   - .hostInfo   – result of parseHostExternName (object/method breakdown)
 *   - .paramDefs  – the raw parameter descriptors (cType, pointerDepth, …)
 *
 * These annotations are consumed by the JS-wrapper generator to produce the
 * correct host-side function (string dereferencing, method binding, etc.).
 */
function registerHostExternImport(itemDef, moduleModel) {
  const hostInfo = parseHostExternName(itemDef.sourceName);
  if (!hostInfo || !moduleModel) return null;

  const hostSignatureOverrides = {
    __malloc: { paramTypes: ['i32'], resultType: 'i32' },
    __free: { paramTypes: ['i32'], resultType: null }
  };
  const override = hostSignatureOverrides[itemDef.sourceName] || null;

  const paramDefs = Array.isArray(itemDef.params) ? itemDef.params : [];
  const paramTypes = override
    ? override.paramTypes
    : paramDefs.map((p) => toWatType(p.watType || 'i32'));

  // void return → resultType null; otherwise use the declared WAT type.
  const resultType = override
    ? override.resultType
    : ((itemDef.watType === null || (itemDef.cType === 'void' && (itemDef.pointerDepth || 0) === 0))
      ? null
      : toWatType(itemDef.watType || 'i32'));

  const importDef = ensureImportedFunction(moduleModel, {
    sourceName: itemDef.sourceName,
    internalName: `imp_${sanitizeIdentifier(itemDef.sourceName)}`,
    module: hostInfo.module,
    field: hostInfo.field,
    paramTypes,
    resultType
  });

  // Annotate the import with metadata for JS-wrapper generation.
  importDef.hostInfo = hostInfo;
  importDef.paramDefs = paramDefs;

  // Register a stub in functionsByName so call sites know this is a host import.
  if (!moduleModel.functionsByName.has(itemDef.sourceName)) {
    moduleModel.functionsByName.set(itemDef.sourceName, {
      sourceName: itemDef.sourceName,
      name: sanitizeIdentifier(itemDef.sourceName),
      isHostImport: true,
      importDef,
      resultType,
      params: paramDefs
    });
  }

  return importDef;
}

function ensureFunctionType(moduleModel, paramTypes, resultType) {
  if (!paramTypes) paramTypes = [];
  if (!moduleModel) {
    return 0;
  }

  if (!moduleModel.functionTypes) {
    moduleModel.functionTypes = new Map();
  }
  if (!Array.isArray(moduleModel.types)) {
    moduleModel.types = [];
  }

  const key = `${paramTypes.join(',')}->${resultType || 'void'}`;
  if (moduleModel.functionTypes.has(key)) {
    return moduleModel.functionTypes.get(key);
  }

  const typeIndex = moduleModel.types.length;
  moduleModel.types.push({ paramTypes: [...paramTypes], resultType: resultType || null });
  moduleModel.functionTypes.set(key, typeIndex);
  return typeIndex;
}

/**
 * Recursively collect all goto labels from a statement node.
 * This enables pre-registering all labels so goto can reference forward or backward.
 */
function collectGotoLabelsFromStatement(statementNode, labels) {
  if (!labels) labels = new Set();
  if (!statementNode) return labels;

  const directStatement = unwrapStatementNode(statementNode);
  if (!directStatement) return labels;

  // Check if this is a labeled statement
  if (isNonterminal(directStatement, 'labeledStatement')) {
    // Skip case/default labels (these are switch-specific)
    if (!firstTerminal(directStatement, 'TOKEN_case') && !firstTerminal(directStatement, 'TOKEN_default')) {
      const labelId = firstTerminal(directStatement, 'Identifier');
      if (labelId) {
        labels.add(sanitizeIdentifier(labelId.value));
      }
    }
    // Continue scanning the statement within the label
    const innerStatement = firstNonterminal(directStatement, 'statement');
    if (innerStatement) {
      collectGotoLabelsFromStatement(innerStatement, labels);
    }
  }

  // Recursively scan nested statements
  if (isNonterminal(directStatement, 'compoundStatement')) {
    const blockItems = nonterminalChildren(directStatement, 'blockItem');
    for (const blockItem of blockItems) {
      const stmt = firstNonterminal(blockItem, 'statement');
      if (stmt) {
        collectGotoLabelsFromStatement(stmt, labels);
      }
    }
  }

  if (isNonterminal(directStatement, 'selectionStatement')) {
    const statements = nonterminalChildren(directStatement, 'statement');
    for (const stmt of statements) {
      collectGotoLabelsFromStatement(stmt, labels);
    }
  }

  if (isNonterminal(directStatement, 'iterationStatement')) {
    const stmt = firstNonterminal(directStatement, 'statement');
    if (stmt) {
      collectGotoLabelsFromStatement(stmt, labels);
    }
  }

  return labels;
}

function compileFunctionBody(functionNode, functionModel, moduleModel) {
  const context = {
    module: moduleModel,
    function: functionModel,
    params: new Map(),
    locals: new Map(),
    internalLocals: new Map(),
    scopeStack: [],
    usedLocalNames: new Set((functionModel.params || []).map((param) => param.name)),
    loopStack: [],
    breakStack: [],
    gotoLabelStack: [],
    nextLabelId: 0,
    usesLinearMemory: functionRequiresLinearMemory(functionNode) || !!functionModel.returnsStructByValue,
    frameSize: 0
  };

  for (const param of functionModel.params) {
    if (param.isStruct && !param.structLayout && param.structName) {
      param.structLayout = resolveStructLayout(param.structName, moduleModel, null);
    }
    context.params.set(param.sourceName, param);
    if (context.usesLinearMemory) {
      allocateStackSlot(context, param);
    }
  }

  if (context.usesLinearMemory) {
    ensureInternalLocal(context, '__frame', 'i32');
  }

  const compoundStatement = firstNonterminal(functionNode, 'compoundStatement');
  if (!compoundStatement) {
    throw CompilationError('Expected a compound statement inside the function body', functionModel.sourceName);
  }

  // Pre-collect all labels in the function to allow unrestricted goto (forward or backward)
  const allLabels = collectGotoLabelsFromStatement(compoundStatement);
  context.gotoLabelStack = Array.from(allLabels);

  const bodyInstructions = compileCompoundStatement(compoundStatement, context);
  functionModel.instructions = [
    ...buildFunctionPrologue(context),
    ...bodyInstructions
  ];

  if (functionModel.resultType) {
    if (functionModel.resultType === 'i32') {
      functionModel.instructions.push('i32.const 0');
    } else if (functionModel.resultType === 'i64') {
      functionModel.instructions.push('i64.const 0');
    } else if (functionModel.resultType === 'f32') {
      functionModel.instructions.push('f32.const 0');
    } else if (functionModel.resultType === 'f64') {
      functionModel.instructions.push('f64.const 0');
    }
  }
  functionModel.instructions.push(...buildFunctionEpilogue(context), 'return');

  moduleModel.usesLinearMemory = moduleModel.usesLinearMemory || context.usesLinearMemory;
}

function pushScope(context) {
  if (!context.scopeStack) {
    context.scopeStack = [];
  }
  context.scopeStack.push([]);
}

function popScope(context) {
  if (!context.scopeStack || context.scopeStack.length === 0) {
    return;
  }

  const bindings = context.scopeStack.pop();
  for (let index = bindings.length - 1; index >= 0; index -= 1) {
    const binding = bindings[index];
    if (binding.previousSymbol) {
      context.locals.set(binding.name, binding.previousSymbol);
    } else {
      context.locals.delete(binding.name);
    }
  }
}

function allocateUniqueLocalName(context, preferredName) {
  const baseName = sanitizeIdentifier(preferredName || 'local');
  if (!context.usedLocalNames) {
    context.usedLocalNames = new Set();
  }

  let candidate = baseName;
  let suffix = 1;
  while (context.usedLocalNames.has(candidate)) {
    candidate = `${baseName}_${suffix}`;
    suffix += 1;
  }

  context.usedLocalNames.add(candidate);
  return candidate;
}

function registerScopedLocal(context, localEntry, nodeName = null) {
  if (!context.scopeStack || context.scopeStack.length === 0) {
    pushScope(context);
  }

  const currentScope = context.scopeStack[context.scopeStack.length - 1];
  if (currentScope.some((binding) => binding.name === localEntry.sourceName) || context.params.has(localEntry.sourceName)) {
    throw CompilationError(`Duplicate local symbol '${localEntry.sourceName}'`, nodeName || localEntry.sourceName);
  }

  const previousSymbol = context.locals.get(localEntry.sourceName) || null;
  currentScope.push({ name: localEntry.sourceName, previousSymbol });
  context.locals.set(localEntry.sourceName, localEntry);
}

function compileCompoundStatement(compoundNode, context) {
  const instructions = [];
  const blockItems = nonterminalChildren(compoundNode, 'blockItem');

  const getUserLabelFromBlockItem = (blockItem) => {
    const statementNode = firstNonterminal(blockItem, 'statement');
    const directStatement = unwrapStatementNode(statementNode);
    if (!isNonterminal(directStatement, 'labeledStatement')) {
      return null;
    }

    if (firstTerminal(directStatement, 'TOKEN_case') || firstTerminal(directStatement, 'TOKEN_default')) {
      return null;
    }

    const labelIdentifier = firstTerminal(directStatement, 'Identifier');
    return labelIdentifier ? labelIdentifier.value : null;
  };

  const compileBlockItem = (blockItem) => {
    const declaration = firstNonterminal(blockItem, 'declaration');
    if (declaration) {
      return compileLocalDeclaration(declaration, context);
    }

    const statement = firstNonterminal(blockItem, 'statement');
    if (statement) {
      return compileStatement(statement, context);
    }

    return [];
  };

  pushScope(context);

  try {
    let index = 0;
    while (index < blockItems.length) {
      let nextLabelIndex = -1;
      let nextLabelName = null;

      for (let scan = index; scan < blockItems.length; scan += 1) {
        const candidateLabel = getUserLabelFromBlockItem(blockItems[scan]);
        if (candidateLabel) {
          nextLabelIndex = scan;
          nextLabelName = candidateLabel;
          break;
        }
      }

      if (nextLabelIndex < 0 || nextLabelIndex === index) {
        instructions.push(...compileBlockItem(blockItems[index]));
        index += 1;
        continue;
      }

      const gotoLabel = sanitizeIdentifier(nextLabelName);
      instructions.push(`block ${"$"}${gotoLabel}`);
      context.gotoLabelStack.push(gotoLabel);
      try {
        for (let cursor = index; cursor < nextLabelIndex; cursor += 1) {
          instructions.push(...compileBlockItem(blockItems[cursor]));
        }
      } finally {
        context.gotoLabelStack.pop();
      }
      instructions.push('end');

      instructions.push(...compileBlockItem(blockItems[nextLabelIndex]));
      index = nextLabelIndex + 1;
    }
  } finally {
    popScope(context);
  }

  return instructions;
}

function compileLocalDeclaration(declarationNode, context) {
  const instructions = [];

  const ensureStaticLocalBackingSymbol = (localDef, structLayout) => {
    if (!context.module.staticLocalCounter) {
      context.module.staticLocalCounter = 0;
    }

    const staticId = context.module.staticLocalCounter;
    context.module.staticLocalCounter += 1;

    const functionName = sanitizeIdentifier((context.function && context.function.sourceName) || 'fn');
    const localName = sanitizeIdentifier(localDef.sourceName || 'local');
    const backingSourceName = `__static_local_${functionName}_${localName}_${staticId | 0}`;
    const backingName = sanitizeIdentifier(backingSourceName);

    const existing = context.module.globalsByName.get(backingSourceName);
    if (existing) {
      return existing;
    }

    const backingGlobal = {
      sourceName: backingSourceName,
      name: backingName,
      exportName: backingSourceName,
      cType: localDef.cType,
      typeKind: localDef.typeKind,
      structName: localDef.structName || null,
      structLayout,
      isStruct: !!localDef.isStruct,
      isArray: !!localDef.isArray,
      arrayLength: localDef.arrayLength || null,
      arrayDimensions: Array.isArray(localDef.arrayDimensions) ? [...localDef.arrayDimensions] : [],
      initializer: localDef.initializer,
      watType: localDef.watType,
      baseWatType: localDef.baseWatType,
      pointerDepth: localDef.pointerDepth || 0,
      pointeeArrayDimensions: Array.isArray(localDef.pointeeArrayDimensions) ? [...localDef.pointeeArrayDimensions] : [],
      isConst: !!localDef.isConst,
      pointeeIsConst: !!localDef.pointeeIsConst,
      isUnsigned: !!localDef.isUnsigned,
      pointeeIsUnsigned: !!localDef.pointeeIsUnsigned,
      mutable: !localDef.isConst,
      exported: false,
      initExpression: buildGlobalInitializerExpression(localDef.initializer, localDef, context.module)
    };

    context.module.globals.push(backingGlobal);
    context.module.globalsByName.set(backingGlobal.sourceName, backingGlobal);
    return backingGlobal;
  };

  // Register struct type-only declarations (e.g., `struct S { int a; };` without a variable)
  const declarationSpecifiers = firstNonterminal(declarationNode, 'declarationSpecifiers');
  const initDeclaratorList = firstNonterminal(declarationNode, 'initDeclaratorList');
  if (!initDeclaratorList && declarationSpecifiers) {
    const localTypeInfo = extractDeclarationTypeInfo(declarationSpecifiers, context.module);
    if (localTypeInfo.typeKind === 'struct' && localTypeInfo.structLayout) {
      resolveStructLayout(localTypeInfo.structName || null, context.module, localTypeInfo.structLayout);
    }
  }

  for (const localDef of extractDeclarationItems(declarationNode, context.module)) {
    const structLayout = localDef.typeKind === 'struct'
      ? resolveStructLayout(localDef.structName || null, context.module, localDef.structLayout || null)
      : null;

    const localEntry = {
      sourceName: localDef.sourceName,
      name: allocateUniqueLocalName(context, localDef.name),
      cType: localDef.cType,
      typeKind: localDef.typeKind,
      isFunctionDeclaration: !!localDef.isFunctionDeclaration,
      params: Array.isArray(localDef.params) ? [...localDef.params] : [],
      isVariadic: !!localDef.isVariadic,
      structName: localDef.structName || null,
      structLayout,
      watType: localDef.watType,
      baseWatType: localDef.baseWatType,
      pointerDepth: localDef.pointerDepth || 0,
      pointeeArrayDimensions: Array.isArray(localDef.pointeeArrayDimensions) ? [...localDef.pointeeArrayDimensions] : [],
      declaredAsArray: !!localDef.declaredAsArray,
      isStruct: !!localDef.isStruct,
      isArray: !!localDef.isArray,
      arrayLength: localDef.arrayLength || null,
      arrayDimensions: Array.isArray(localDef.arrayDimensions) ? [...localDef.arrayDimensions] : [],
      isStaticStorage: !!localDef.isStaticStorage,
      isConst: !!localDef.isConst,
      pointeeIsConst: !!localDef.pointeeIsConst,
      isUnsigned: !!localDef.isUnsigned,
      pointeeIsUnsigned: !!localDef.pointeeIsUnsigned
    };

    if (localDef.typeKind === 'struct' && !structLayout && localDef.pointerDepth === 0) {
      throw CompilationError(`Unknown struct type for '${localDef.sourceName}'`, getNodeName(declarationNode));
    }

    if (localDef.cType === 'void' && localDef.pointerDepth === 0 && !localDef.isFunctionDeclaration) {
      throw CompilationError(
        `Variable '${localDef.sourceName}' cannot be declared with type 'void'`,
        getNodeName(declarationNode)
      );
    }

    if (localDef.typeKind === 'enum' && localDef.pointerDepth === 0) {
      const enumTagName = (localDef.cType || '').replace(/^enum\s+/, '').trim();
      if (enumTagName && context.module && context.module.definedEnumTags
          && !context.module.definedEnumTags.has(enumTagName)) {
        throw CompilationError(
          `Variable '${localDef.sourceName}' declared with incomplete enum type 'enum ${enumTagName}'`,
          getNodeName(declarationNode)
        );
      }
    }

    if (localEntry.isStaticStorage) {
      const backingGlobal = ensureStaticLocalBackingSymbol(localDef, structLayout);
      localEntry.staticStorageBacking = backingGlobal;
    } else if (context.usesLinearMemory) {
      allocateStackSlot(context, localEntry);
    }

    registerScopedLocal(context, localEntry, getNodeName(declarationNode));
    if (!localEntry.isStaticStorage) {
      context.function.locals.push(localEntry);
    }

    if (localDef.initializer && !localEntry.isStaticStorage) {
      if (localEntry.isArray || localEntry.isStruct) {
        instructions.push(...compileAggregateInitializer(localEntry, localDef.initializer, context));
      } else {
        const rhsInstructions = compileInitializerValue(localDef.initializer, context, localEntry.watType || 'i32');
        if (context.usesLinearMemory) {
          instructions.push(...emitStoreInstructions(localEntry.sourceName, rhsInstructions, context, false));
        } else {
          instructions.push(...rhsInstructions);
          instructions.push(`local.set ${"$"}${localEntry.name}`);
        }
      }
    }
  }

  return instructions;
}

function getZeroValueInstructions(watType) {
  if (!watType) watType = 'i32';
  const __sw_2873 = watType;
  if (__sw_2873 === 'i64') {
       return ['i64.const 0'];
  }
  else if (__sw_2873 === 'f32') {
       return ['f32.const 0'];
  }
  else if (__sw_2873 === 'f64') {
       return ['f64.const 0'];
  }
  else {
       return ['i32.const 0'];
  }
}

function getInitializerElements(initializerNode) {
  if (!initializerNode) {
    return [];
  }

  const initializerList = firstNonterminal(initializerNode, 'initializerList');
  if (initializerList) {
    return nonterminalChildren(initializerList, 'initializer');
  }

  return [initializerNode];
}

function inferInitializerValueType(initializerNode, context) {
  const elements = getInitializerElements(initializerNode);
  const targetNode = elements[0] || initializerNode;
  return targetNode ? (inferExpressionType(targetNode, context) || 'i32') : 'i32';
}

function compileInitializerValue(initializerNode, context, expectedType = null) {
  const elements = getInitializerElements(initializerNode);
  if (elements.length > 1) {
    throw CompilationError('Nested aggregate initializers are not supported yet', getNodeName(initializerNode));
  }

  const targetNode = elements[0] || initializerNode;
  const instructions = targetNode ? compileExpression(targetNode, context, { keepValue: true }) : ['i32.const 0'];
  if (!expectedType) {
    return instructions;
  }

  return coerceInstructionsToType(instructions, inferInitializerValueType(initializerNode, context), expectedType, context);
}

function getStringLiteralInitializerValues(initializerNode) {
  if (!initializerNode) {
    return null;
  }

  const initializerList = firstNonterminal(initializerNode, 'initializerList');
  if (initializerList) {
    return null;
  }

  const stringLiteral = findFirstTerminal(initializerNode, 'StringLiteral');
  return stringLiteral ? parseCStringLiteral(stringLiteral.value) : null;
}

function withAddressOffset(addressInstructions, offset = 0) {
  if (!offset) {
    return [...addressInstructions];
  }

  return [
    ...addressInstructions,
    `i32.const ${offset}`,
    'i32.add'
  ];
}

function getArrayElementDescriptor(targetInfo) {
  const dimensions = getSymbolArrayDimensions(targetInfo);
  if (dimensions.length === 0) {
    return null;
  }

  const remainingDimensions = dimensions.slice(1);
  const baseWatType = targetInfo.baseWatType || targetInfo.watType || 'i32';

  return {
    sourceName: targetInfo.sourceName,
    name: targetInfo.name,
    cType: targetInfo.cType,
    typeKind: targetInfo.typeKind,
    structName: targetInfo.structName || null,
    structLayout: targetInfo.structLayout || null,
    isStruct: !!targetInfo.isStruct,
    pointerDepth: targetInfo.pointerDepth || 0,
    baseWatType,
    watType: (remainingDimensions.length > 0 || targetInfo.isStruct || (targetInfo.pointerDepth || 0) > 0)
      ? 'i32'
      : baseWatType,
    isArray: remainingDimensions.length > 0,
    arrayLength: remainingDimensions.length > 0 ? remainingDimensions[0] : null,
    arrayDimensions: remainingDimensions
  };
}

function compileZeroInitializerToAddress(targetInfo, addressInstructions, context) {
  if (targetInfo.isArray) {
    const declaredLength = targetInfo.arrayLength || getSymbolArrayDimensions(targetInfo)[0] || 0;
    const elementDescriptor = getArrayElementDescriptor(targetInfo);
    const stride = getSymbolSize(elementDescriptor || { watType: targetInfo.baseWatType || targetInfo.watType || 'i32' });
    const instructions = [];

    for (let index = 0; index < declaredLength; index += 1) {
      instructions.push(
        ...compileZeroInitializerToAddress(
          elementDescriptor,
          withAddressOffset(addressInstructions, index * stride),
          context
        )
      );
    }

    return instructions;
  }

  if (targetInfo.isStruct) {
    const structLayout = resolveStructLayout(targetInfo.structName || null, context.module, targetInfo.structLayout || null);
    if (!structLayout) {
      throw CompilationError(`Unknown struct type for '${targetInfo.sourceName}'`, targetInfo.sourceName);
    }

    const instructions = [];
    for (const field of structLayout.fields) {
      instructions.push(
        ...compileZeroInitializerToAddress(
          field,
          withAddressOffset(addressInstructions, field.offset),
          context
        )
      );
    }
    return instructions;
  }

  const valueType = targetInfo.baseWatType || targetInfo.watType || 'i32';
  return emitStoreToAddress(addressInstructions, getZeroValueInstructions(valueType), valueType, context, false);
}

function flattenInitializerSequence(initializerNode, output) {
  if (!output) output = [];
  if (!initializerNode) {
    return output;
  }

  const initializerList = firstNonterminal(initializerNode, 'initializerList');
  if (!initializerList) {
    output.push(initializerNode);
    return output;
  }

  for (const child of nonterminalChildren(initializerList, 'initializer')) {
    flattenInitializerSequence(child, output);
  }

  return output;
}

function getInitializerListEntries(initializerNode) {
  if (!initializerNode) {
    return [];
  }

  const initializerList = firstNonterminal(initializerNode, 'initializerList');
  if (!initializerList) {
    return [{ designation: null, initializer: initializerNode }];
  }

  const entries = [];
  let pendingDesignation = null;
  for (const child of childNodes(initializerList)) {
    if (isNonterminal(child, 'designation')) {
      pendingDesignation = child;
      continue;
    }
    if (isNonterminal(child, 'initializer')) {
      entries.push({
        designation: pendingDesignation,
        initializer: child
      });
      pendingDesignation = null;
    }
  }

  return entries;
}

function extractDesignationPath(designationNode, context) {
  if (!designationNode) {
    return [];
  }

  const designatorList = firstNonterminal(designationNode, 'designatorList');
  if (!designatorList) {
    return [];
  }

  const enumValues = (context && context.module && context.module.enumValues) || new Map();
  const path = [];
  for (const designator of nonterminalChildren(designatorList, 'designator')) {
    if (findFirstTerminal(designator, 'TOKEN__2E_')) {
      const fieldIdentifier = findFirstTerminal(designator, 'Identifier');
      if (!fieldIdentifier || !fieldIdentifier.value) {
        throw CompilationError('Invalid field designator in initializer', getNodeName(designator));
      }
      const fieldParts = String(fieldIdentifier.value)
        .split('.')
        .map((part) => part.trim())
        .filter((x) => !!x);
      for (const fieldName of fieldParts) {
        path.push({ kind: 'field', fieldName });
      }
      continue;
    }

    if (findFirstTerminal(designator, 'TOKEN__5B_')) {
      const indexExpression = findFirstNonterminal(designator, 'constantExpression');
      const integerTerminal = findFirstTerminal(designator, 'IntegerConstant');
      const characterTerminal = findFirstTerminal(designator, 'CharacterConstant');
      const index = integerTerminal
        ? parseCIntegerLiteral(integerTerminal.value)
        : (characterTerminal
          ? parseCCharacterLiteral(characterTerminal.value)
          : (indexExpression ? evaluateConstantExpression(indexExpression, enumValues) : 0));
      if (!maiacIsInteger(index) || index < 0) {
        throw CompilationError(`Array designator index must be a non-negative integer (got '${index}')`, getNodeName(designator));
      }
      path.push({ kind: 'index', index });
    }
  }

  return path;
}

function resolveAggregateTargetPath(targetInfo, addressInstructions, path, context) {
  let currentTarget = targetInfo;
  let currentAddress = [...addressInstructions];

  for (const segment of path) {
    if (segment.kind === 'field') {
      if (!currentTarget || !currentTarget.isStruct) {
        throw CompilationError(
          `Field designator '.${segment.fieldName}' requires struct target`,
          currentTarget ? currentTarget.sourceName : 'initializer'
        );
      }

      const structLayout = resolveStructLayout(
        currentTarget.structName || null,
        context.module,
        currentTarget.structLayout || null
      );
      if (!structLayout) {
        throw CompilationError(`Unknown struct type for '${currentTarget.sourceName}'`, currentTarget.sourceName);
      }

      const field = structLayout.fieldsByName.get(segment.fieldName);
      if (!field) {
        throw CompilationError(
          `Unknown field '${segment.fieldName}' in struct '${currentTarget.structName || 'anonymous'}'`,
          currentTarget.sourceName
        );
      }

      currentAddress = withAddressOffset(currentAddress, field.offset || 0);
      currentTarget = field;
      continue;
    }

    if (segment.kind === 'index') {
      if (!currentTarget || !currentTarget.isArray) {
        throw CompilationError(
          `Array designator '[${segment.index}]' requires array target`,
          currentTarget ? currentTarget.sourceName : 'initializer'
        );
      }

      const declaredLength = currentTarget.arrayLength || getSymbolArrayDimensions(currentTarget)[0] || 0;
      if (declaredLength > 0 && segment.index >= declaredLength) {
        throw CompilationError(
          `Array designator index ${segment.index} is out of bounds for '${currentTarget.sourceName}'`,
          currentTarget.sourceName
        );
      }

      const elementDescriptor = getArrayElementDescriptor(currentTarget);
      if (!elementDescriptor) {
        throw CompilationError(`Array '${currentTarget.sourceName}' has no element descriptor`, currentTarget.sourceName);
      }

      const stride = getSymbolSize(elementDescriptor);
      currentAddress = withAddressOffset(currentAddress, segment.index * stride);
      currentTarget = elementDescriptor;
    }
  }

  return {
    targetInfo: currentTarget,
    addressInstructions: currentAddress
  };
}

function resolveAggregateEntryByIndex(targetInfo, addressInstructions, index, context) {
  if (targetInfo.isArray) {
    const declaredLength = targetInfo.arrayLength || getSymbolArrayDimensions(targetInfo)[0] || 0;
    if (declaredLength > 0 && index >= declaredLength) {
      throw CompilationError(`Too many initializer elements for array '${targetInfo.sourceName}'`, targetInfo.sourceName);
    }
    const elementDescriptor = getArrayElementDescriptor(targetInfo);
    if (!elementDescriptor) {
      throw CompilationError(`Array '${targetInfo.sourceName}' has no element descriptor`, targetInfo.sourceName);
    }
    const stride = getSymbolSize(elementDescriptor);
    return {
      targetInfo: elementDescriptor,
      addressInstructions: withAddressOffset(addressInstructions, index * stride)
    };
  }

  if (targetInfo.isStruct) {
    const structLayout = resolveStructLayout(targetInfo.structName || null, context.module, targetInfo.structLayout || null);
    if (!structLayout) {
      throw CompilationError(`Unknown struct type for '${targetInfo.sourceName}'`, targetInfo.sourceName);
    }
    if (index >= structLayout.fields.length) {
      throw CompilationError(`Too many initializer elements for struct '${targetInfo.sourceName}'`, targetInfo.sourceName);
    }
    const field = structLayout.fields[index];
    return {
      targetInfo: field,
      addressInstructions: withAddressOffset(addressInstructions, field.offset || 0)
    };
  }

  throw CompilationError(`Designated initialization requires aggregate target ('${targetInfo.sourceName}')`, targetInfo.sourceName);
}

function compileInitializerNodeToAddress(targetInfo, initializerNode, addressInstructions, context) {
  const hasInitializerList = !!firstNonterminal(initializerNode, 'initializerList');

  if (targetInfo.isArray || targetInfo.isStruct) {
    if (!hasInitializerList && targetInfo.isArray) {
      throw CompilationError(
        `Array initialization currently requires brace initializers for '${targetInfo.sourceName}'`,
        targetInfo.sourceName
      );
    }
    return compileAggregateInitializerToAddress(targetInfo, initializerNode, addressInstructions, context);
  }

  const valueType = targetInfo.baseWatType || targetInfo.watType || 'i32';
  const valueInstructions = compileInitializerValue(initializerNode, context, valueType);
  return emitStoreToAddress(addressInstructions, valueInstructions, valueType, context, false);
}

function compileDesignatedAggregateInitializerToAddress(targetInfo, initializerNode, addressInstructions, context) {
  const entries = getInitializerListEntries(initializerNode);
  const instructions = compileZeroInitializerToAddress(targetInfo, addressInstructions, context);
  let nextSequentialIndex = 0;

  for (const entry of entries) {
    const designationPath = extractDesignationPath(entry.designation, context);

    let resolved = null;
    if (designationPath.length > 0) {
      resolved = resolveAggregateTargetPath(targetInfo, addressInstructions, designationPath, context);

      const firstSegment = designationPath[0];
      if (firstSegment.kind === 'index') {
        nextSequentialIndex = firstSegment.index + 1;
      } else if (firstSegment.kind === 'field' && targetInfo.isStruct) {
        const structLayout = resolveStructLayout(targetInfo.structName || null, context.module, targetInfo.structLayout || null);
        if (structLayout) {
          const fieldIndex = structLayout.fields.findIndex((field) => field.sourceName === firstSegment.fieldName);
          if (fieldIndex >= 0) {
            nextSequentialIndex = fieldIndex + 1;
          }
        }
      }
    } else {
      resolved = resolveAggregateEntryByIndex(targetInfo, addressInstructions, nextSequentialIndex, context);
      nextSequentialIndex += 1;
    }

    instructions.push(
      ...compileInitializerNodeToAddress(
        resolved.targetInfo,
        entry.initializer,
        resolved.addressInstructions,
        context
      )
    );
  }

  return instructions;
}

function consumeAggregateInitializerValuesToAddress(targetInfo, initializerValues, state, addressInstructions, context) {
  if (targetInfo.isArray) {
    const declaredLength = targetInfo.arrayLength || getSymbolArrayDimensions(targetInfo)[0] || 0;
    const elementDescriptor = getArrayElementDescriptor(targetInfo);
    const elementType = elementDescriptor && !elementDescriptor.isArray && !elementDescriptor.isStruct
      ? ((elementDescriptor.pointerDepth || 0) > 0 ? 'i32' : (elementDescriptor.baseWatType || elementDescriptor.watType || 'i32'))
      : ((targetInfo.pointerDepth || 0) > 0 ? 'i32' : (targetInfo.baseWatType || targetInfo.watType || 'i32'));
    const stride = getSymbolSize(elementDescriptor || { watType: elementType });
    const instructions = [];

    for (let index = 0; index < declaredLength; index += 1) {
      const elementAddress = withAddressOffset(addressInstructions, index * stride);
      if (elementDescriptor && (elementDescriptor.isArray || elementDescriptor.isStruct)) {
        instructions.push(
          ...consumeAggregateInitializerValuesToAddress(
            elementDescriptor,
            initializerValues,
            state,
            elementAddress,
            context
          )
        );
      } else if (state.index < initializerValues.length) {
        const valueInstructions = compileInitializerValue(initializerValues[state.index], context, elementType);
        state.index += 1;
        instructions.push(...emitStoreToAddress(elementAddress, valueInstructions, elementType, context, false));
      } else {
        instructions.push(...compileZeroInitializerToAddress(elementDescriptor || targetInfo, elementAddress, context));
      }
    }

    return instructions;
  }

  if (targetInfo.isStruct) {
    const structLayout = resolveStructLayout(targetInfo.structName || null, context.module, targetInfo.structLayout || null);
    if (!structLayout) {
      throw CompilationError(`Unknown struct type for '${targetInfo.sourceName}'`, targetInfo.sourceName);
    }

    const instructions = [];
    for (const field of structLayout.fields) {
      const fieldAddress = withAddressOffset(addressInstructions, field.offset);
      if (field.isArray || field.isStruct) {
        instructions.push(
          ...consumeAggregateInitializerValuesToAddress(
            field,
            initializerValues,
            state,
            fieldAddress,
            context
          )
        );
      } else if (state.index < initializerValues.length) {
        const valueType = field.baseWatType || field.watType || 'i32';
        const valueInstructions = compileInitializerValue(initializerValues[state.index], context, valueType);
        state.index += 1;
        instructions.push(...emitStoreToAddress(fieldAddress, valueInstructions, valueType, context, false));
      } else {
        instructions.push(...compileZeroInitializerToAddress(field, fieldAddress, context));
      }
    }

    return instructions;
  }

  if (state.index < initializerValues.length) {
    const valueType = targetInfo.baseWatType || targetInfo.watType || 'i32';
    const valueInstructions = compileInitializerValue(initializerValues[state.index], context, valueType);
    state.index += 1;
    return emitStoreToAddress(addressInstructions, valueInstructions, valueType, context, false);
  }

  return compileZeroInitializerToAddress(targetInfo, addressInstructions, context);
}

function compileAggregateInitializerToAddress(targetInfo, initializerNode, addressInstructions, context) {
  const initializerEntries = getInitializerListEntries(initializerNode);
  const hasDesignation = initializerEntries.some((entry) => !!entry.designation);

  if (hasDesignation) {
    if (!targetInfo.isArray && !targetInfo.isStruct) {
      throw CompilationError(
        `Designated initialization requires aggregate target ('${targetInfo.sourceName}')`,
        targetInfo.sourceName
      );
    }
    return compileDesignatedAggregateInitializerToAddress(targetInfo, initializerNode, addressInstructions, context);
  }

  if (targetInfo.isArray) {
    const declaredLength = targetInfo.arrayLength || getSymbolArrayDimensions(targetInfo)[0] || 0;
    const stringValues = getStringLiteralInitializerValues(initializerNode);
    const hasInitializerList = !!firstNonterminal(initializerNode, 'initializerList');
    const elementDescriptor = getArrayElementDescriptor(targetInfo);
    const elementType = elementDescriptor && !elementDescriptor.isArray && !elementDescriptor.isStruct
      ? (elementDescriptor.baseWatType || elementDescriptor.watType || 'i32')
      : (targetInfo.baseWatType || 'i32');
    const stride = getSymbolSize(elementDescriptor || { watType: elementType });

    if (!declaredLength) {
      throw CompilationError(`Array '${targetInfo.sourceName}' requires a fixed length for initialization`, targetInfo.sourceName);
    }

    if (stringValues) {
      if (!String(targetInfo.cType || '').includes('char') || (elementDescriptor && (elementDescriptor.isArray || elementDescriptor.isStruct))) {
        throw CompilationError(
          `String literal array initialization is currently supported only for flat char arrays ('${targetInfo.sourceName}')`,
          targetInfo.sourceName
        );
      }

      if (stringValues.length > declaredLength) {
        throw CompilationError(`String literal is too large for array '${targetInfo.sourceName}'`, targetInfo.sourceName);
      }

      const instructions = [];
      const paddedValues = [...stringValues];
      if (paddedValues.length < declaredLength) {
        paddedValues.push(0);
      }
      while (paddedValues.length < declaredLength) {
        paddedValues.push(0);
      }

      for (let index = 0; index < declaredLength; index += 1) {
        instructions.push(
          ...emitStoreToAddress(
            withAddressOffset(addressInstructions, index * stride),
            [`i32.const ${paddedValues[index] !== undefined && paddedValues[index] !== null ? paddedValues[index] : 0}`],
            elementType,
            context,
            false
          )
        );
      }

      return instructions;
    }

    if (!hasInitializerList) {
      throw CompilationError(
        `Array initialization currently requires brace initializers for '${targetInfo.sourceName}'`,
        targetInfo.sourceName
      );
    }
  } else if (targetInfo.isStruct && !firstNonterminal(initializerNode, 'initializerList')) {
    // Struct copy initialization: copy bytes from source struct to destination
    const structSize = (targetInfo.structLayout && targetInfo.structLayout.size) || getSymbolSize(targetInfo);
    const sourceExprNode = firstNonterminal(initializerNode, 'expression') || 
                          firstNonterminal(initializerNode, 'assignmentExpression') ||
                          initializerNode;
    
    // Compile the source expression to get its address (should be an identifier or address-of expression)
    const sourceExprInstructions = compileExpression(sourceExprNode, context, { keepValue: true });
    
    // Generate memory copy instructions: copy structSize bytes from source to destination
    // Strategy: copy word-by-word (i32 = 4 bytes) for efficiency, then remainder bytes
    const wordCount = maiacFloor(structSize / 4);
    const remainderBytes = structSize % 4;
    
    const instructions = [];
    
    // Copy word-by-word (4 bytes at a time)
    for (let offset = 0; offset < wordCount * 4; offset += 4) {
      // Destination address
      const destAddr = withAddressOffset(addressInstructions, offset);
      // Source address
      const srcAddr = [
        ...sourceExprInstructions,
        `i32.const ${offset}`,
        'i32.add'
      ];
      
      instructions.push(
        ...destAddr,           // destination address on stack
        ...srcAddr,            // source address on stack for load
        'i32.load',            // load from source
        'i32.store'            // store to destination
      );
    }
    
    // Copy remainder bytes individually (1 byte at a time)
    let byteOffset = wordCount * 4;
    for (let i = 0; i < remainderBytes; i += 1) {
      const destAddr = withAddressOffset(addressInstructions, byteOffset);
      const srcAddr = [
        ...sourceExprInstructions,
        `i32.const ${byteOffset}`,
        'i32.add'
      ];
      
      instructions.push(
        ...destAddr,           // destination address on stack
        ...srcAddr,            // source address on stack for load
        'i32.load8_u',         // load 1 byte from source (unsigned)
        'i32.store8'           // store to destination (1 byte)
      );
      byteOffset += 1;
    }
    
    return instructions;
  }

  const initializerValues = flattenInitializerSequence(initializerNode);
  const state = {};
  state.index = 0;
  const instructions = consumeAggregateInitializerValuesToAddress(
    targetInfo,
    initializerValues,
    state,
    addressInstructions,
    context
  );

  if (state.index < initializerValues.length) {
    const aggregateKind = targetInfo.isArray ? 'array' : (targetInfo.isStruct ? 'struct' : 'object');
    throw CompilationError(`Too many initializer elements for ${aggregateKind} '${targetInfo.sourceName}'`, targetInfo.sourceName);
  }

  return instructions;
}

function compileAggregateInitializer(localEntry, initializerNode, context) {
  return compileAggregateInitializerToAddress(
    localEntry,
    initializerNode,
    emitAddressOfSymbol(localEntry.sourceName, context),
    context
  );
}

function compileArrayInitializer(localEntry, initializerNode, context) {
  return compileAggregateInitializer(localEntry, initializerNode, context);
}

function ensureInternalLocal(context, baseName, watType = 'i32') {
  const normalizedWatType = toWatType(watType || 'i32');
  const key = `${baseName}:${normalizedWatType}`;
  if (!context.internalLocals.has(key)) {
    const localEntry = {
      sourceName: baseName,
      name: sanitizeIdentifier(baseName),
      watType: normalizedWatType,
      internal: true
    };
    context.internalLocals.set(key, localEntry);
    context.function.locals.push(localEntry);
  }
  return context.internalLocals.get(key);
}

function allocateStackSlot(context, symbol) {
  if (!context.usesLinearMemory || !symbol || symbol.hasStackOffset) {
    return symbol ? symbol.stackOffset : null;
  }

  const size = getSymbolSize(symbol);
  const alignment = getAlignmentForSymbol(symbol);
  context.frameSize = alignTo(context.frameSize, alignment);
  symbol.stackOffset = context.frameSize;
  symbol.hasStackOffset = true;
  context.frameSize += size;
  return symbol.stackOffset;
}

function allocateStructReturnTemporary(context, structLayout) {
  context.usesLinearMemory = true;
  // Each call expression needs independent storage: evaluating an argument
  // can itself call a struct-returning function. Frame slots also prevent
  // repeated calls in a loop from continually advancing the linear stack.
  const temporary = {
    isStruct: true,
    structLayout: structLayout || { size: 4, alignment: 4 },
    pointerDepth: 0,
  };
  const offset = allocateStackSlot(context, temporary);
  const local = ensureInternalLocal(context, createLabel(context, '__maiac_sret_tmp'), 'i32');
  const frame = ensureInternalLocal(context, '__frame', 'i32');
  return {
    local,
    prepare: [`local.get ${"$"}${frame.name}`, `i32.const ${offset}`, 'i32.add', `local.tee ${"$"}${local.name}`],
  };
}

function buildFunctionPrologue(context) {
  if (!context.usesLinearMemory) {
    return [];
  }

  const frameLocal = ensureInternalLocal(context, '__frame', 'i32');
  const parentFrameLocal = ensureInternalLocal(context, '__parent_frame', 'i32');
  const frameSize = alignTo(context.frameSize, 8);
  const instructions = [
    'global.get $__frame_ptr',
    `local.set ${"$"}${parentFrameLocal.name}`,
    'global.get $__stack_ptr',
    `local.set ${"$"}${frameLocal.name}`,
    `local.get ${"$"}${frameLocal.name}`,
    'global.set $__frame_ptr'
  ];

  if (frameSize > 0) {
    instructions.push(
      'global.get $__stack_ptr',
      `i32.const ${frameSize}`,
      'i32.add',
      'global.set $__stack_ptr'
    );
  }

  for (const param of context.params.values()) {
    if (!param.hasStackOffset) continue;
    if (param.isStruct && (param.pointerDepth || 0) === 0) {
      instructions.push(
        ...emitCopyBytesFromAddress(
          emitAddressOfSymbol(param.sourceName, context),
          [`local.get ${"$"}${param.name}`],
          getSymbolSize(param),
          context
        )
      );
    } else {
      instructions.push(
        ...emitStoreToAddress(
          emitAddressOfSymbol(param.sourceName, context),
          [`local.get ${"$"}${param.name}`],
          param.watType,
          context,
          false
        )
      );
    }
  }

  return instructions;
}

function buildFunctionEpilogue(context) {
  if (!context.usesLinearMemory) {
    return [];
  }

  const frameLocal = ensureInternalLocal(context, '__frame', 'i32');
  const parentFrameLocal = ensureInternalLocal(context, '__parent_frame', 'i32');
  return [
    `local.get ${"$"}${parentFrameLocal.name}`,
    'global.set $__frame_ptr',
    `local.get ${"$"}${frameLocal.name}`,
    'global.set $__stack_ptr'
  ];
}

function createLabel(context, prefix) {
  const id = context.nextLabelId++;
  return sanitizeIdentifier(`${context.function.name}_${prefix}_${id}`);
}

function compileStatement(statementNode, context) {
  const directChild = isNonterminal(statementNode, 'statement')
    ? (nonterminalChildren(statementNode)[0] || null)
    : statementNode;
  if (!directChild) return [];

  const statementType = getNodeName(directChild);

  if (statementType === 'jumpStatement') {
    return compileJumpStatement(directChild, context);
  }

  if (statementType === 'expressionStatement') {
    const expressionNode = firstNonterminal(directChild, 'expression');
    if (!expressionNode) return [];

    const instructions = compileExpression(expressionNode, context, { keepValue: true });
    const produces = expressionProducesValue(expressionNode, context);
    if (produces) {
      instructions.push('drop');
    } else if (instructions.length > 0 && instructions[instructions.length - 1] === 'i32.const 0') {
      // Void calls/casts may synthesize a sentinel i32.const 0 for composability.
      // As a standalone statement, this must be discarded to avoid stack imbalance.
      instructions.pop();
    }
    return instructions;
  }

  if (statementType === 'compoundStatement') {
    return compileCompoundStatement(directChild, context);
  }

  if (statementType === 'selectionStatement') {
    return compileSelectionStatement(directChild, context);
  }

  if (statementType === 'labeledStatement') {
    return compileLabeledStatement(directChild, context);
  }

  if (statementType === 'iterationStatement') {
    return compileIterationStatement(directChild, context);
  }

  throw CompilationError(`Unsupported statement type: ${statementType}`, statementType);
}

function compileJumpStatement(jumpNode, context) {
  const jumpKeyword = childNodes(jumpNode).find(
    (child) => child.kind === 'terminal' && ['TOKEN_return', 'TOKEN_break', 'TOKEN_continue', 'TOKEN_goto'].includes(child.token)
  );

  if (!jumpKeyword) {
    throw CompilationError('Unsupported jump statement', getNodeName(jumpNode));
  }

  if (jumpKeyword.token === 'TOKEN_return') {
    const expressionNode = firstNonterminal(jumpNode, 'expression');
    if (context.function.returnsStructByValue) {
      if (!expressionNode) {
        return [
          ...buildFunctionEpilogue(context),
          'return'
        ];
      }

      const sretParam = context.params.get(context.function.structReturnParamName || '__maiac_sret');
      if (!sretParam) {
        throw CompilationError('Missing hidden struct return parameter', getNodeName(jumpNode));
      }

      const resolvedLayout = resolveStructLayout(
        (context.function.structReturnLayout && context.function.structReturnLayout.name) || null,
        context.module,
        context.function.structReturnLayout || null
      );
      const structSize = (resolvedLayout && resolvedLayout.size) || 4;
      const sourceAddressInstructions = compileExpression(expressionNode, context, { keepValue: true });

      return [
        ...emitCopyBytesFromAddress([`local.get ${"$"}${sretParam.name}`], sourceAddressInstructions, structSize, context),
        ...buildFunctionEpilogue(context),
        'return'
      ];
    }

    if (!expressionNode) {
      return [
        ...buildFunctionEpilogue(context),
        'return'
      ];
    }

    const returnType = context.function.resultType || 'i32';
    const expressionType = inferExpressionType(expressionNode, context) || returnType;
    return [
      ...coerceInstructionsToType(
        compileExpression(expressionNode, context, { keepValue: true }),
        expressionType,
        returnType,
        context
      ),
      ...buildFunctionEpilogue(context),
      'return'
    ];
  }

  if (jumpKeyword.token === 'TOKEN_break') {
    const activeBreak = context.breakStack[context.breakStack.length - 1];
    if (!activeBreak) {
      throw CompilationError(`'${jumpKeyword.value}' used outside a loop or switch`, getNodeName(jumpNode));
    }
    return [`br ${"$"}${activeBreak.breakLabel}`];
  }

  if (jumpKeyword.token === 'TOKEN_continue') {
    const activeLoop = context.loopStack[context.loopStack.length - 1];
    if (!activeLoop) {
      throw CompilationError(`'${jumpKeyword.value}' used outside a loop`, getNodeName(jumpNode));
    }
    return [`br ${"$"}${activeLoop.continueLabel}`];
  }

  if (jumpKeyword.token === 'TOKEN_goto') {
    const labelToken = childNodes(jumpNode).find((child) => child.kind === 'terminal' && child.token === 'Identifier');
    if (!labelToken || !labelToken.value) {
      throw CompilationError('Malformed goto statement', getNodeName(jumpNode));
    }

    const targetLabel = sanitizeIdentifier(labelToken.value);
    if (!context.gotoLabelStack.includes(targetLabel)) {
      throw CompilationError(
        `Unsupported goto target '${labelToken.value}'. Only forward goto inside the same compound block is currently supported`,
        getNodeName(jumpNode)
      );
    }

    return [`br ${"$"}${targetLabel}`];
  }

  throw CompilationError(`Unsupported jump keyword '${jumpKeyword.value}'`, getNodeName(jumpNode));
}

function unwrapStatementNode(statementNode) {
  if (!statementNode) {
    return null;
  }

  if (isNonterminal(statementNode, 'statement')) {
    return nonterminalChildren(statementNode)[0] || null;
  }

  return statementNode;
}

function collectSwitchSections(statementNode, context) {
  const directNode = unwrapStatementNode(statementNode);
  const sections = [];
  let currentSection = null;

  if (!isNonterminal(directNode, 'compoundStatement')) {
    const targetStatement = unwrapStatementNode(directNode);
    if (targetStatement) {
      if (!currentSection) {
        currentSection = { labels: [], items: [] };
        sections.push(currentSection);
      }
      currentSection.items.push({ kind: 'statement', node: targetStatement });
    }
    return sections;
  }

  for (const blockItem of nonterminalChildren(directNode, 'blockItem')) {
    const declaration = firstNonterminal(blockItem, 'declaration');
    if (declaration) {
      if (!currentSection) {
        currentSection = { labels: [], items: [] };
        sections.push(currentSection);
      }
      currentSection.items.push({ kind: 'declaration', node: declaration });
      continue;
    }

    let statement = firstNonterminal(blockItem, 'statement');
    if (!statement) {
      continue;
    }

    const labels = [];
    let currentNode = unwrapStatementNode(statement);

    while (isNonterminal(currentNode, 'labeledStatement')) {
      if (firstTerminal(currentNode, 'TOKEN_case')) {
        const constantExpression = firstNonterminal(currentNode, 'constantExpression');
        const explicitInteger = constantExpression ? findFirstTerminal(constantExpression, 'IntegerConstant') : null;
        const explicitCharacter = constantExpression ? findFirstTerminal(constantExpression, 'CharacterConstant') : null;

        labels.push({
          kind: 'case',
          value: explicitInteger
            ? parseCIntegerLiteral(explicitInteger.value)
            : (explicitCharacter
              ? parseCCharacterLiteral(explicitCharacter.value)
              : evaluateConstantExpression(
                constantExpression,
                (context.module && context.module.enumValues) || new Map()
              ))
        });
        currentNode = unwrapStatementNode(firstNonterminal(currentNode, 'statement'));
        continue;
      }

      if (firstTerminal(currentNode, 'TOKEN_default')) {
        labels.push({ kind: 'default' });
        currentNode = unwrapStatementNode(firstNonterminal(currentNode, 'statement'));
        continue;
      }

      break;
    }

    if (labels.length > 0) {
      currentSection = { labels, items: [] };
      sections.push(currentSection);
    }

    const targetStatement = unwrapStatementNode(currentNode);
    if (targetStatement) {
      if (!currentSection) {
        currentSection = { labels: [], items: [] };
        sections.push(currentSection);
      }
      currentSection.items.push({ kind: 'statement', node: targetStatement });
    }
  }

  return sections;
}

function buildSwitchMatchInstructions(section, switchValueLocal) {
  const caseLabels = (section.labels || []).filter((label) => label.kind === 'case');
  const hasDefault = (section.labels || []).some((label) => label.kind === 'default');

  if (hasDefault) {
    return ['i32.const 1'];
  }

  if (caseLabels.length === 0) {
    return ['i32.const 1'];
  }

  const instructions = [];
  caseLabels.forEach((label, index) => {
    instructions.push(
      `local.get ${"$"}${switchValueLocal.name}`,
      `i32.const ${Number(label.value) || 0}`,
      'i32.eq'
    );
    if (index > 0) {
      instructions.push('i32.or');
    }
  });

  return instructions;
}

function compileSwitchSection(section, context) {
  const instructions = [];

  for (const item of section.items || []) {
    if (item.kind === 'declaration') {
      instructions.push(...compileLocalDeclaration(item.node, context));
    } else if (item.kind === 'statement') {
      instructions.push(...compileStatement(item.node, context));
    }
  }

  return instructions;
}

function compileSwitchStatement(selectionNode, context) {
  const conditionNode = firstNonterminal(selectionNode, 'expression');
  const statementNode = nonterminalChildren(selectionNode, 'statement')[0];

  if (!conditionNode || !statementNode) {
    throw CompilationError('Malformed switch statement', getNodeName(selectionNode));
  }

  const breakLabel = createLabel(context, 'switch_exit');
  const switchValueLocal = ensureInternalLocal(context, createLabel(context, '__switch_value'), 'i32');
  const switchMatchedLocal = ensureInternalLocal(context, createLabel(context, '__switch_matched'), 'i32');
  const sections = collectSwitchSections(statementNode, context);

  const instructions = [
    ...compileExpression(conditionNode, context, { keepValue: true }),
    `local.set ${"$"}${switchValueLocal.name}`,
    'i32.const 0',
    `local.set ${"$"}${switchMatchedLocal.name}`,
    `block ${"$"}${breakLabel}`
  ];

  context.breakStack.push({ breakLabel, kind: 'switch' });
  try {
    for (const section of sections) {
      const sectionInstructions = compileSwitchSection(section, context);

      if (!section.labels || section.labels.length === 0) {
        instructions.push(...sectionInstructions);
        continue;
      }

      instructions.push(
        `local.get ${"$"}${switchMatchedLocal.name}`,
        'if',
        ...sectionInstructions,
        'else',
        ...buildSwitchMatchInstructions(section, switchValueLocal),
        'if',
        'i32.const 1',
        `local.set ${"$"}${switchMatchedLocal.name}`,
        ...sectionInstructions,
        'end',
        'end'
      );
    }
  } finally {
    context.breakStack.pop();
  }

  instructions.push('end');
  return instructions;
}

function compileLabeledStatement(labeledNode, context) {
  const innerStatement = firstNonterminal(labeledNode, 'statement');
  if (!innerStatement) {
    return [];
  }
  return compileStatement(innerStatement, context);
}

function compileSelectionStatement(selectionNode, context) {
  if (firstTerminal(selectionNode, 'TOKEN_switch')) {
    return compileSwitchStatement(selectionNode, context);
  }

  const conditionNode = firstNonterminal(selectionNode, 'expression');
  const statementNodes = nonterminalChildren(selectionNode, 'statement');
  const hasElseBranch = !!firstTerminal(selectionNode, 'TOKEN_else');

  if (!conditionNode || statementNodes.length === 0) {
    throw CompilationError('Malformed if statement', getNodeName(selectionNode));
  }

  const instructions = [
    ...compileBooleanValue(conditionNode, context),
    'if'
  ];

  instructions.push(...compileStatement(statementNodes[0], context));

  if (hasElseBranch) {
    instructions.push('else');
    if (statementNodes[1]) {
      instructions.push(...compileStatement(statementNodes[1], context));
    }
  }

  instructions.push('end');
  return instructions;
}

function compileSideEffectExpression(expressionNode, context) {
  if (!expressionNode) return [];

  const instructions = compileExpression(expressionNode, context, { keepValue: true });
  if (expressionProducesValue(expressionNode, context)) {
    instructions.push('drop');
  }
  return instructions;
}

function extractForLoopParts(iterationNode) {
  const parts = {
    init: null,
    initDeclaration: null,
    condition: null,
    update: null,
    body: null
  };

  let semicolonCount = 0;
  for (const child of childNodes(iterationNode)) {
    if (isTerminal(child, 'TOKEN__3B_')) {
      semicolonCount += 1;
      continue;
    }

    if (isNonterminal(child, 'statement')) {
      parts.body = child;
      continue;
    }

    if (semicolonCount === 0) {
      if (isNonterminal(child, 'expression') && !parts.init) {
        parts.init = child;
      } else if (isNonterminal(child, 'declaration') && !parts.initDeclaration) {
        parts.initDeclaration = child;
        // A declaration already includes its semicolon as a child node, so
        // the next expression encountered is the condition (not the update).
        semicolonCount = 1;
      }
      continue;
    }

    if (semicolonCount === 1 && isNonterminal(child, 'expression') && !parts.condition) {
      parts.condition = child;
      continue;
    }

    if (semicolonCount >= 2 && isNonterminal(child, 'expression')) {
      parts.update = child;
    }
  }

  return parts;
}

function compileIterationStatement(iterationNode, context) {
  if (firstTerminal(iterationNode, 'TOKEN_for')) {
    const parts = extractForLoopParts(iterationNode);
    if (!parts.body) {
      throw CompilationError('Malformed for loop', getNodeName(iterationNode));
    }

    const breakLabel = createLabel(context, 'for_exit');
    const continueLabel = createLabel(context, 'for_continue');
    const loopLabel = createLabel(context, 'for_loop');
    const instructions = [];

    pushScope(context);
    try {
      if (parts.initDeclaration) {
        instructions.push(...compileLocalDeclaration(parts.initDeclaration, context));
      } else {
        instructions.push(...compileSideEffectExpression(parts.init, context));
      }

      instructions.push(
        `block ${"$"}${breakLabel}`,
        `loop ${"$"}${loopLabel}`
      );

      if (parts.condition) {
        instructions.push(
          ...compileBooleanValue(parts.condition, context),
          'i32.eqz',
          `br_if ${"$"}${breakLabel}`
        );
      }

      instructions.push(`block ${"$"}${continueLabel}`);

      const loopState = { breakLabel, continueLabel };
      context.loopStack.push(loopState);
      context.breakStack.push({ breakLabel, kind: 'loop' });
      try {
        instructions.push(...compileStatement(parts.body, context));
      } finally {
        context.breakStack.pop();
        context.loopStack.pop();
      }

      instructions.push(
        'end',
        ...compileSideEffectExpression(parts.update, context),
        `br ${"$"}${loopLabel}`,
        'end',
        'end'
      );
    } finally {
      popScope(context);
    }

    return instructions;
  }

  if (firstTerminal(iterationNode, 'TOKEN_do')) {
    const bodyStatement = nonterminalChildren(iterationNode, 'statement')[0];
    const conditionNode = firstNonterminal(iterationNode, 'expression');

    if (!bodyStatement || !conditionNode) {
      throw CompilationError('Malformed do-while loop', getNodeName(iterationNode));
    }

    const breakLabel = createLabel(context, 'do_exit');
    const continueLabel = createLabel(context, 'do_continue');
    const loopLabel = createLabel(context, 'do_loop');
    const instructions = [
      `block ${"$"}${breakLabel}`,
      `loop ${"$"}${loopLabel}`,
      `block ${"$"}${continueLabel}`
    ];

    const loopState = { breakLabel, continueLabel };
    context.loopStack.push(loopState);
    context.breakStack.push({ breakLabel, kind: 'loop' });
    try {
      instructions.push(...compileStatement(bodyStatement, context));
    } finally {
      context.breakStack.pop();
      context.loopStack.pop();
    }

    instructions.push(
      'end',
      ...compileBooleanValue(conditionNode, context),
      `br_if ${"$"}${loopLabel}`,
      'end',
      'end'
    );

    return instructions;
  }

  if (firstTerminal(iterationNode, 'TOKEN_while')) {
    const conditionNode = firstNonterminal(iterationNode, 'expression');
    const bodyStatement = nonterminalChildren(iterationNode, 'statement')[0];

    if (!conditionNode || !bodyStatement) {
      throw CompilationError('Malformed while loop', getNodeName(iterationNode));
    }

    const breakLabel = createLabel(context, 'while_exit');
    const continueLabel = createLabel(context, 'while_loop');
    const instructions = [
      `block ${"$"}${breakLabel}`,
      `loop ${"$"}${continueLabel}`,
      ...compileBooleanValue(conditionNode, context),
      'i32.eqz',
      `br_if ${"$"}${breakLabel}`
    ];

    const loopState = { breakLabel, continueLabel };
    context.loopStack.push(loopState);
    context.breakStack.push({ breakLabel, kind: 'loop' });
    try {
      instructions.push(...compileStatement(bodyStatement, context));
    } finally {
      context.breakStack.pop();
      context.loopStack.pop();
    }

    instructions.push(
      `br ${"$"}${continueLabel}`,
      'end',
      'end'
    );

    return instructions;
  }

  throw CompilationError('Unsupported iteration statement', getNodeName(iterationNode));
}

function expressionProducesValue(node, context) {
  if (!node) return false;

  const inferredType = inferExpressionType(node, context);
  if (inferredType !== null) {
    return true;
  }

  if (node.kind === 'terminal') {
    return ['IntegerConstant', 'CharacterConstant', 'FloatingConstant', 'Identifier'].includes(node.token);
  }

  const nodeName = getNodeName(node);
  if (nodeName === 'castExpression') {
    const typeNameNode = firstNonterminal(node, 'typeName');
    if (typeNameNode) {
      const castType = extractTypeInfoFromTypeName(typeNameNode);
      if (castType && castType.watType === null) {
        return false;
      }
    }
  }

  if (nodeName && /expression$/i.test(nodeName)) {
    const postfixExpression = findFirstNonterminal(node, 'postfixExpression');
    const postfixSuffix = postfixExpression ? firstNonterminal(postfixExpression, 'postfixSuffix') : null;

    if (postfixSuffix) {
      return inferExpressionType(postfixExpression, context) !== null;
    }

    return true;
  }

  return false;
}

function inferExpressionType(node, context) {
  if (!node) return null;

  if (node.kind === 'terminal') {
    if (node.token === 'IntegerConstant' || node.token === 'CharacterConstant') return 'i32';
    if (node.token === 'FloatingConstant') {
      const raw = String(node.value || '').trim();
      return /[fF]$/.test(raw) ? 'f32' : 'f64';
    }
    if (node.token === 'Identifier') {
      const memberAccess = String(node.value || '').includes('.') ? resolveMemberAccess(node.value, context) : null;
      if (memberAccess) {
        return memberAccess.isStruct ? 'i32' : toWatType(memberAccess.watType);
      }

      const symbol = context.locals.get(node.value)
        || context.params.get(node.value)
        || context.module.globalsByName.get(node.value)
        || context.module.functionsByName.get(node.value);
      if (!symbol) return 'i32';
      // For function stubs the return type is authoritative – do NOT fall back
      // to 'i32' when resultType is null (void functions produce no value).
      if (Object.prototype.hasOwnProperty.call(symbol, 'resultType') && symbol.resultType === null
          && !Object.prototype.hasOwnProperty.call(symbol, 'watType')) {
        return null;
      }
      return symbol ? toWatType(symbol.watType || symbol.resultType || 'i32') : 'i32';
    }
    return null;
  }

  const nodeName = getNodeName(node);

  if (nodeName === 'primaryExpression') {
    const directTerminal = firstTerminal(node);
    if (directTerminal) {
      return inferExpressionType(directTerminal, context);
    }

    const nestedPrimaryChildren = nonterminalChildren(node);
    return nestedPrimaryChildren.length > 0
      ? inferExpressionType(nestedPrimaryChildren[0], context)
      : null;
  }

  if (nodeName === 'constant') {
    const directTerminal = firstTerminal(node);
    return directTerminal ? inferExpressionType(directTerminal, context) : null;
  }

  if (nodeName === 'postfixExpression') {
    const accessInfo = getIndexedAccessInfoFromPostfix(node, context);
    if (accessInfo) {
      if (nonterminalChildren(node, 'postfixSuffix').some((suffix) => !!firstTerminal(suffix, 'TOKEN__28_'))) {
        const callable = buildIndirectCallableMetadata(accessInfo.symbol, context);
        if (callable) return callable.returnsStructByValue ? 'i32' : callable.resultType;
      }
      return accessInfo.resultIsAddress ? 'i32' : accessInfo.watType;
    }

    const primaryExpression = firstNonterminal(node, 'primaryExpression');
    const memberAccessPath = getMemberAccessPathFromPostfix(node);
    const postfixSuffixes = nonterminalChildren(node, 'postfixSuffix');
    const firstCallSuffixIndex = postfixSuffixes.findIndex((suffix) => !!firstTerminal(suffix, 'TOKEN__28_'));
    const firstMemberSuffixIndex = postfixSuffixes.findIndex((suffix) => !!firstTerminal(suffix, 'TOKEN__2E_') || !!firstTerminal(suffix, 'TOKEN__2D__3E_'));
    const memberAccessAfterCall = firstCallSuffixIndex >= 0
      && firstMemberSuffixIndex >= 0
      && firstCallSuffixIndex < firstMemberSuffixIndex;
    const hasCallSuffix = firstCallSuffixIndex >= 0;
    const baseName = getSimpleIdentifierName(primaryExpression);
    if (baseName && memberAccessAfterCall) {
      const fn = context.module.functionsByName.get(baseName);
      if (fn && fn.returnPointerDepth === 1) {
        const access = resolveMemberAccessFromAddress(getMemberAccessPathAfterFirstCall(node), {
          symbol: { structLayout: fn.structReturnLayout }, baseIsPointerValue: true
        }, context);
        return access.isStruct || access.isArray ? 'i32' : toWatType(access.watType);
      }
    }
    if (baseName && hasCallSuffix && !memberAccessAfterCall) {
      const calleePath = getMemberAccessPathBeforeFirstCall(node);
      if (calleePath.length > 0) {
        const access = resolvePostfixMemberAccess(baseName, calleePath, context);
        const callable = access && buildIndirectCallableMetadata(access.field, context);
        if (callable) return callable.returnsStructByValue ? 'i32' : callable.resultType;
      } else {
        const symbol = resolveSymbol(baseName, context);
        if (symbol && (symbol.pointerDepth || 0) > 0) {
          const callable = buildIndirectCallableMetadata(symbol, context);
          return callable.returnsStructByValue ? 'i32' : callable.resultType;
        }
      }
    }
    if (baseName && memberAccessPath.length > 0 && !memberAccessAfterCall && !hasCallSuffix) {
      const memberAccess = resolvePostfixMemberAccess(baseName, memberAccessPath, context);
      if (memberAccess) {
        if (memberAccess.isStruct || memberAccess.isArray || memberAccess.pointerDepth > 0) {
          return 'i32';
        }
        return toWatType(memberAccess.watType || 'i32');
      }
    }

    const indexExpressions = getIndexExpressionsFromPostfix(node);
    if (indexExpressions.length > 0) {
      return 'i32';
    }

    const postfixSuffix = firstNonterminal(node, 'postfixSuffix');
    if (postfixSuffix) {
      const calleeName = extractIdentifierFromNode(primaryExpression);
      const fn = context.module.functionsByName.get(calleeName);
      if (fn) {
        if (fn.returnsStructByValue) {
          return 'i32';
        }
        return fn.resultType;
      }

      const imported = (context.module.imports || []).find(
        (importDef) => importDef && (importDef.sourceName === calleeName || importDef.field === calleeName)
      );
      if (imported) {
        return imported.resultType;
      }

      if (calleeName === 'longjmp' || calleeName === 'rewind' || calleeName === 'clearerr') {
        return null;
      }

      return 'i32';
    }
  }

  if (nodeName === 'unaryExpression') {
    if (firstTerminal(node, 'TOKEN_sizeof')) {
      return 'i32';
    }

    const directOperator = childNodes(node).find(
      (child) => child.kind === 'terminal' && ['TOKEN__2B__2B_', 'TOKEN__2D__2D_'].includes(child.token)
    );
    if (directOperator) {
      const operandNode = nonterminalChildren(node)[0];
      return inferExpressionType(operandNode, context) || 'i32';
    }

    const unaryOperatorNode = firstNonterminal(node, 'unaryOperator');
    if (unaryOperatorNode) {
      const operatorTerminal = firstTerminal(unaryOperatorNode);
      const operandNode = nonterminalChildren(node).find((child) => child !== unaryOperatorNode);

      if (operatorTerminal) {
        const __sw_4378 = operatorTerminal.token;
        if (__sw_4378 === 'TOKEN__26_') {
            return 'i32';
        }
        else if (__sw_4378 === 'TOKEN__2A_') {
            return inferPointerPointeeType(operandNode, context);
        }
        else if (__sw_4378 === 'TOKEN__21_') {
            return 'i32';
        }
        else {
            return inferExpressionType(operandNode, context) || 'i32';
        }
      }
    }
  }

  if (nodeName === 'postfixExpression') {
    const accessInfo = getIndexedAccessInfoFromPostfix(node, context);
    if (accessInfo) {
      return accessInfo.resultIsAddress ? 'i32' : accessInfo.watType;
    }

    const indexExpressions = getIndexExpressionsFromPostfix(node);
    if (indexExpressions.length > 0) {
      return 'i32';
    }
  }

  if (['equalityExpression', 'relationalExpression', 'logicalOrExpression', 'logicalAndExpression'].includes(nodeName)) {
    const terminals = terminalChildren(node);
    if (terminals.length > 0) return 'i32';
  }

  if (nodeName === 'conditionalExpression' && firstTerminal(node, 'TOKEN__3F_')) {
    const trueNode = firstNonterminal(node, 'expression');
    const conditionalChildren = nonterminalChildren(node, 'conditionalExpression');
    const falseNode = conditionalChildren[conditionalChildren.length - 1] || null;
    return selectCommonWatType(
      inferExpressionType(trueNode, context) || 'i32',
      inferExpressionType(falseNode, context) || 'i32'
    );
  }

  if (nodeName === 'castExpression') {
    const typeNameNode = firstNonterminal(node, 'typeName');
    if (typeNameNode) {
      return extractTypeInfoFromTypeName(typeNameNode).watType;
    }
  }

  if (nodeName === 'assignmentExpression') {
    const nestedChildren = nonterminalChildren(node);
    if (nestedChildren.length >= 3 && firstNonterminal(node, 'assignmentOperator')) {
      return inferExpressionType(nestedChildren[nestedChildren.length - 1], context);
    }
  }

  if (nodeName === 'expression') {
    const assignmentExpressions = nonterminalChildren(node, 'assignmentExpression');
    if (assignmentExpressions.length > 0) {
      return inferExpressionType(assignmentExpressions[assignmentExpressions.length - 1], context);
    }
  }

  if (['additiveExpression', 'multiplicativeExpression'].includes(nodeName)) {
    const operands = childNodes(node).filter((child) => child.kind === 'nonterminal');
    if (operands.length > 0) {
      // Single operand = pass-through: preserve null (void) result type.
      if (operands.length === 1) {
        return inferExpressionType(operands[0], context);
      }
      let combinedType = inferExpressionType(operands[0], context) || 'i32';
      for (let index = 1; index < operands.length; index += 1) {
        combinedType = selectCommonWatType(combinedType, inferExpressionType(operands[index], context) || combinedType);
      }
      return combinedType;
    }
  }

  if (['shiftExpression', 'andExpression', 'exclusiveOrExpression', 'inclusiveOrExpression'].includes(nodeName)) {
    const operands = childNodes(node).filter((child) => child.kind === 'nonterminal');
    if (operands.length > 0) {
      // Single operand = pass-through: preserve null (void) result type.
      if (operands.length === 1) {
        return inferExpressionType(operands[0], context);
      }
      return operands.some((operand) => inferExpressionType(operand, context) === 'i64') ? 'i64' : 'i32';
    }
  }

  if (['relationalExpression', 'equalityExpression', 'logicalAndExpression', 'logicalOrExpression'].includes(nodeName)) {
    const terminals = terminalChildren(node);
    if (terminals.length > 0) {
      return 'i32';
    }
  }

  const nestedChildren = nonterminalChildren(node);
  if (nestedChildren.length > 0) {
    return inferExpressionType(nestedChildren[0], context);
  }

  return null;
}

function inferExpressionUnsignedness(node, context) {
  if (!node) return false;

  if (node.kind === 'terminal') {
    if (node.token === 'IntegerConstant') {
      return /[uU]/.test(String(node.value || '')) || parseCIntegerLiteral(node.value) > 2147483647;
    }
    if (node.token === 'Identifier') {
      const symbol = resolveSymbol(node.value, context);
      return !!(symbol && symbol.isUnsigned);
    }
    return false;
  }

  const nodeName = getNodeName(node);

  if (nodeName === 'unaryExpression' && firstTerminal(node, 'TOKEN_sizeof')) return true;

  if (nodeName === 'postfixExpression') {
    const primary = firstNonterminal(node, 'primaryExpression');
    const path = getMemberAccessPathFromPostfix(node);
    const name = getSimpleIdentifierName(primary);
    const calls = nonterminalChildren(node, 'postfixSuffix').some((suffix) => firstTerminal(suffix, 'TOKEN__28_'));
    if (calls) {
      const fn = name && context.module.functionsByName.get(name);
      const members = getMemberAccessPathAfterFirstCall(node);
      if (fn && fn.structReturnLayout && members.length) {
        const member = resolveMemberAccessFromAddress(members, {
          symbol: { structLayout: fn.structReturnLayout }, baseIsPointerValue: true,
        }, context);
        return !!(member && member.field && member.field.isUnsigned && !(member.field.pointerDepth || 0));
      }
      return false;
    }
    const indexed = getIndexedAccessInfoFromPostfix(node, context);
    if (indexed) {
      const member = path.length ? resolveMemberAccessFromAddress(path, indexed, context) : null;
      const symbol = member ? member.field : indexed.symbol;
      return !!(symbol && ((symbol.pointerDepth || 0) > 0 ? symbol.pointeeIsUnsigned : symbol.isUnsigned));
    }
    if (name && path.length) {
      const member = resolvePostfixMemberAccess(name, path, context);
      return !!(member && member.field && member.field.isUnsigned && !(member.field.pointerDepth || 0));
    }
  }

  if (nodeName === 'primaryExpression') {
    const expression = firstNonterminal(node, 'expression');
    if (expression) return inferExpressionUnsignedness(expression, context);
  }

  if (['multiplicativeExpression', 'additiveExpression', 'andExpression', 'exclusiveOrExpression', 'inclusiveOrExpression'].includes(nodeName)) {
    return nonterminalChildren(node).some((child) => inferExpressionUnsignedness(child, context));
  }

  if (nodeName === 'castExpression') {
    const typeNameNode = firstNonterminal(node, 'typeName');
    if (typeNameNode) {
      const castType = extractTypeInfoFromTypeName(typeNameNode);
      return !!castType.isUnsigned && (castType.pointerDepth || 0) === 0;
    }
  }

  if (nodeName === 'unaryExpression') {
    const unaryOperatorNode = firstNonterminal(node, 'unaryOperator');
    const operatorTerminal = unaryOperatorNode ? firstTerminal(unaryOperatorNode) : null;
    const operandNode = nonterminalChildren(node).find((child) => child !== unaryOperatorNode);

    if (operatorTerminal && operatorTerminal.token === 'TOKEN__2A_') {
      const identifierName = getSimpleIdentifierName(operandNode) || extractIdentifierFromNode(operandNode);
      const symbol = identifierName ? resolveSymbol(identifierName, context) : null;
      return !!(symbol && symbol.pointeeIsUnsigned);
    }
  }

  const identifierName = getSimpleIdentifierName(node);
  if (identifierName) {
    const symbol = resolveSymbol(identifierName, context);
    return !!(symbol && symbol.isUnsigned);
  }

  const transparent = childNodes(node);
  if (transparent.length === 1) return inferExpressionUnsignedness(transparent[0], context);

  return false;
}

function normalizeTruthiness(instructions, valueType) {
  if (!valueType) valueType = 'i32';
  const normalized = [...instructions];

  const __sw_4571 = valueType;
  if (__sw_4571 === 'i64') {
      normalized.push('i64.eqz', 'i32.eqz');
  }
  else if (__sw_4571 === 'f32') {
      normalized.push('f32.const 0', 'f32.ne');
  }
  else if (__sw_4571 === 'f64') {
      normalized.push('f64.const 0', 'f64.ne');
  }
  else {
      normalized.push('i32.eqz', 'i32.eqz');
  }

  return normalized;
}

function compileBooleanValue(node, context) {
  const nodeName = getNodeName(node);
  const directTokens = terminalChildren(node);

  if (nodeName === 'logicalOrExpression' && directTokens.some((token) => token.token === 'TOKEN__7C__7C_')) {
    return compileLogicalExpression(node, context, '||');
  }
  if (nodeName === 'logicalAndExpression' && directTokens.some((token) => token.token === 'TOKEN__26__26_')) {
    return compileLogicalExpression(node, context, '&&');
  }

  const instructions = compileExpression(node, context, { keepValue: true });
  const valueType = inferResultTypeFromInstructions(instructions, context)
    || inferExpressionType(node, context)
    || 'i32';
  return normalizeTruthiness(instructions, valueType);
}

function compileLogicalExpression(node, context, operatorKind) {
  const pieces = childNodes(node).filter((child) => child.kind === 'nonterminal' || child.kind === 'terminal');
  const nestedChildren = nonterminalChildren(node);

  if (pieces.length === 0) {
    return [];
  }

  const logicalTerminals = pieces.filter((piece) => piece.kind === 'terminal');
  if (logicalTerminals.length === 0 && nestedChildren.length > 0) {
    return compileExpression(nestedChildren[0], context, { keepValue: true });
  }

  let instructions = compileBooleanValue(pieces[0], context);

  for (let index = 1; index < pieces.length; index += 2) {
    const rightNode = pieces[index + 1];
    if (!rightNode) continue;

    if (operatorKind === '&&') {
      instructions = [
        ...instructions,
        'if (result i32)',
        ...compileBooleanValue(rightNode, context),
        'else',
        'i32.const 0',
        'end'
      ];
    } else {
      instructions = [
        ...instructions,
        'if (result i32)',
        'i32.const 1',
        'else',
        ...compileBooleanValue(rightNode, context),
        'end'
      ];
    }
  }

  return instructions;
}

function compileConditionalExpression(node, context, keepValue) {
  const questionMark = firstTerminal(node, 'TOKEN__3F_');
  if (!questionMark) {
    return compileFirstChild(node, context, keepValue);
  }

  const conditionNode = firstNonterminal(node, 'logicalOrExpression');
  const trueNode = firstNonterminal(node, 'expression');
  const conditionalChildren = nonterminalChildren(node, 'conditionalExpression');
  const falseNode = conditionalChildren[conditionalChildren.length - 1] || null;

  if (!conditionNode || !trueNode || !falseNode) {
    throw CompilationError('Malformed ternary expression', getNodeName(node));
  }

  const trueType = inferExpressionType(trueNode, context) || 'i32';
  const falseType = inferExpressionType(falseNode, context) || 'i32';
  const resultType = selectCommonWatType(trueType, falseType);

  return [
    ...compileBooleanValue(conditionNode, context),
    `if (result ${resultType})`,
    ...coerceInstructionsToType(compileExpression(trueNode, context, { keepValue: true }), trueType, resultType, context),
    'else',
    ...coerceInstructionsToType(compileExpression(falseNode, context, { keepValue: true }), falseType, resultType, context),
    'end'
  ];
}

function compileExpression(node, context, options = {}) {
  const keepValue = options.keepValue !== false;

  if (!node) return [];

  if (node.kind === 'terminal') {
    return compileTerminalExpression(node, context, { keepValue });
  }

  const nodeName = getNodeName(node);

  const __sw_4687 = nodeName;
  if (__sw_4687 === 'initializer' || __sw_4687 === 'expression') {
       {
      const expressions = nonterminalChildren(node);
      if (expressions.length === 0) return [];
      if (expressions.length === 1) {
        return compileExpression(expressions[0], context, { keepValue });
      }
      // Comma expression: evaluate each sub-expression for side effects,
      // discarding intermediate values; only keep the last.
      const instructions = [];
      for (let commaIdx = 0; commaIdx < expressions.length - 1; commaIdx++) {
        const sub = expressions[commaIdx];
        instructions.push(...compileExpression(sub, context, { keepValue: true }));
        if (expressionProducesValue(sub, context)) {
          instructions.push('drop');
        }
      }
      instructions.push(...compileExpression(expressions[expressions.length - 1], context, { keepValue }));
      return instructions;
    }

  }
  else if (__sw_4687 === 'assignmentExpression') {
      return compileAssignmentExpression(node, context, { keepValue });

  }
  else if (__sw_4687 === 'conditionalExpression') {
      return compileConditionalExpression(node, context, keepValue);

  }
  else if (__sw_4687 === 'logicalOrExpression') {
      return compileLogicalExpression(node, context, '||');

  }
  else if (__sw_4687 === 'logicalAndExpression') {
      return compileLogicalExpression(node, context, '&&');

  }
  else if (__sw_4687 === 'inclusiveOrExpression') {
      return compileBinaryExpression(node, context, {
        '|': 'i32.or'
      });

  }
  else if (__sw_4687 === 'exclusiveOrExpression') {
      return compileBinaryExpression(node, context, {
        '^': 'i32.xor'
      });

  }
  else if (__sw_4687 === 'andExpression') {
      return compileBinaryExpression(node, context, {
        '&': 'i32.and'
      });

  }
  else if (__sw_4687 === 'equalityExpression') {
      return compileTypedComparisonExpression(node, context, {
        '==': 'eq',
        '!=': 'ne'
      });

  }
  else if (__sw_4687 === 'relationalExpression') {
      return compileTypedComparisonExpression(node, context, {
        '<': 'lt',
        '<=': 'le',
        '>': 'gt',
        '>=': 'ge'
      });

  }
  else if (__sw_4687 === 'shiftExpression') {
      return compileBinaryExpression(node, context, {
        '<<': 'i32.shl',
        '>>': 'i32.shr_s'
      });

  }
  else if (__sw_4687 === 'additiveExpression') {
      return compileAdditiveExpression(node, context);

  }
  else if (__sw_4687 === 'multiplicativeExpression') {
      return compileTypedArithmeticExpression(node, context, {
        '*': 'mul',
        '/': 'div',
        '%': 'rem'
      });

  }
  else if (__sw_4687 === 'castExpression') {
      return compileCastExpression(node, context, keepValue);

  }
  else if (__sw_4687 === 'constant' || __sw_4687 === 'primaryExpression') {
      return compileFirstChild(node, context, keepValue);

  }
  else if (__sw_4687 === 'unaryExpression') {
      return compileUnaryExpression(node, context, keepValue);

  }
  else if (__sw_4687 === 'postfixExpression') {
      return compilePostfixExpression(node, context, keepValue);

  }
  else {
       {
      const nestedChildren = nonterminalChildren(node);
      if (nestedChildren.length === 1 && terminalChildren(node).length === 0) {
        return compileExpression(nestedChildren[0], context, { keepValue });
      }
      throw CompilationError(`Unsupported expression node: ${nodeName}`, nodeName);
    }
  }
}

function compileFirstChild(node, context, keepValue) {
  const nestedChildren = nonterminalChildren(node);
  if (nestedChildren.length === 0) {
    const terminal = firstTerminal(node);
    return terminal ? compileTerminalExpression(terminal, context, { keepValue }) : [];
  }
  return compileExpression(nestedChildren[0], context, { keepValue });
}

function compileCastExpression(node, context, keepValue) {
  const typeNameNode = firstNonterminal(node, 'typeName');
  if (!typeNameNode) {
    return compileFirstChild(node, context, keepValue);
  }

  const operandCandidates = nonterminalChildren(node).filter((child) => child !== typeNameNode);
  const operandNode = operandCandidates.length > 0 ? operandCandidates[operandCandidates.length - 1] : null;
  const targetTypeInfo = extractTypeInfoFromTypeNameWithContext(typeNameNode, context);
  const operandInstructions = operandNode
    ? compileExpression(operandNode, context, { keepValue: true })
    : ['i32.const 0'];
  const inferredOperandType = inferExpressionType(operandNode, context);
  const lastInstruction = operandInstructions.length > 0 ? String(operandInstructions[operandInstructions.length - 1] || '') : '';
  const operandType = inferredOperandType
    || (/^f32\./.test(lastInstruction) ? 'f32' : null)
    || (/^f64\./.test(lastInstruction) ? 'f64' : null)
    || (/^i64\./.test(lastInstruction) ? 'i64' : null)
    || (/^i32\./.test(lastInstruction) ? 'i32' : null)
    || targetTypeInfo.watType
    || 'i32';

  if (targetTypeInfo.watType === null) {
    // True void cast semantics: (void)expr must not leave a value on the stack.
    const out = [...operandInstructions];
    if (inferredOperandType !== null || expressionProducesValue(operandNode, context)) {
      out.push('drop');
    }
    return out;
  }

  // Preserve true void-cast semantics: (void)expr should not force an i32 value.
  const converted = coerceInstructionsToType(operandInstructions, operandType, targetTypeInfo.watType, context);
  const cType = String(targetTypeInfo.cType || '').trim();
  const narrowBytes = getCTypeSizeForSizeof(cType);
  if (!(targetTypeInfo.pointerDepth > 0) && narrowBytes < 4) {
    const bits = narrowBytes * 8;
    if (targetTypeInfo.isUnsigned) {
      return [...converted, `i32.const ${(1 << bits) - 1}`, 'i32.and'];
    }
    return [...converted, `i32.const ${32 - bits}`, 'i32.shl', `i32.const ${32 - bits}`, 'i32.shr_s'];
  }
  return converted;
}

function compileUnaryExpression(node, context, keepValue) {
  const sizeofToken = firstTerminal(node, 'TOKEN_sizeof');
  if (sizeofToken) {
    const typeNameNode = firstNonterminal(node, 'typeName');
    if (typeNameNode) {
      return [`i32.const ${getSizeOfTypeNameNode(typeNameNode, context)}`];
    }

    const operandNode = nonterminalChildren(node).find((child) => !isNonterminal(child, 'unaryOperator'));
    return [`i32.const ${getSizeOfExpressionNode(operandNode, context)}`];
  }

  const directOperator = childNodes(node).find(
    (child) => child.kind === 'terminal' && ['TOKEN__2B__2B_', 'TOKEN__2D__2D_'].includes(child.token)
  );

  if (directOperator) {
    const operandNode = nonterminalChildren(node)[0];
    const delta = directOperator.token === 'TOKEN__2B__2B_' ? 1 : -1;
    const postfix = isNonterminal(operandNode, 'postfixExpression')
      ? operandNode
      : firstNonterminal(operandNode, 'postfixExpression');
    const hasPostfixSuffix = nonterminalChildren(postfix, 'postfixSuffix').length > 0;
    const targetName = hasPostfixSuffix ? null : getSimpleIdentifierName(operandNode);
    if (targetName) {
      return emitUpdateInstructions(targetName, delta, context, { prefix: true, keepValue });
    }
    const lvalue = resolveLValue(operandNode, context);
    return emitUpdateLValueInstructions(lvalue, delta, context, { prefix: true, keepValue });
  }

  const unaryOperatorNode = firstNonterminal(node, 'unaryOperator');
  if (unaryOperatorNode) {
    const operatorTerminal = firstTerminal(unaryOperatorNode);
    const operandNode = nonterminalChildren(node).find((child) => child !== unaryOperatorNode);
    const operandType = inferExpressionType(operandNode, context) || 'i32';

    if (!operatorTerminal) {
      throw CompilationError('Malformed unary operator', getNodeName(node));
    }

    const __sw_4884 = operatorTerminal.token;
    if (__sw_4884 === 'TOKEN__2B_') {
        return operandNode ? compileExpression(operandNode, context, { keepValue }) : [];
    }
    else if (__sw_4884 === 'TOKEN__2D_') {
        if (operandType === 'f64') {
          return [...compileExpression(operandNode, context, { keepValue: true }), 'f64.neg'];
        }
        if (operandType === 'f32') {
          return [...compileExpression(operandNode, context, { keepValue: true }), 'f32.neg'];
        }
        if (operandType === 'i64') {
          return ['i64.const 0', ...compileExpression(operandNode, context, { keepValue: true }), 'i64.sub'];
        }
        return ['i32.const 0', ...compileExpression(operandNode, context, { keepValue: true }), 'i32.sub'];
    }
    else if (__sw_4884 === 'TOKEN__21_') {
        return operandNode ? [...compileBooleanValue(operandNode, context), 'i32.eqz'] : ['i32.const 1'];
    }
    else if (__sw_4884 === 'TOKEN__7E_') {
        return operandNode
          ? [...compileExpression(operandNode, context, { keepValue: true }), 'i32.const -1', 'i32.xor']
          : [];
    }
    else if (__sw_4884 === 'TOKEN__26_') {
         {
        const lvalue = resolveLValue(operandNode, context, { allowAggregate: true });
        return lvalue.kind === 'symbol'
          ? emitAddressOfSymbol(lvalue.name, context)
          : lvalue.addressInstructions;
      }
    }
    else if (__sw_4884 === 'TOKEN__2A_') {
        return operandNode
          ? [
              ...compileExpression(operandNode, context, { keepValue: true }),
              getLoadOpcodeForType(inferPointerPointeeType(operandNode, context))
            ]
          : [];
    }
    else {
        throw CompilationError(`Unsupported unary operator '${operatorTerminal.value}'`, getNodeName(node));
    }
  }

  return compileFirstChild(node, context, keepValue);
}

function getSimpleIdentifierName(node) {
  if (!node) return null;

  if (node.kind === 'terminal') {
    if (node.token === 'Identifier' && !String(node.value).endsWith('++') && !String(node.value).endsWith('--')) {
      return node.value;
    }
    return null;
  }

  const nodeName = getNodeName(node);
  if (nodeName === 'primaryExpression') {
    const identifier = firstTerminal(node, 'Identifier');
    return identifier ? identifier.value : null;
  }

  if (nodeName === 'postfixExpression') {
    if (firstNonterminal(node, 'postfixSuffix')) {
      return null;
    }
    return getSimpleIdentifierName(firstNonterminal(node, 'primaryExpression'));
  }

  if (nodeName === 'unaryExpression') {
    const directOperator = childNodes(node).find(
      (child) => child.kind === 'terminal' && ['TOKEN__2B__2B_', 'TOKEN__2D__2D_'].includes(child.token)
    );
    if (directOperator || firstNonterminal(node, 'unaryOperator')) {
      return null;
    }
  }

  const nestedChildren = nonterminalChildren(node);
  if (nestedChildren.length === 1 && terminalChildren(node).length === 0) {
    return getSimpleIdentifierName(nestedChildren[0]);
  }

  return null;
}

function getIndexExpressionsFromPostfix(node) {
  if (!isNonterminal(node, 'postfixExpression')) {
    return [];
  }

  return nonterminalChildren(node, 'postfixSuffix')
    .filter((suffix) => !!firstTerminal(suffix, 'TOKEN__5B_'))
    .map((suffix) => firstNonterminal(suffix, 'expression'))
    .filter((x) => !!x);
}

function unwrapSingleNonterminalChain(node) {
  let current = node;
  while (current && current.kind === 'nonterminal') {
    const nested = nonterminalChildren(current);
    const terminals = terminalChildren(current);
    if (nested.length === 1 && terminals.length === 0) {
      current = nested[0];
      continue;
    }
    break;
  }
  return current;
}

function getDereferencedOperandFromPrimaryExpression(primaryExpression) {
  if (!isNonterminal(primaryExpression, 'primaryExpression')) {
    return null;
  }

  const parenthesizedExpr = firstNonterminal(primaryExpression, 'expression');
  if (!parenthesizedExpr) {
    return null;
  }

  const unwrapped = unwrapSingleNonterminalChain(parenthesizedExpr);
  if (!isNonterminal(unwrapped, 'unaryExpression')) {
    return null;
  }

  const unaryOperatorNode = firstNonterminal(unwrapped, 'unaryOperator');
  const operatorTerminal = unaryOperatorNode ? firstTerminal(unaryOperatorNode) : null;
  if (!operatorTerminal || operatorTerminal.token !== 'TOKEN__2A_') {
    return null;
  }

  return nonterminalChildren(unwrapped).find((child) => child !== unaryOperatorNode) || null;
}

function getPointerPointeeArrayDimensionsFromNode(pointerNode, context) {
  const identifierName = getSimpleIdentifierName(pointerNode);
  if (identifierName) {
    const symbol = resolveSymbol(identifierName, context);
    return symbol && Array.isArray(symbol.pointeeArrayDimensions)
      ? [...symbol.pointeeArrayDimensions]
      : [];
  }

  if (isNonterminal(pointerNode, 'postfixExpression')) {
    const primaryExpression = firstNonterminal(pointerNode, 'primaryExpression');
    const indexExpressions = getIndexExpressionsFromPostfix(pointerNode);
    const baseName = getSimpleIdentifierName(primaryExpression);

    if (baseName && indexExpressions.length > 0) {
      const symbol = resolveSymbol(baseName, context);
      return symbol && Array.isArray(symbol.pointeeArrayDimensions)
        ? [...symbol.pointeeArrayDimensions]
        : [];
    }
  }

  return [];
}

function getIndexedAccessInfoFromPointerValue(pointerNode, indexExpressions, context) {
  const indices = Array.isArray(indexExpressions) ? indexExpressions.filter((x) => !!x) : [indexExpressions].filter((x) => !!x);
  const watType = inferPointerPointeeType(pointerNode, context) || 'i32';
  let addressInstructions = compileExpression(pointerNode, context, { keepValue: true });
  let pointerPointeeDimensions = getPointerPointeeArrayDimensionsFromNode(pointerNode, context).slice(1);
  let resultObjectDimensions = [];

  for (const indexExpression of indices) {
    const stride = getStrideForAccess(watType, pointerPointeeDimensions);
    addressInstructions = [
      ...addressInstructions,
      ...compileExpression(indexExpression, context, { keepValue: true }),
      `i32.const ${stride | 0}`,
      'i32.mul',
      'i32.add'
    ];
    resultObjectDimensions = [...pointerPointeeDimensions];
    pointerPointeeDimensions = pointerPointeeDimensions.length > 0
      ? pointerPointeeDimensions.slice(1)
      : [];
  }

  return {
    symbol: null,
    watType,
    addressInstructions,
    resultObjectDimensions,
    resultIsAddress: resultObjectDimensions.length > 0
  };
}

function getIndexedAccessInfoFromPostfix(node, context) {
  if (!isNonterminal(node, 'postfixExpression')) {
    return null;
  }

  // Handle postfix expressions that have member-access suffixes (-> or .) followed by [index].
  // Example: a->color[i]  — suffixes are ["->color", "[i]"]
  // getMemberAccessPathFromPostfix skips suffixes BEFORE the last [, so we must handle
  // this case here: find the last [ suffix, check if any -> or . precedes it.
  const allSuffixes = nonterminalChildren(node, 'postfixSuffix');
  let lastBracketIdx = -1;
  for (let i = allSuffixes.length - 1; i >= 0; i--) {
    if (firstTerminal(allSuffixes[i], 'TOKEN__5B_')) { lastBracketIdx = i; break; }
  }
  if (lastBracketIdx > 0) {
    // Check if any suffix before lastBracketIdx is a member-access (-> or .)
    const hasMemberAccessBefore = allSuffixes.slice(0, lastBracketIdx).some(
      (s) => firstTerminal(s, 'TOKEN__2D__3E_') || firstTerminal(s, 'TOKEN__2E_')
    );
    if (hasMemberAccessBefore) {
      // Build the member access path from suffixes 0..lastBracketIdx-1
      const primaryExpression = firstNonterminal(node, 'primaryExpression');
      const baseName = getSimpleIdentifierName(primaryExpression);
      if (baseName) {
        const memberAccessPath = [];
        for (let i = 0; i < lastBracketIdx; i++) {
          const s = allSuffixes[i];
          const fieldId = firstTerminal(s, 'Identifier');
          if (firstTerminal(s, 'TOKEN__2D__3E_') && fieldId) {
            memberAccessPath.push({ isArrow: true, fieldName: fieldId.value });
          } else if (firstTerminal(s, 'TOKEN__2E_') && fieldId) {
            memberAccessPath.push({ isArrow: false, fieldName: fieldId.value });
          }
        }
        if (memberAccessPath.length > 0) {
          // Resolve the prefix in order. In table[i].text[j], i indexes the
          // struct table before .text selects the pointer indexed by j.
          const prefixSuffixes = allSuffixes.slice(0, lastBracketIdx);
          const prefixHasIndex = prefixSuffixes.some((suffix) => firstTerminal(suffix, 'TOKEN__5B_'));
          let memberAccess;
          if (prefixHasIndex) {
            const prefixNode = { kind: node.kind, name: node.name, children: [primaryExpression].concat(prefixSuffixes) };
            const indexedPrefix = getIndexedAccessInfoFromPostfix(prefixNode, context);
            const trailingMembers = getMemberAccessPathFromPostfix(prefixNode);
            const selected = indexedPrefix && resolveMemberAccessFromAddress(trailingMembers, indexedPrefix, context);
            if (selected) {
              selected.addressInstructions = indexedPrefix.addressInstructions.concat(selected.addressInstructions);
              memberAccess = selected;
            } else {
              memberAccess = null;
            }
          } else memberAccess = resolvePostfixMemberAccess(baseName, memberAccessPath, context);
          const field = memberAccess && memberAccess.field ? memberAccess.field : null;
          const fieldIsIndexablePointer = field && !memberAccess.isArray && (field.pointerDepth || 0) > 0;
          if (memberAccess && (memberAccess.isArray || fieldIsIndexablePointer)) {
            // The field is either an array object or a pointer-valued field.
            const field = memberAccess.field;
            const rawBaseType = field ? (field.baseWatType || field.watType || 'i32') : 'i32';
            const watType = (
              (field && field.isArray && (field.pointerDepth || 0) > 0) ||
              (field && field.declaredAsArray && (field.rawPointerDepth || 0) > 0) ||
              (field && (field.pointerDepth || 0) > 1)
            ) ? 'i32' : rawBaseType;
            // Collect index expressions starting at lastBracketIdx
            const indexSuffixes = allSuffixes.slice(lastBracketIdx).filter(
              (s) => firstTerminal(s, 'TOKEN__5B_')
            );
            const indexExpressions = indexSuffixes.map(
              (s) => firstNonterminal(s, 'expression')
            ).filter((x) => !!x);
            // field.arrayDimensions drives the decay dimensions
            let pointerPointeeDimensions = (field && Array.isArray(field.arrayDimensions))
              ? field.arrayDimensions.slice(1) : [];
            let addressInstructions = memberAccess.addressInstructions;
            if (fieldIsIndexablePointer) {
              addressInstructions = addressInstructions.concat('i32.load');
            }
            let resultObjectDimensions = [];
            for (const indexExpression of indexExpressions) {
              const stride = getIndexedStrideForAccess(field, watType, pointerPointeeDimensions, context);
              addressInstructions = [
                ...addressInstructions,
                ...compileExpression(indexExpression, context, { keepValue: true }),
                `i32.const ${stride | 0}`,
                'i32.mul',
                'i32.add'
              ];
              resultObjectDimensions = [...pointerPointeeDimensions];
              pointerPointeeDimensions = pointerPointeeDimensions.length > 0
                ? pointerPointeeDimensions.slice(1) : [];
            }
            return {
              symbol: field,
              watType,
              addressInstructions,
              resultObjectDimensions,
              resultIsAddress: resultObjectDimensions.length > 0
            };
          }
        }
      }
    }
  }

  const primaryExpression = firstNonterminal(node, 'primaryExpression');
  const indexExpressions = getIndexExpressionsFromPostfix(node);
  if (indexExpressions.length === 0) {
    return null;
  }

  const baseName = getSimpleIdentifierName(primaryExpression);
  if (baseName) {
    return getIndexedAccessInfo(baseName, indexExpressions, context);
  }

  const derefOperand = getDereferencedOperandFromPrimaryExpression(primaryExpression);
  if (derefOperand) {
    return getIndexedAccessInfoFromPointerValue(derefOperand, indexExpressions, context);
  }

  return null;
}

function getMemberAccessPathFromPostfix(node) {
  if (!isNonterminal(node, 'postfixExpression')) {
    return [];
  }

  const suffixes = nonterminalChildren(node, 'postfixSuffix');
  const accessPath = [];

  let lastIndexSuffixIndex = -1;
  for (let i = suffixes.length - 1; i >= 0; i--) {
    if (firstTerminal(suffixes[i], 'TOKEN__5B_')) {
      lastIndexSuffixIndex = i;
      break;
    }
  }

  const startIndex = (lastIndexSuffixIndex >= 0 ? lastIndexSuffixIndex + 1 : 0) | 0;
  let i = startIndex;

  while (i < suffixes.length) {
    const suffix = suffixes[i];

    const fieldIdentifier = firstTerminal(suffix, 'Identifier');
    if (firstTerminal(suffix, 'TOKEN__2E_') && fieldIdentifier) {
      accessPath.push({ isArrow: false, fieldName: fieldIdentifier.value });
      i = (i + 1) | 0;
      continue;
    }

    if (firstTerminal(suffix, 'TOKEN__2D__3E_') && fieldIdentifier) {
      accessPath.push({ isArrow: true, fieldName: fieldIdentifier.value });
      i = (i + 1) | 0;
      continue;
    }

    // Ignore non-member suffixes (calls, ++, --, etc.) until/around member steps.
    i = (i + 1) | 0;
  }

  return accessPath;
}

function getMemberAccessPathAfterFirstCall(node) {
  if (!node) {
    return [];
  }

  const postfixSuffixes = nonterminalChildren(node, 'postfixSuffix');
  const accessPath = [];
  let seenCall = false;

  for (const suffix of postfixSuffixes) {
    if (firstTerminal(suffix, 'TOKEN__28_')) {
      seenCall = true;
      continue;
    }

    if (!seenCall) {
      continue;
    }

    const isDot = !!firstTerminal(suffix, 'TOKEN__2E_');
    const isArrow = !!firstTerminal(suffix, 'TOKEN__2D__3E_');
    if (!isDot && !isArrow) {
      continue;
    }

    const identifier = firstTerminal(suffix, 'Identifier');
    if (!identifier) {
      continue;
    }

    accessPath.push({
      isArrow,
      fieldName: identifier.value
    });
  }

  return accessPath;
}

function getMemberAccessPathBeforeFirstCall(node) {
  if (!node) {
    return [];
  }

  const postfixSuffixes = nonterminalChildren(node, 'postfixSuffix');
  const accessPath = [];

  for (const suffix of postfixSuffixes) {
    if (firstTerminal(suffix, 'TOKEN__28_')) {
      break;
    }

    const isDot = !!firstTerminal(suffix, 'TOKEN__2E_');
    const isArrow = !!firstTerminal(suffix, 'TOKEN__2D__3E_');
    if (!isDot && !isArrow) {
      continue;
    }

    const identifier = firstTerminal(suffix, 'Identifier');
    if (!identifier) {
      continue;
    }

    accessPath.push({
      isArrow,
      fieldName: identifier.value
    });
  }

  return accessPath;
}

function resolvePostfixMemberAccess(baseName, memberAccessPath, context) {
  if (!baseName || !Array.isArray(memberAccessPath) || memberAccessPath.length === 0) {
    return null;
  }

  const baseSymbol = resolveDirectSymbol(baseName, context);
  if (!baseSymbol) {
    throw CompilationError(`Unknown base symbol '${baseName}'`, context.function.sourceName);
  }

  let addressInstructions = null;
  let structLayout = null;
  let currentField = null;
  let readOnly = memberAccessPath[0].isArrow
    ? !!baseSymbol.pointeeIsConst : !!baseSymbol.isConst;

  if (memberAccessPath[0].isArrow) {
    if ((baseSymbol.pointerDepth || 0) <= 0) {
      throw CompilationError(`'${baseName}' is not a pointer-to-struct value`, context.function.sourceName);
    }
    structLayout = resolveStructLayout(baseSymbol.structName, context.module, baseSymbol.structLayout || null);
    if (!structLayout) {
      throw CompilationError(`Unknown struct layout for pointer '${baseName}'`, context.function.sourceName);
    }
    addressInstructions = compileExpression(
      { kind: 'terminal', token: 'Identifier', value: baseName },
      context,
      { keepValue: true }
    );
  } else {
    addressInstructions = getStructObjectAddress(baseSymbol, context);
    structLayout = resolveStructLayout(baseSymbol.structName, context.module, baseSymbol.structLayout || null);
    if (!structLayout) {
      throw CompilationError(`Unknown struct layout for '${baseName}'`, context.function.sourceName);
    }
  }

  for (let index = 0; index < memberAccessPath.length; index += 1) {
    const step = memberAccessPath[index];

    if (index > 0 && step.isArrow) {
      if (!currentField || (currentField.pointerDepth || 0) <= 0) {
        throw CompilationError(`Field '${currentField ? currentField.sourceName : '?'}' is not a pointer and cannot use '->'`, context.function.sourceName);
      }
      addressInstructions = addressInstructions.concat(getLoadOpcodeForType(currentField.watType || 'i32'));
      readOnly = !!currentField.pointeeIsConst;
      structLayout = resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null);
      if (!structLayout) {
        throw CompilationError(`Unknown pointed struct layout for field '${currentField.sourceName}'`, context.function.sourceName);
      }
    }

    currentField = structLayout.fieldsByName.get(step.fieldName);
    if (!currentField) {
      throw CompilationError(`Unknown struct field '${step.fieldName}' on '${baseName}'`, context.function.sourceName);
    }

    addressInstructions = [...addressInstructions, `i32.const ${currentField.offset | 0}`, 'i32.add'];

    const nextStep = memberAccessPath[index + 1] || null;
    if (nextStep && !nextStep.isArrow) {
      if (!currentField.isStruct) {
        throw CompilationError(`Field '${currentField.sourceName}' is not a nested struct`, context.function.sourceName);
      }
      structLayout = resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null);
      if (!structLayout) {
        throw CompilationError(`Unknown nested struct layout for field '${currentField.sourceName}'`, context.function.sourceName);
      }
    }
  }

  return {
    baseSymbol,
    field: currentField,
    addressInstructions,
    readOnly,
    watType: currentField ? getStorageTypeForSymbol(currentField) : getStorageTypeForSymbol(baseSymbol),
    baseWatType: currentField ? (currentField.baseWatType || currentField.watType || 'i32') : (baseSymbol.baseWatType || baseSymbol.watType || 'i32'),
    pointerDepth: currentField ? (currentField.pointerDepth || 0) : 0,
    pointeeArrayDimensions: currentField ? (currentField.pointeeArrayDimensions || []) : [],
    isArray: !!(currentField && (currentField.isArray || currentField.declaredAsArray)),
    arrayDimensions: currentField ? getSymbolArrayDimensions(currentField) : [],
    isStruct: !!(currentField && currentField.isStruct),
    structLayout: currentField && currentField.isStruct
      ? resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null)
      : null
  };
}

function resolveMemberAccessFromAddress(memberAccessPath, baseAccessInfo, context) {
  if (!Array.isArray(memberAccessPath) || memberAccessPath.length === 0) {
    return null;
  }

  let currentStructLayout = null;
  const baseSymbol = baseAccessInfo ? baseAccessInfo.symbol : null;

  if (baseSymbol) {
    if (baseSymbol.structName) {
      currentStructLayout = resolveStructLayout(baseSymbol.structName, context.module, baseSymbol.structLayout || null);
    } else if (baseSymbol.structLayout) {
      currentStructLayout = baseSymbol.structLayout;
    }
  }

  if (!currentStructLayout) {
    throw CompilationError('Cannot apply member access to non-struct type', 'member-access');
  }

  const addressInstructions = [];
  let currentField = null;

  for (let i = 0; i < memberAccessPath.length; i += 1) {
    const accessStep = memberAccessPath[i];

    if (!currentStructLayout) {
      throw CompilationError('Cannot apply member access to non-struct type', 'member-access');
    }

    currentField = currentStructLayout.fieldsByName.get(accessStep.fieldName);
    if (!currentField) {
      throw CompilationError(`Unknown struct field '${accessStep.fieldName}' in struct`, 'member-access');
    }

    if (accessStep.isArrow && !(i === 0 && baseAccessInfo.baseIsPointerValue)) {
      addressInstructions.push('i32.load');
    }

    if (currentField.offset > 0) {
      addressInstructions.push(`i32.const ${currentField.offset | 0}`, 'i32.add');
    }

    const nextStep = memberAccessPath[i + 1] || null;
    if (!nextStep) {
      continue;
    }

    if (nextStep.isArrow) {
      if ((currentField.pointerDepth || 0) <= 0 || !currentField.structName) {
        throw CompilationError(
          `Field '${currentField.sourceName}' is not a pointer-to-struct and cannot use '->'`,
          'member-access'
        );
      }
      currentStructLayout = resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null);
      continue;
    }

    if (!currentField.isStruct) {
      throw CompilationError(
        `Field '${currentField.sourceName}' is not a nested struct`,
        'member-access'
      );
    }
    currentStructLayout = resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null);
  }

  const finalStructLayout = currentField && currentField.isStruct
    ? resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null)
    : null;

  return {
    addressInstructions,
    field: currentField,
    watType: currentField ? getStorageTypeForSymbol(currentField) : 'i32',
    isStruct: !!(currentField && currentField.isStruct),
    structLayout: finalStructLayout,
    isArray: !!(currentField && (currentField.isArray || currentField.declaredAsArray))
  };
}

function resolvePostfixMemberAccessFromPrimaryExpression(primaryExpression, memberAccessPath, context) {
  if (!primaryExpression || !Array.isArray(memberAccessPath) || memberAccessPath.length === 0) {
    return null;
  }

  const firstStep = memberAccessPath[0];
  if (!firstStep || !firstStep.isArrow) {
    // For now, non-identifier base expressions are only supported for pointer-style access.
    return null;
  }

  const basePointerInstructions = compileExpression(primaryExpression, context, { keepValue: true });
  let structLayout = inferStructPointeeLayout(primaryExpression, context);
  if (!structLayout) {
    throw CompilationError('Cannot apply member access to non-struct pointer expression', context.function.sourceName);
  }

  const addressInstructions = [...basePointerInstructions];
  let currentField = null;

  for (let index = 0; index < memberAccessPath.length; index += 1) {
    const step = memberAccessPath[index];

    if (!structLayout) {
      throw CompilationError('Cannot apply member access to non-struct type', context.function.sourceName);
    }

    if (step.isArrow && index > 0) {
      // Previous step produced the address of a pointer field; load the pointer value first.
      addressInstructions.push('i32.load');
    }

    currentField = structLayout.fieldsByName.get(step.fieldName);
    if (!currentField) {
      throw CompilationError(`Unknown struct field '${step.fieldName}'`, context.function.sourceName);
    }

    if (currentField.offset > 0) {
      addressInstructions.push(`i32.const ${currentField.offset | 0}`, 'i32.add');
    }

    const nextStep = memberAccessPath[index + 1] || null;
    if (!nextStep) {
      continue;
    }

    if (nextStep.isArrow) {
      if ((currentField.pointerDepth || 0) <= 0 || !currentField.structName) {
        throw CompilationError(
          `Field '${currentField.sourceName}' is not a pointer-to-struct and cannot use '->'`,
          context.function.sourceName
        );
      }
      structLayout = resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null);
      continue;
    }

    if (!currentField.isStruct) {
      throw CompilationError(`Field '${currentField.sourceName}' is not a nested struct`, context.function.sourceName);
    }
    structLayout = resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null);
  }

  return {
    field: currentField,
    addressInstructions,
    watType: currentField ? getStorageTypeForSymbol(currentField) : 'i32',
    isStruct: !!(currentField && currentField.isStruct),
    structLayout: currentField && currentField.isStruct
      ? resolveStructLayout(currentField.structName, context.module, currentField.structLayout || null)
      : null,
    isArray: !!(currentField && (currentField.isArray || currentField.declaredAsArray))
  };
}

/**
 * Compile member access when base address is already on stack.
 * Used for cases like ptrs[0]->field where [0] produces an address,
 * and then we need to apply ->field to that address.
 * Returns instructions that result in either an address (if final field is struct)
 * or a loaded value (if final field is not struct).
 */
function compileMemberAccessFromAddress(memberAccessPath, baseAccessInfo, context) {
  if (!memberAccessPath || memberAccessPath.length === 0) {
    return [];
  }

  const resolved = resolveMemberAccessFromAddress(memberAccessPath, baseAccessInfo, context);
  if (!resolved) {
    return [];
  }

  if (resolved.isStruct || resolved.isArray) {
    return resolved.addressInstructions;
  }

  return resolved.addressInstructions.concat(getLoadOpcodeForType(resolved.watType || 'i32'));
}

function getDecayDimensionsForSymbol(symbol) {
  const dimensions = getSymbolArrayDimensions(symbol);
  if (symbol && (symbol.isArray || symbol.declaredAsArray)) {
    return dimensions.slice(1);
  }
  return [];
}

function getStrideForAccess(baseWatType, pointeeDimensions = []) {
  return getTypeSize(baseWatType || 'i32') * getDimensionProduct(pointeeDimensions);
}

function getIndexedStrideForAccess(symbol, watType, dimensions, context) {
  const structElement = symbol && (symbol.isArray
    ? (symbol.pointerDepth || 0) === 0
    : (symbol.pointerDepth || 0) === 1);
  const layout = structElement && (symbol.structName || symbol.structLayout)
    ? resolveStructLayout(symbol.structName || null, context.module, symbol.structLayout || null)
    : null;
  return layout ? layout.size * getDimensionProduct(dimensions) : getStrideForAccess(watType, dimensions);
}

function getIndexedAccessInfo(name, indexExpressions, context) {
  const symbol = resolveSymbol(name, context);
  if (!symbol) {
    throw CompilationError(`Unknown indexed symbol '${name}'`, context.function.sourceName);
  }

  const indices = Array.isArray(indexExpressions) ? indexExpressions.filter((x) => !!x) : [indexExpressions].filter((x) => !!x);
  // For an array of pointers (e.g. char *items[]) the elements are i32 addresses,
  // not the base char type. For a direct char array (e.g. char str[]) the elements
  // are 1-byte chars (i8). For a char* param used with ptr[n], isArray is false and
  // baseWatType='i8' correctly drives stride-1 / load8_u indexing.
  const rawBaseType = symbol.baseWatType || symbol.watType || 'i32';
  // Determine the element type for subscript access:
  // - Non-param array of pointers (char *items[]): isArray=true, pointerDepth>0 → i32
  // - Param array of pointers (char *argv[]): declaredAsArray=true, rawPointerDepth>0 → i32
  // - Pointer-to-pointer param (char **env): pointerDepth>1 → i32
  // - Plain char pointer (char *str or char str[]): → i8
  const watType = (
    (symbol.isArray && (symbol.pointerDepth || 0) > 0) ||
    (symbol.declaredAsArray && (symbol.rawPointerDepth || 0) > 0) ||
    (symbol.pointerDepth || 0) > 1
  ) ? 'i32' : rawBaseType;
  let addressInstructions = symbol.isArray
    ? emitAddressOfSymbol(name, context)
    : compileExpression({ kind: 'terminal', token: 'Identifier', value: name }, context, { keepValue: true });
  let pointerPointeeDimensions = getDecayDimensionsForSymbol(symbol);
  let resultObjectDimensions = [];

  for (const indexExpression of indices) {
    const stride = getIndexedStrideForAccess(symbol, watType, pointerPointeeDimensions, context);
    addressInstructions = [
      ...addressInstructions,
      ...compileExpression(indexExpression, context, { keepValue: true }),
      `i32.const ${stride | 0}`,
      'i32.mul',
      'i32.add'
    ];
    resultObjectDimensions = [...pointerPointeeDimensions];
    pointerPointeeDimensions = pointerPointeeDimensions.length > 0
      ? pointerPointeeDimensions.slice(1)
      : [];
  }

  return {
    symbol,
    watType,
    addressInstructions,
    resultObjectDimensions,
    resultIsAddress: resultObjectDimensions.length > 0
  };
}

function inferPointerPointeeType(node, context) {
  if (isNonterminal(node, 'castExpression')) {
    const typeNameNode = firstNonterminal(node, 'typeName');
    if (typeNameNode) {
      const castType = extractTypeInfoFromTypeName(typeNameNode);
      if ((castType.pointerDepth || 0) > 0) {
        return castType.baseWatType || 'i32';
      }
    }
  }

  if (isNonterminal(node, 'postfixExpression')) {
    const primaryExpression = firstNonterminal(node, 'primaryExpression');
    const indexExpressions = getIndexExpressionsFromPostfix(node);
    const baseName = getSimpleIdentifierName(primaryExpression);

    if (baseName && indexExpressions.length > 0) {
      const accessInfo = getIndexedAccessInfo(baseName, indexExpressions, context);
      return accessInfo.watType || 'i32';
    }
  }

  const identifierName = getSimpleIdentifierName(node) || extractIdentifierFromNode(node);
  const symbol = identifierName ? resolveSymbol(identifierName, context) : null;

  if (!symbol) {
    return 'i32';
  }

  if ((symbol.pointerDepth || 0) > 1) {
    return 'i32';
  }

  return symbol.baseWatType || symbol.watType || 'i32';
}

function isReadOnlyThroughSymbolIndirection(symbol, dereferenceDepth = 1) {
  if (!symbol) {
    return false;
  }

  if (symbol.isConst && (symbol.pointerDepth || 0) === 0) {
    return true;
  }

  if (!symbol.pointeeIsConst) {
    return false;
  }

  if (symbol.isArray && (symbol.pointerDepth || 0) > 0) {
    return dereferenceDepth > 1;
  }

  return dereferenceDepth >= 1;
}

function isReadOnlyIndirectTarget(node, context) {
  if (isNonterminal(node, 'castExpression')) {
    const typeNameNode = firstNonterminal(node, 'typeName');
    if (typeNameNode) {
      const castType = extractTypeInfoFromTypeName(typeNameNode);
      return !!castType.isConst && (castType.pointerDepth || 0) === 1;
    }
  }

  if (isNonterminal(node, 'postfixExpression')) {
    const primaryExpression = firstNonterminal(node, 'primaryExpression');
    const indexExpressions = getIndexExpressionsFromPostfix(node);
    const baseName = getSimpleIdentifierName(primaryExpression);

    if (baseName && indexExpressions.length > 0) {
      const accessInfo = getIndexedAccessInfo(baseName, indexExpressions, context);
      const symbol = accessInfo ? accessInfo.symbol : null;
      const dereferenceDepth = symbol && symbol.isArray
        ? Math.max(0, indexExpressions.length - 1)
        : indexExpressions.length;
      return isReadOnlyThroughSymbolIndirection(symbol, dereferenceDepth);
    }
  }

  const identifierName = getSimpleIdentifierName(node) || extractIdentifierFromNode(node);
  const symbol = identifierName ? resolveSymbol(identifierName, context) : null;
  if (!symbol) {
    return false;
  }

  return isReadOnlyThroughSymbolIndirection(symbol, 1);
}

function inferStructPointeeLayout(node, context) {
  const cast = unwrapSingleNonterminalChain(node) || node;
  if (isNonterminal(cast, 'castExpression')) {
    const typeName = firstNonterminal(cast, 'typeName');
    if (typeName) {
      const type = extractTypeInfoFromTypeNameWithContext(typeName, context);
      return type.pointerDepth === 1 && type.typeKind === 'struct'
        ? resolveStructLayout(type.structName, context.module, type.structLayout || null)
        : null;
    }
  }
  const identifierName = getSimpleIdentifierName(node) || extractIdentifierFromNode(node);
  const symbol = identifierName ? resolveSymbol(identifierName, context) : null;
  if (!symbol || (symbol.pointerDepth || 0) !== 1 || !symbol.structName) {
    const unwrapped = unwrapSingleNonterminalChain(node) || node;
    if (isNonterminal(unwrapped, 'primaryExpression')) {
      const nestedExpression = firstNonterminal(unwrapped, 'expression');
      if (nestedExpression) {
        return inferStructPointeeLayout(nestedExpression, context);
      }
    }

    if (isNonterminal(unwrapped, 'unaryExpression')) {
      const unaryOperatorNode = firstNonterminal(unwrapped, 'unaryOperator');
      const operatorTerminal = unaryOperatorNode ? firstTerminal(unaryOperatorNode) : null;
      const operandNode = nonterminalChildren(unwrapped).find((child) => child !== unaryOperatorNode);

      if (operatorTerminal && operatorTerminal.token === 'TOKEN__2A_' && operandNode) {
        const operandName = getSimpleIdentifierName(operandNode) || extractIdentifierFromNode(operandNode);
        const operandSymbol = operandName ? resolveSymbol(operandName, context) : null;
        if (operandSymbol && operandSymbol.pointerDepth === 2 && operandSymbol.structName) {
          return resolveStructLayout(operandSymbol.structName, context.module, operandSymbol.structLayout || null);
        }
      }

      if (operatorTerminal && operatorTerminal.token === 'TOKEN__26_' && operandNode) {
        if (isNonterminal(operandNode, 'postfixExpression')) {
          const indexedInfo = getIndexedAccessInfoFromPostfix(operandNode, context);
          if (indexedInfo && indexedInfo.symbol && indexedInfo.symbol.structName) {
            return resolveStructLayout(indexedInfo.symbol.structName, context.module, indexedInfo.symbol.structLayout || null);
          }
        }

        const operandName = getSimpleIdentifierName(operandNode) || extractIdentifierFromNode(operandNode);
        const operandSymbol = operandName ? resolveSymbol(operandName, context) : null;
        if (operandSymbol && operandSymbol.structName) {
          return resolveStructLayout(operandSymbol.structName, context.module, operandSymbol.structLayout || null);
        }
      }
    }

    return null;
  }
  return resolveStructLayout(symbol.structName, context.module, symbol.structLayout || null);
}

// A fully indexed struct object is an aggregate value, not its first i32 field.
// Pointer arrays still select scalar pointer slots; subarrays remain addresses.
function getIndexedStructValueLayout(accessInfo, context) {
  if (!accessInfo || accessInfo.resultIsAddress) return null;
  const symbol = accessInfo.symbol;
  const structElement = symbol && (symbol.isArray
    ? (symbol.pointerDepth || 0) === 0
    : (symbol.pointerDepth || 0) === 1);
  return structElement && (symbol.structName || symbol.structLayout)
    ? resolveStructLayout(symbol.structName || null, context.module, symbol.structLayout || null)
    : null;
}

function getStructAssignmentSourceAddress(node, context) {
  const unwrapped = unwrapSingleNonterminalChain(node) || node;

  if (isNonterminal(unwrapped, 'unaryExpression')) {
    const unaryOperatorNode = firstNonterminal(unwrapped, 'unaryOperator');
    const operatorTerminal = unaryOperatorNode ? firstTerminal(unaryOperatorNode) : null;
    const operandNode = nonterminalChildren(unwrapped).find((child) => child !== unaryOperatorNode);
    if (operatorTerminal && operatorTerminal.token === 'TOKEN__2A_' && operandNode) {
      const pointeeLayout = inferStructPointeeLayout(operandNode, context);
      if (pointeeLayout) {
        return compileExpression(operandNode, context, { keepValue: true });
      }
    }
  }

  return compileExpression(node, context, { keepValue: true });
}

function resolveLValue(node, context, options = {}) {
  const { allowAggregate = false } = options;
  if (isNonterminal(node, 'postfixExpression')) {
    const accessInfo = getIndexedAccessInfoFromPostfix(node, context);
    if (accessInfo) {
      const indexExpressions = getIndexExpressionsFromPostfix(node);
      const symbol = accessInfo.symbol || null;
      const dereferenceDepth = symbol && symbol.isArray
        ? Math.max(0, indexExpressions.length - 1)
        : indexExpressions.length;
      const accessIsReadOnly = isReadOnlyThroughSymbolIndirection(symbol, dereferenceDepth);
      const memberAccessPath = getMemberAccessPathFromPostfix(node);
      if (memberAccessPath.length > 0) {
        const memberAccess = resolveMemberAccessFromAddress(memberAccessPath, accessInfo, context);
        if (!memberAccess) {
          throw CompilationError('Unsupported assignment target', getNodeName(node));
        }
        if (memberAccess.isStruct && !allowAggregate) {
          throw CompilationError('Assignment to a whole struct field object is not supported right now', context.function.sourceName);
        }
        return {
          kind: 'indirect',
          addressInstructions: accessInfo.addressInstructions.concat(memberAccess.addressInstructions),
          watType: memberAccess.watType || 'i32',
          readOnly: accessIsReadOnly,
          aggregateByteSize: memberAccess.isStruct && memberAccess.structLayout
            ? (memberAccess.structLayout.size || 0)
            : 0
        };
      }

      if (accessInfo.resultIsAddress) {
        throw CompilationError('Assignment to a subarray is not supported right now', getNodeName(node));
      }
      const indexedStructLayout = getIndexedStructValueLayout(accessInfo, context);
      return {
        kind: 'indirect',
        addressInstructions: accessInfo.addressInstructions,
        watType: accessInfo.watType,
        readOnly: accessIsReadOnly,
        aggregateByteSize: indexedStructLayout ? (indexedStructLayout.size || 0) : 0
      };
    }

    const primaryExpression = firstNonterminal(node, 'primaryExpression');
    const memberAccessPath = getMemberAccessPathFromPostfix(node);
    const baseName = getSimpleIdentifierName(primaryExpression);
    if (baseName && memberAccessPath.length > 0) {
      const memberAccess = resolvePostfixMemberAccess(baseName, memberAccessPath, context);
      if (!memberAccess) {
        throw CompilationError(`Unknown assignment target '${baseName}'`, context.function.sourceName);
      }
      if (memberAccess.isStruct && !allowAggregate) {
        throw CompilationError('Assignment to a whole struct field object is not supported right now', context.function.sourceName);
      }
      return {
        kind: 'indirect',
        addressInstructions: memberAccess.addressInstructions,
        watType: memberAccess.watType,
        readOnly: memberAccess.readOnly,
        aggregateByteSize: memberAccess.isStruct && memberAccess.structLayout
          ? (memberAccess.structLayout.size || 0)
          : 0
      };
    }

    if (memberAccessPath.length > 0) {
      const memberAccess = resolvePostfixMemberAccessFromPrimaryExpression(primaryExpression, memberAccessPath, context);
      if (memberAccess) {
        if (memberAccess.isStruct && !allowAggregate) {
          throw CompilationError('Assignment to a whole struct field object is not supported right now', context.function.sourceName);
        }
        return {
          kind: 'indirect',
          addressInstructions: memberAccess.addressInstructions,
          watType: memberAccess.watType || 'i32',
          aggregateByteSize: memberAccess.isStruct && memberAccess.structLayout
            ? (memberAccess.structLayout.size || 0)
            : 0
        };
      }
    }
  }

  const simpleIdentifier = getSimpleIdentifierName(node);
  if (simpleIdentifier) {
    if (String(simpleIdentifier).includes('.')) {
      const memberAccess = resolveMemberAccess(simpleIdentifier, context);
      if (!memberAccess) {
        throw CompilationError(`Unknown assignment target '${simpleIdentifier}'`, context.function.sourceName);
      }
      if (memberAccess.isStruct && !allowAggregate) {
        throw CompilationError('Assignment to a whole struct field object is not supported right now', context.function.sourceName);
      }
      return {
        kind: 'indirect',
        addressInstructions: memberAccess.addressInstructions,
        watType: memberAccess.watType,
        readOnly: memberAccess.readOnly,
        aggregateByteSize: memberAccess.isStruct && memberAccess.structLayout
          ? (memberAccess.structLayout.size || 0)
          : 0
      };
    }

    const symbol = resolveSymbol(simpleIdentifier, context);
    if (!symbol) {
      throw CompilationError(`Unknown assignment target '${simpleIdentifier}'`, context.function.sourceName);
    }
    if (symbol.isConst) {
      throw CompilationError(`Assignment to read-only variable '${simpleIdentifier}'`, context.function.sourceName);
    }
    return {
      kind: 'symbol',
      name: simpleIdentifier,
      watType: getStorageTypeForSymbol(symbol),
      aggregateByteSize: symbol.isStruct && symbol.structLayout
        ? (symbol.structLayout.size || 0)
        : 0
    };
  }

  if (isNonterminal(node, 'unaryExpression')) {
    const unaryOperatorNode = firstNonterminal(node, 'unaryOperator');
    const operatorTerminal = unaryOperatorNode ? firstTerminal(unaryOperatorNode) : null;
    const operandNode = nonterminalChildren(node).find((child) => child !== unaryOperatorNode);

    if (operatorTerminal && operatorTerminal.token === 'TOKEN__2A_') {
      const pointeeLayout = allowAggregate ? inferStructPointeeLayout(operandNode, context) : null;
      return {
        kind: 'indirect',
        addressInstructions: compileExpression(operandNode, context, { keepValue: true }),
        watType: inferPointerPointeeType(operandNode, context),
        readOnly: isReadOnlyIndirectTarget(operandNode, context),
        aggregateByteSize: pointeeLayout ? (pointeeLayout.size || 0) : 0
      };
    }
  }

  const nestedChildren = nonterminalChildren(node);
  if (nestedChildren.length === 1 && terminalChildren(node).length === 0) {
    return resolveLValue(nestedChildren[0], context, options);
  }

  throw CompilationError('Unsupported assignment target', getNodeName(node));
}

function getCompoundAssignmentOpcode(operatorValue, watType = 'i32', useUnsigned = false) {
  const effectiveType = toWatType(watType || 'i32');

  const __sw_5967 = operatorValue;
  if (__sw_5967 === '+=') {
       return getTypedArithmeticOpcode('add', effectiveType);
  }
  else if (__sw_5967 === '-=') {
       return getTypedArithmeticOpcode('sub', effectiveType);
  }
  else if (__sw_5967 === '*=') {
       return getTypedArithmeticOpcode('mul', effectiveType);
  }
  else if (__sw_5967 === '/=') {
       return getTypedArithmeticOpcode('div', effectiveType, useUnsigned);
  }
  else if (__sw_5967 === '%=') {
       return getTypedArithmeticOpcode('rem', effectiveType, useUnsigned);
  }
  else if (__sw_5967 === '<<=') {
       return effectiveType === 'i64' ? 'i64.shl' : 'i32.shl';
  }
  else if (__sw_5967 === '>>=') {
       return `${effectiveType === 'i64' ? 'i64' : 'i32'}.shr_${useUnsigned ? 'u' : 's'}`;
  }
  else if (__sw_5967 === '&=') {
       return effectiveType === 'i64' ? 'i64.and' : 'i32.and';
  }
  else if (__sw_5967 === '^=') {
       return effectiveType === 'i64' ? 'i64.xor' : 'i32.xor';
  }
  else if (__sw_5967 === '|=') {
       return effectiveType === 'i64' ? 'i64.or' : 'i32.or';
  }
  else {
       return null;
  }
}

// Compound integer operations need promoted operand signedness, not just the
// storage's WAT width. Unsigned char/short fit in this target's signed int.
function getCompoundIntegerOperand(node, context) {
  const expression = unwrapSingleNonterminalChain(node) || node;
  let metadata = null;
  if (isNonterminal(expression, 'primaryExpression')) {
    const inner = firstNonterminal(expression, 'expression');
    if (inner) return getCompoundIntegerOperand(inner, context);
  }
  if (isNonterminal(expression, 'castExpression')) {
    const name = firstNonterminal(expression, 'typeName');
    if (name) metadata = extractTypeInfoFromTypeNameWithContext(name, context);
  }
  if (isNonterminal(expression, 'postfixExpression')) {
    const indexed = getIndexedAccessInfoFromPostfix(expression, context);
    const path = getMemberAccessPathFromPostfix(expression);
    const base = getSimpleIdentifierName(firstNonterminal(expression, 'primaryExpression'));
    if (indexed) {
      const resolvedIndexed = path.length ? resolveMemberAccessFromAddress(path, indexed, context) : null;
      metadata = path.length ? (resolvedIndexed ? resolvedIndexed.field : null) : indexed.symbol;
    } else if (base && path.length) {
      const resolvedPostfix = resolvePostfixMemberAccess(base, path, context);
      metadata = resolvedPostfix ? resolvedPostfix.field : null;
    }
    else if (base && nonterminalChildren(expression, 'postfixSuffix').some(suffix => firstTerminal(suffix, 'TOKEN__28_')))
      metadata = context.module.functionsByName.get(base);
  }
  if (isNonterminal(expression, 'unaryExpression')) {
    const opNode = firstNonterminal(expression, 'unaryOperator');
    if (opNode && firstTerminal(opNode, 'TOKEN__2A_')) {
      const operand = nonterminalChildren(expression).find(child => child !== opNode);
      const name = getSimpleIdentifierName(operand) || extractIdentifierFromNode(operand);
      metadata = name ? resolveSymbol(name, context) : null;
    }
  }
  if (!metadata) {
    const name = getSimpleIdentifierName(expression);
    if (name) metadata = resolveSymbol(name, context);
  }
  const unsigned = metadata ? isUnsignedCType(metadata.cType) : inferExpressionUnsignedness(node, context);
  const narrow = metadata && /\b(char|short)\b/.test(metadata.cType || '');
  return {
    type: toWatType(inferExpressionType(node, context) || 'i32'),
    unsigned: narrow ? false : unsigned,
    // Narrow loads may be sign-extended by storage lowering; promote their
    // unsigned value before arithmetic without changing other load paths.
    mask: narrow && /\bunsigned\b/.test(metadata.cType || '')
      ? (/\bchar\b/.test(metadata.cType) ? 255 : 65535) : 0
  };
}

function coerceCompoundInteger(instructions, operand, target, context) {
  let result = [...instructions];
  if (operand.mask) result.push(`i32.const ${operand.mask}`, 'i32.and');
  if (operand.type === 'i32' && target === 'i64' && operand.unsigned)
    return result.concat('i64.extend_i32_u');
  return coerceInstructionsToType(result, operand.type, target, context);
}

function normalizeInstructionArray(instructions) {
  if (Array.isArray(instructions)) {
    return instructions;
  }
  return instructions ? [instructions] : [];
}

function compileAssignmentExpression(node, context, options = {}) {
  const keepValue = options.keepValue !== false;
  const nestedChildren = nonterminalChildren(node);
  const assignmentOperator = firstNonterminal(node, 'assignmentOperator');

  if (!assignmentOperator || nestedChildren.length < 3) {
    return nestedChildren.length > 0
      ? compileExpression(nestedChildren[0], context, { keepValue })
      : [];
  }

  const leftNode = nestedChildren[0];
  const rightNode = nestedChildren[nestedChildren.length - 1];
  const lvalue = resolveLValue(leftNode, context, { allowAggregate: true });
  const operatorTerminal = firstTerminal(assignmentOperator);
  const operatorValue = operatorTerminal ? operatorTerminal.value : '=';

  if (lvalue.readOnly) {
    throw CompilationError('Assignment through read-only pointer is not allowed', getNodeName(node));
  }

  if ((lvalue.aggregateByteSize || 0) > 0) {
    if (operatorValue !== '=') {
      throw CompilationError(`Unsupported assignment operator '${operatorValue}' for struct values`, getNodeName(node));
    }
    const byteSize = lvalue.aggregateByteSize || 0;
    if (byteSize <= 0) {
      throw CompilationError('Invalid struct size for assignment target', getNodeName(node));
    }
    const destinationAddress = lvalue.kind === 'symbol'
      ? emitAddressOfSymbol(lvalue.name, context)
      : lvalue.addressInstructions;
    const sourceAddress = getStructAssignmentSourceAddress(rightNode, context);
    return emitStructAssignmentInstructions(
      destinationAddress,
      sourceAddress,
      byteSize,
      context,
      keepValue
    );
  }

  const lvalueType = lvalue.watType || 'i32';
  const rhsType = inferExpressionType(rightNode, context) || lvalueType;

  const rawRhsInstructions = compileExpression(rightNode, context, { keepValue: true });
  let rhsInstructions = coerceInstructionsToType(
    rawRhsInstructions,
    rhsType,
    lvalueType,
    context
  );

  if (operatorValue !== '=') {
    const currentValueInstructions = lvalue.kind === 'symbol'
      ? normalizeInstructionArray(emitLoadInstruction(lvalue.name, context))
      : [...lvalue.addressInstructions, getLoadOpcodeForType(lvalueType)];
    const typedInteger = ['/=', '%=', '>>='].includes(operatorValue)
      && ['i32', 'i64'].includes(toWatType(lvalueType))
      && ['i32', 'i64'].includes(toWatType(rhsType));
    let compoundOpcode;
    if (typedInteger) {
      const left = getCompoundIntegerOperand(leftNode, context);
      const right = getCompoundIntegerOperand(rightNode, context);
      const operationType = operatorValue === '>>=' ? left.type : selectCommonWatType(left.type, right.type);
      const useUnsigned = operatorValue === '>>=' ? left.unsigned
        : left.type === right.type ? left.unsigned || right.unsigned
          : (left.type === operationType ? left.unsigned : right.unsigned);
      const current = coerceCompoundInteger(currentValueInstructions, left, operationType, context);
      // Keep the RHS in its own type until the usual arithmetic conversions.
      const rhs = coerceCompoundInteger(rawRhsInstructions, right, operationType, context);
      compoundOpcode = getCompoundAssignmentOpcode(operatorValue, operationType, useUnsigned);
      rhsInstructions = coerceInstructionsToType([...current, ...rhs, compoundOpcode], operationType, lvalueType, context);
    } else {
      compoundOpcode = getCompoundAssignmentOpcode(operatorValue, lvalueType);
      rhsInstructions = [...currentValueInstructions, ...rhsInstructions, compoundOpcode];
    }

    if (!compoundOpcode) {
      throw CompilationError(`Unsupported assignment operator '${operatorValue}'`, getNodeName(node));
    }
  }

  if (lvalue.kind === 'symbol') {
    return emitStoreInstructions(lvalue.name, rhsInstructions, context, keepValue);
  }

  return emitStoreToAddress(lvalue.addressInstructions, rhsInstructions, lvalueType, context, keepValue);
}

function emitStructAssignmentInstructions(destAddressInstructions, srcAddressInstructions, byteSize, context, keepValue) {
  const dstTemp = ensureInternalLocal(context, createLabel(context, '__tmp_struct_dst'), 'i32');
  const srcTemp = ensureInternalLocal(context, createLabel(context, '__tmp_struct_src'), 'i32');
  const instructions = [
    ...destAddressInstructions,
    `local.set ${"$"}${dstTemp.name}`,
    ...srcAddressInstructions,
    `local.set ${"$"}${srcTemp.name}`
  ];

  const wordBytes = byteSize - (byteSize % 4);
  for (let offset = 0; offset < wordBytes; offset += 4) {
    instructions.push(
      `local.get ${"$"}${dstTemp.name}`,
      `i32.const ${offset}`,
      'i32.add',
      `local.get ${"$"}${srcTemp.name}`,
      `i32.const ${offset}`,
      'i32.add',
      'i32.load',
      'i32.store'
    );
  }

  for (let offset = wordBytes; offset < byteSize; offset += 1) {
    instructions.push(
      `local.get ${"$"}${dstTemp.name}`,
      `i32.const ${offset}`,
      'i32.add',
      `local.get ${"$"}${srcTemp.name}`,
      `i32.const ${offset}`,
      'i32.add',
      'i32.load8_u',
      'i32.store8'
    );
  }

  if (keepValue) {
    instructions.push(`local.get ${"$"}${dstTemp.name}`);
  }

  return instructions;
}

// Retain the selected pointer operand through an additive expression. The
// arithmetic lowering still diagnoses invalid pointer combinations itself.
function getAdditivePointerOperand(node, context) {
  if (!isNonterminal(node, 'additiveExpression')) return null;
  const pieces = childNodes(node).filter(child => child.kind === 'nonterminal' || child.kind === 'terminal');
  if (pieces.length < 3) return null;
  let pointer = isPointerLikeNode(pieces[0], context) ? pieces[0] : null;
  for (let index = 1; index + 1 < pieces.length; index += 2) {
    const right = pieces[index + 1];
    const rightPointer = isPointerLikeNode(right, context);
    if (pointer && rightPointer) pointer = null; // pointer difference is ptrdiff_t
    else if (rightPointer) pointer = right;
  }
  return pointer;
}

function isPointerLikeNode(node, context) {
  const unwrapped = unwrapSingleNonterminalChain(node);
  if (unwrapped && unwrapped !== node) {
    return isPointerLikeNode(unwrapped, context);
  }

  if (isNonterminal(node, 'additiveExpression')) return !!getAdditivePointerOperand(node, context);

  if (isNonterminal(node, 'castExpression')) {
    const typeName = firstNonterminal(node, 'typeName');
    if (typeName) return (extractTypeInfoFromTypeNameWithContext(typeName, context).pointerDepth || 0) > 0;
  }
  if (isNonterminal(node, 'primaryExpression')) {
    const expression = firstNonterminal(node, 'expression');
    if (expression) return isPointerLikeNode(expression, context);
  }

  const type = inferExpressionType(node, context);
  if (type !== 'i32') {
    return false;
  }

  const simpleIdentifier = getSimpleIdentifierName(node);
  if (simpleIdentifier) {
    const symbol = resolveSymbol(simpleIdentifier, context);
    return !!symbol && ((symbol.pointerDepth || 0) > 0 || symbol.isArray || symbol.declaredAsArray);
  }

  if (isNonterminal(node, 'postfixExpression')) {
    const accessInfo = getIndexedAccessInfoFromPostfix(node, context);
    const memberAccessPath = getMemberAccessPathFromPostfix(node);
    if (accessInfo && memberAccessPath.length === 0) {
      return accessInfo.resultIsAddress;
    }

    const primaryExpression = firstNonterminal(node, 'primaryExpression');
    const baseName = getSimpleIdentifierName(primaryExpression);
    if ((accessInfo || baseName) && memberAccessPath.length > 0) {
      // A trailing member selects the pointer type, not the indexed struct itself.
      const memberAccess = accessInfo
        ? resolveMemberAccessFromAddress(memberAccessPath, accessInfo, context)
        : resolvePostfixMemberAccess(baseName, memberAccessPath, context);
      const mField = memberAccess ? memberAccess.field : null;
      return !!memberAccess && (memberAccess.isStruct || memberAccess.isArray || ((mField ? mField.pointerDepth : 0) || 0) > 0);
    }
  }

  if (isNonterminal(node, 'unaryExpression')) {
    const unaryOperatorNode = firstNonterminal(node, 'unaryOperator');
    const operatorTerminal = unaryOperatorNode ? firstTerminal(unaryOperatorNode) : null;
    return !!operatorTerminal && operatorTerminal.token === 'TOKEN__26_';
  }

  return false;
}

function getPointerElementSize(node, context) {
  const unwrapped = unwrapSingleNonterminalChain(node);
  if (unwrapped && unwrapped !== node) {
    return getPointerElementSize(unwrapped, context);
  }

  const additivePointer = getAdditivePointerOperand(node, context);
  if (additivePointer) return getPointerElementSize(additivePointer, context);

  if (isNonterminal(node, 'castExpression')) {
    const typeName = firstNonterminal(node, 'typeName');
    if (typeName) {
      const castType = extractTypeInfoFromTypeNameWithContext(typeName, context);
      if (castType.pointerDepth > 1) return 4;
      const layout = castType.structName
        ? resolveStructLayout(castType.structName, context.module, castType.structLayout || null)
        : null;
      return layout ? layout.size : getTypeSize(castType.baseWatType || 'i32');
    }
  }
  if (isNonterminal(node, 'primaryExpression')) {
    const expression = firstNonterminal(node, 'expression');
    if (expression) return getPointerElementSize(expression, context);
  }

  const simpleIdentifier = getSimpleIdentifierName(node);
  if (simpleIdentifier) {
    const symbol = resolveSymbol(simpleIdentifier, context);
    if (symbol) {
      const pointerDepth = symbol.pointerDepth || 0;
      if ((pointerDepth === 1 || (pointerDepth === 0 && symbol.isArray))
          && (symbol.structName || symbol.structLayout)) {
        const structLayout = resolveStructLayout(
          symbol.structName || null,
          context.module,
          symbol.structLayout || null
        );
        if (structLayout) {
          return (structLayout.size || 4)
            * getDimensionProduct(getDecayDimensionsForSymbol(symbol));
        }
      }
      return getStrideForAccess(symbol.baseWatType || symbol.watType || 'i32', getDecayDimensionsForSymbol(symbol));
    }
  }

  if (isNonterminal(node, 'postfixExpression')) {
    const accessInfo = getIndexedAccessInfoFromPostfix(node, context);
    const memberAccessPath = getMemberAccessPathFromPostfix(node);
    if (accessInfo && memberAccessPath.length === 0) {
      return getStrideForAccess(accessInfo.watType, accessInfo.resultObjectDimensions.slice(1));
    }

    const primaryExpression = firstNonterminal(node, 'primaryExpression');
    const baseName = getSimpleIdentifierName(primaryExpression);
    if ((accessInfo || baseName) && memberAccessPath.length > 0) {
      const memberAccess = accessInfo
        ? resolveMemberAccessFromAddress(memberAccessPath, accessInfo, context)
        : resolvePostfixMemberAccess(baseName, memberAccessPath, context);
      if (memberAccess) {
        const field = memberAccess.field;
        if (memberAccess.isArray) {
          const dims = (field && Array.isArray(field.arrayDimensions)) ? field.arrayDimensions.slice(1) : [];
          const elementType = ((field ? field.pointerDepth : 0) || 0) > 0 ? 'i32' : ((field ? (field.baseWatType || field.watType) : null) || 'i32');
          return getIndexedStrideForAccess(field, elementType, dims, context);
        }
        if (((field ? field.pointerDepth : 0) || 0) > 0) {
          if ((field.pointerDepth || 0) === 1 && field.structName) {
            const structLayout = resolveStructLayout(
              field.structName,
              context.module,
              field.structLayout || null
            );
            if (structLayout) return structLayout.size || 4;
          }
          return getTypeSize(field.pointerDepth > 1 ? 'i32' : (field.baseWatType || 'i32'));
        }
      }
    }
  }

  return getTypeSize(inferPointerPointeeType(node, context) || 'i32');
}

function compileAdditiveExpression(node, context) {
  const pieces = childNodes(node).filter((child) => child.kind === 'nonterminal' || child.kind === 'terminal');
  const terminals = pieces.filter((piece) => piece.kind === 'terminal');

  if (terminals.length === 0) {
    const nestedChildren = nonterminalChildren(node);
    return nestedChildren.length > 0 ? compileExpression(nestedChildren[0], context, { keepValue: true }) : [];
  }

  let currentType = toWatType(inferExpressionType(pieces[0], context) || 'i32');
  let instructions = coerceInstructionsToType(
    compileExpression(pieces[0], context, { keepValue: true }),
    currentType,
    currentType,
    context
  );
  let currentIsPointer = isPointerLikeNode(pieces[0], context);
  let currentElementSize = currentIsPointer
    ? getPointerElementSize(pieces[0], context)
    : getTypeSize(inferExpressionType(pieces[0], context) || 'i32');

  for (let index = 1; index < pieces.length; index += 2) {
    const operatorNode = pieces[index];
    const rightNode = pieces[index + 1];

    if (!operatorNode || operatorNode.kind !== 'terminal' || !rightNode) {
      continue;
    }

    const operator = operatorNode.value;
    const rightType = toWatType(inferExpressionType(rightNode, context) || 'i32');
    const rightInstructions = coerceInstructionsToType(
      compileExpression(rightNode, context, { keepValue: true }),
      rightType,
      rightType,
      context
    );
    const rightIsPointer = isPointerLikeNode(rightNode, context);

    if (currentIsPointer || rightIsPointer) {
      if (currentIsPointer && rightIsPointer) {
        // Pointer-to-pointer subtraction: (p1 - p2) / element_size
        if (operator === '-') {
          const rightElementSize = getPointerElementSize(rightNode, context);
          // Both pointers should have the same element size for meaningful arithmetic
          if (currentElementSize !== rightElementSize) {
            // Still allow it, just warn conceptually - WAT will do raw address subtraction
          }
          const coercedRight = coerceInstructionsToType(rightInstructions, rightType, 'i32');
          instructions = [
            ...instructions,
            ...coercedRight,
            'i32.sub',
            `i32.const ${currentElementSize}`,
            'i32.div_s'
          ];
          currentIsPointer = false;
          currentType = 'i32';
          continue;
        } else {
          throw CompilationError('Pointer-to-pointer addition is not supported', getNodeName(node));
        }
      }

      if (currentIsPointer) {
        const coercedRight = coerceInstructionsToType(rightInstructions, rightType, 'i32');
        instructions = [
          ...instructions,
          ...coercedRight,
          `i32.const ${currentElementSize}`,
          'i32.mul',
          operator === '-' ? 'i32.sub' : 'i32.add'
        ];
      } else {
        if (operator === '-') {
          throw CompilationError('Integer minus pointer is not supported yet', getNodeName(node));
        }

        const coercedLeft = coerceInstructionsToType(instructions, currentType, 'i32');
        currentElementSize = getPointerElementSize(rightNode, context);
        instructions = [
          ...rightInstructions,
          ...coercedLeft,
          `i32.const ${currentElementSize}`,
          'i32.mul',
          'i32.add'
        ];
      }

      currentIsPointer = true;
      currentType = 'i32';
      continue;
    }

    const commonType = selectCommonWatType(currentType, rightType);
    const typePrefix = commonType === 'i64' ? 'i64' : commonType;
    const opcode = operator === '+' ? `${typePrefix}.add` : `${typePrefix}.sub`;
    const lhsCoerced = coerceInstructionsToType(instructions, currentType, commonType, context);
    const rhsCoerced = coerceInstructionsToType(rightInstructions, rightType, commonType, context);
    instructions = [...lhsCoerced, ...rhsCoerced, opcode];
    currentType = commonType;
    currentElementSize = getTypeSize(rightType);
  }

  return instructions;
}

function getTypedComparisonOpcode(baseOperator, watType = 'i32', useUnsigned = false) {
  const effectiveType = toWatType(watType || 'i32');
  if (baseOperator === 'eq' || baseOperator === 'ne') {
    return `${effectiveType}.${baseOperator}`;
  }
  if (effectiveType === 'i64') {
    return `i64.${baseOperator}_${useUnsigned ? 'u' : 's'}`;
  }
  if (effectiveType === 'f32' || effectiveType === 'f64') {
    return `${effectiveType}.${baseOperator}`;
  }
  return `i32.${baseOperator}_${useUnsigned ? 'u' : 's'}`;
}

function getTypedArithmeticOpcode(baseOperator, watType = 'i32', useUnsigned = false) {
  const effectiveType = toWatType(watType || 'i32');
  if (baseOperator === 'rem') {
    if (effectiveType === 'i64') return `i64.rem_${useUnsigned ? 'u' : 's'}`;
    if (effectiveType === 'i32') return `i32.rem_${useUnsigned ? 'u' : 's'}`;
    throw CompilationError('Modulo is only supported for integer operands');
  }

  if (baseOperator === 'div') {
    if (effectiveType === 'i64') return `i64.div_${useUnsigned ? 'u' : 's'}`;
    if (effectiveType === 'i32') return `i32.div_${useUnsigned ? 'u' : 's'}`;
    return `${effectiveType}.div`;
  }

  if (baseOperator === 'mul' || baseOperator === 'add' || baseOperator === 'sub') {
    return `${effectiveType}.${baseOperator}`;
  }

  throw CompilationError(`Unsupported arithmetic operator '${baseOperator}'`);
}

function lookupOperator(operatorMap, op) {
  if (op === '+') return operatorMap['+'];
  if (op === '-') return operatorMap['-'];
  if (op === '*') return operatorMap['*'];
  if (op === '/') return operatorMap['/'];
  if (op === '%') return operatorMap['%'];
  if (op === '<') return operatorMap['<'];
  if (op === '>') return operatorMap['>'];
  if (op === '<=') return operatorMap['<='];
  if (op === '>=') return operatorMap['>='];
  if (op === '==') return operatorMap['=='];
  if (op === '!=') return operatorMap['!='];
  if (op === '&') return operatorMap['&'];
  if (op === '|') return operatorMap['|'];
  if (op === '^') return operatorMap['^'];
  if (op === '<<') return operatorMap['<<'];
  if (op === '>>') return operatorMap['>>'];
  return null;
}

function compileTypedComparisonExpression(node, context, operatorMap) {
  const pieces = childNodes(node).filter((child) => child.kind === 'nonterminal' || child.kind === 'terminal');
  const terminals = pieces.filter((piece) => piece.kind === 'terminal');

  if (terminals.length === 0) {
    const nestedChildren = nonterminalChildren(node);
    return nestedChildren.length > 0 ? compileExpression(nestedChildren[0], context, { keepValue: true }) : [];
  }

  let currentType = toWatType(inferExpressionType(pieces[0], context) || 'i32');
  let currentUnsigned = inferExpressionUnsignedness(pieces[0], context);
  let instructions = compileExpression(pieces[0], context, { keepValue: true });

  for (let index = 1; index < pieces.length; index += 2) {
    const operatorNode = pieces[index];
    const rightNode = pieces[index + 1];

    if (!operatorNode || operatorNode.kind !== 'terminal' || !rightNode) {
      continue;
    }

    const baseOperator = lookupOperator(operatorMap, operatorNode.value);
    if (!baseOperator) {
      throw CompilationError(`Unsupported operator '${operatorNode.value}'`, getNodeName(node));
    }

    const rightType = toWatType(inferExpressionType(rightNode, context) || 'i32');
    const rightUnsigned = inferExpressionUnsignedness(rightNode, context);
    const commonType = selectCommonWatType(currentType, rightType);
    const rightInstructions = compileExpression(rightNode, context, { keepValue: true });
    const useUnsigned = (commonType === 'i32' || commonType === 'i64')
      && baseOperator !== 'eq'
      && baseOperator !== 'ne'
      && (currentUnsigned || rightUnsigned);

    const lhsCoerced = coerceInstructionsToType(instructions, currentType, commonType, context);
    const rhsCoerced = coerceInstructionsToType(rightInstructions, rightType, commonType, context);
    instructions = [...lhsCoerced, ...rhsCoerced, getTypedComparisonOpcode(baseOperator, commonType, useUnsigned)];

    currentType = 'i32';
    currentUnsigned = false;
  }

  return instructions;
}

function compileTypedArithmeticExpression(node, context, operatorMap) {
  const pieces = childNodes(node).filter((child) => child.kind === 'nonterminal' || child.kind === 'terminal');
  const terminals = pieces.filter((piece) => piece.kind === 'terminal');

  if (terminals.length === 0) {
    const nestedChildren = nonterminalChildren(node);
    return nestedChildren.length > 0 ? compileExpression(nestedChildren[0], context, { keepValue: true }) : [];
  }

  let currentType = toWatType(inferExpressionType(pieces[0], context) || 'i32');
  let currentUnsigned = inferExpressionUnsignedness(pieces[0], context);
  let instructions = compileExpression(pieces[0], context, { keepValue: true });

  for (let index = 1; index < pieces.length; index += 2) {
    const operatorNode = pieces[index];
    const rightNode = pieces[index + 1];

    if (!operatorNode || operatorNode.kind !== 'terminal' || !rightNode) {
      continue;
    }

    const baseOperator = lookupOperator(operatorMap, operatorNode.value);
    if (!baseOperator) {
      throw CompilationError(`Unsupported operator '${operatorNode.value}'`, getNodeName(node));
    }

    const rightType = toWatType(inferExpressionType(rightNode, context) || 'i32');
    const commonType = selectCommonWatType(currentType, rightType);
    const rightInstructions = compileExpression(rightNode, context, { keepValue: true });
    const useUnsigned = currentUnsigned || inferExpressionUnsignedness(rightNode, context);

    const lhsCoerced = coerceInstructionsToType(instructions, currentType, commonType, context);
    const rhsCoerced = coerceInstructionsToType(rightInstructions, rightType, commonType, context);
    instructions = [...lhsCoerced, ...rhsCoerced, getTypedArithmeticOpcode(baseOperator, commonType, useUnsigned)];

    currentType = commonType;
    currentUnsigned = useUnsigned;
  }

  return instructions;
}

function compileBinaryExpression(node, context, operatorMap) {
  const pieces = childNodes(node).filter((child) => child.kind === 'nonterminal' || child.kind === 'terminal');
  const terminals = pieces.filter((piece) => piece.kind === 'terminal');

  if (terminals.length === 0) {
    const nestedChildren = nonterminalChildren(node);
    return nestedChildren.length > 0 ? compileExpression(nestedChildren[0], context, { keepValue: true }) : [];
  }

  let instructions = compileExpression(pieces[0], context, { keepValue: true });

  for (let index = 1; index < pieces.length; index += 2) {
    const operatorNode = pieces[index];
    const rightNode = pieces[index + 1];

    if (!operatorNode || operatorNode.kind !== 'terminal' || !rightNode) {
      continue;
    }

    const opcode = lookupOperator(operatorMap, operatorNode.value);
    if (!opcode) {
      throw CompilationError(`Unsupported operator '${operatorNode.value}'`, getNodeName(node));
    }

    instructions = [
      ...instructions,
      ...compileExpression(rightNode, context, { keepValue: true }),
      opcode
    ];
  }

  return instructions;
}

function compileTerminalExpression(node, context, options = {}) {
  const keepValue = options.keepValue !== false;

  if (node.token === 'IntegerConstant') {
    return [`i32.const ${parseCIntegerLiteral(node.value)}`];
  }

  if (node.token === 'CharacterConstant') {
    return [`i32.const ${parseCCharacterLiteral(node.value)}`];
  }

  if (node.token === 'StringLiteral') {
    return emitStringLiteralAddress(node.value, context);
  }

  if (node.token === 'FloatingConstant') {
    const numericValue = parseCFloatingLiteral(node.value);
    const isF32 = /[fF]$/.test(String(node.value || '').trim());
    return [isF32 ? `f32.const ${numericValue}` : `f64.const ${numericValue}`];
  }

  if (node.token === 'Identifier') {
    if (typeof node.value === 'string' && (node.value.endsWith('++') || node.value.endsWith('--'))) {
      const delta = node.value.endsWith('++') ? 1 : -1;
      const baseName = node.value.slice(0, -2);
      return emitUpdateInstructions(baseName, delta, context, { prefix: false, keepValue });
    }
    const loadInstructions = emitLoadInstruction(node.value, context);
    return Array.isArray(loadInstructions) ? loadInstructions : [loadInstructions];
  }

  return [];
}

function validateDirectFunctionCallArguments(calleeName, fn, argCount, contextNodeName) {
  if (!fn) {
    return;
  }

  const hasPrototypeInfo = !!fn.hasParameterTypeList || !!fn.isVoidParameterList;
  if (!hasPrototypeInfo) {
    return;
  }

  const fixedParamCount = Array.isArray(fn.userParams) ? fn.userParams.length : 0;

  if (fn.isVoidParameterList && argCount > 0) {
    throw CompilationError(`Function '${calleeName}' does not take arguments`, contextNodeName);
  }

  if (fn.isVariadic) {
    if (argCount < fixedParamCount) {
      throw CompilationError(
        `Function '${calleeName}' expects at least ${fixedParamCount} arguments but got ${argCount}`,
        contextNodeName
      );
    }
    return;
  }

  if (argCount !== fixedParamCount) {
    throw CompilationError(
      `Function '${calleeName}' expects ${fixedParamCount} arguments but got ${argCount}`,
      contextNodeName
    );
  }
}

function buildIndirectCallableMetadata(symbol, context) {
  if (!symbol) {
    return null;
  }

  const pointerDepth = symbol.pointerDepth || 0;
  const isFunctionPointerLike = !!symbol.isFunctionDeclaration
    || !!symbol.hasParameterTypeList
    || !!symbol.isVoidParameterList
    || !!symbol.isVariadic
    || (Array.isArray(symbol.params) && symbol.params.length > 0);
  const returnPointerDepth = Math.max(0, pointerDepth - 1);
  const returnsStructByValue = symbol.typeKind === 'struct'
    && isFunctionPointerLike
    && returnPointerDepth === 0;
  const structLayout = returnsStructByValue
    ? resolveStructLayout(symbol.structName || null, context.module, symbol.structLayout || null)
    : null;
  const userParamTypes = Array.isArray(symbol.params)
    ? symbol.params.map((param) => toWatType(param.watType || 'i32'))
    : [];
  const returnsVoid = returnPointerDepth === 0 && String(symbol.cType || '').trim() === 'void';
  const resultType = returnsStructByValue || returnsVoid
    ? null
    : toWatType((returnPointerDepth > 0 || symbol.typeKind === 'struct')
      ? 'i32'
      : (symbol.baseWatType || symbol.watType || 'i32'));

  return {
    sourceName: symbol.sourceName || symbol.name || '<indirect>',
    userParamTypes,
    isVariadic: !!symbol.isVariadic,
    hasParameterTypeList: !!symbol.hasParameterTypeList,
    isVoidParameterList: !!symbol.isVoidParameterList,
    returnsStructByValue,
    structLayout,
    resultType
  };
}

function validateIndirectFunctionCallArguments(callableMetadata, argCount, contextNodeName) {
  if (!callableMetadata) {
    return;
  }

  const hasPrototypeInfo = !!callableMetadata.hasParameterTypeList || !!callableMetadata.isVoidParameterList;
  if (!hasPrototypeInfo) {
    return;
  }

  const fixedParamCount = Array.isArray(callableMetadata.userParamTypes)
    ? callableMetadata.userParamTypes.length
    : 0;
  const hasReliableParamTypes = fixedParamCount > 0
    || !!callableMetadata.isVoidParameterList
    || !!callableMetadata.isVariadic;

  if (!hasReliableParamTypes) {
    return;
  }

  if (callableMetadata.isVoidParameterList && argCount > 0) {
    throw CompilationError('Function pointer target does not take arguments', contextNodeName);
  }

  if (callableMetadata.isVariadic) {
    if (argCount < fixedParamCount) {
      throw CompilationError(
        `Function pointer target expects at least ${fixedParamCount} arguments but got ${argCount}`,
        contextNodeName
      );
    }
    return;
  }

  if (argCount !== fixedParamCount) {
    throw CompilationError(
      `Function pointer target expects ${fixedParamCount} arguments but got ${argCount}`,
      contextNodeName
    );
  }
}

function emitIndirectCallInstructions(options) {
  const {
    calleePointerInstructions,
    callableMetadata,
    argumentsToCompile,
    context,
    keepValue,
    memberAccessPath,
    contextNodeName
  } = options;

  const instructions = [];
  const argNodes = Array.isArray(argumentsToCompile) ? argumentsToCompile : [];
  const callable = callableMetadata || null;

  validateIndirectFunctionCallArguments(callable, argNodes.length, contextNodeName);

  const declaredParamTypes = callable
    ? (Array.isArray(callable.userParamTypes) ? callable.userParamTypes : [])
    : [];
  const hasReliableParamTypes = callable
    ? (declaredParamTypes.length > 0 || !!callable.isVoidParameterList || !!callable.isVariadic)
    : false;
  const userParamTypes = hasReliableParamTypes
    ? declaredParamTypes
    : argNodes.map(() => 'i32');

  if (callable && callable.isVariadic) {
    throw CompilationError('Variadic calls through function pointers are not supported right now', contextNodeName);
  }

  let sretLocal = null;
  let structLayout = null;
  if (callable && callable.returnsStructByValue) {
    structLayout = callable.structLayout;
    const temporary = allocateStructReturnTemporary(context, structLayout);
    sretLocal = temporary.local;
    instructions.push(...temporary.prepare);
  }

  for (let i = 0; i < userParamTypes.length; i += 1) {
    const targetType = userParamTypes[i] || 'i32';
    const argNode = argNodes[i];
    const argType = inferExpressionType(argNode, context) || 'i32';
    const argInstr = compileExpression(argNode, context, { keepValue: true });
    instructions.push(...coerceInstructionsToType(argInstr, argType, targetType, context));
  }

  instructions.push(...calleePointerInstructions);

  const indirectParamTypes = callable && callable.returnsStructByValue
    ? ['i32', ...userParamTypes]
    : userParamTypes;
  const indirectResultType = callable
    ? callable.resultType
    : 'i32';
  const typeIndex = ensureFunctionType(context.module, indirectParamTypes, indirectResultType);
  instructions.push(`call_indirect (type ${typeIndex | 0})`);

  if (callable && callable.returnsStructByValue) {
    if (Array.isArray(memberAccessPath) && memberAccessPath.length > 0) {
      const baseAccessInfo = {
        symbol: {
          structName: structLayout ? (structLayout.name || null) : null,
          structLayout: structLayout || null
        }
      };
      const memberInstructions = compileMemberAccessFromAddress(memberAccessPath, baseAccessInfo, context);
      instructions.push(`local.get ${"$"}${sretLocal.name}`);
      instructions.push(...memberInstructions);
      if (!keepValue) {
        instructions.push('drop');
      }
      return instructions;
    }

    if (keepValue) {
      instructions.push(`local.get ${"$"}${sretLocal.name}`);
    }

    return instructions;
  }

  if (!keepValue && indirectResultType !== null) {
    instructions.push('drop');
  }

  return instructions;
}

function compilePostfixExpression(node, context, keepValue) {
  const primaryExpression = firstNonterminal(node, 'primaryExpression');
  const postfixSuffixes = nonterminalChildren(node, 'postfixSuffix');
  const allCallSuffixes = postfixSuffixes.filter((suffix) => !!firstTerminal(suffix, 'TOKEN__28_'));
  const callSuffix = allCallSuffixes[0] || null;
  const chainedCallSuffixes = allCallSuffixes.slice(1);
  const postfixChildren = [];
  for (let i = 0; i < postfixSuffixes.length; i++) {
    const chs = childNodes(postfixSuffixes[i]);
    for (let j = 0; j < chs.length; j++) postfixChildren.push(chs[j]);
  }
  const postfixOperator = postfixChildren
    .find((child) => child.kind === 'terminal' && ['TOKEN__2B__2B_', 'TOKEN__2D__2D_'].includes(child.token));
  const argumentList = callSuffix ? findFirstNonterminal(callSuffix, 'argumentExpressionList') : null;
  const argumentsToCompile = argumentList ? nonterminalChildren(argumentList, 'assignmentExpression') : [];
  const firstCallSuffixIndex = postfixSuffixes.findIndex((suffix) => !!firstTerminal(suffix, 'TOKEN__28_'));
  const firstMemberSuffixIndex = postfixSuffixes.findIndex((suffix) => !!firstTerminal(suffix, 'TOKEN__2E_') || !!firstTerminal(suffix, 'TOKEN__2D__3E_'));
  const memberAccessAfterCall = firstCallSuffixIndex >= 0
    && firstMemberSuffixIndex >= 0
    && firstCallSuffixIndex < firstMemberSuffixIndex;

  // Helper: apply a chained call suffix `(args)` to a fn ptr already on the stack.
  // Saves the fn ptr to a temp local, compiles the args, then does call_indirect.
  const applyChainedCallSuffix = (currentInstructions, suffix) => {
    const chainedArgList = findFirstNonterminal(suffix, 'argumentExpressionList');
    const chainedArgs = chainedArgList ? nonterminalChildren(chainedArgList, 'assignmentExpression') : [];
    const tmpLocal = ensureInternalLocal(context, '__chained_fn_ptr', 'i32');
    const result = [...currentInstructions, `local.set ${"$"}${tmpLocal.name}`];
    for (const argNode of chainedArgs) {
      result.push(...compileExpression(argNode, context, { keepValue: true }));
    }
    result.push(`local.get ${"$"}${tmpLocal.name}`);
    const typeIndex = ensureFunctionType(
      context.module,
      chainedArgs.map(() => 'i32'),
      'i32'
    );
    result.push(`call_indirect (type ${typeIndex | 0})`);
    return result;
  };

  if (postfixSuffixes.length === 0) {
    return primaryExpression ? compileExpression(primaryExpression, context, { keepValue }) : [];
  }

  // Check for member access path (.field or ->field)
  const memberAccessPath = getMemberAccessPathFromPostfix(node);
  const memberAccessPathBeforeCall = getMemberAccessPathBeforeFirstCall(node);
  const memberAccessPathAfterCall = getMemberAccessPathAfterFirstCall(node);
  
  // Handle indexing followed by possible member access
  const accessInfo = getIndexedAccessInfoFromPostfix(node, context);
  if (accessInfo) {
    if (postfixOperator) {
      if (accessInfo.resultIsAddress) {
        throw CompilationError('Postfix increment/decrement requires a scalar indexed target', getNodeName(node));
      }
      const delta = postfixOperator.token === 'TOKEN__2B__2B_' ? 1 : -1;
      return emitUpdateLValueInstructions({
        kind: 'indirect',
        addressInstructions: accessInfo.addressInstructions,
        watType: accessInfo.watType
      }, delta, context, { prefix: false, keepValue });
    }

    let instructions = [...accessInfo.addressInstructions];
    
    if (callSuffix) {
      if (!accessInfo.resultIsAddress) {
        instructions.push(getLoadOpcodeForType(accessInfo.watType));
      }

      const callableMetadata = buildIndirectCallableMetadata(accessInfo.symbol, context);
      if (callableMetadata && callableMetadata.returnsStructByValue) {
        return emitIndirectCallInstructions({
          calleePointerInstructions: instructions,
          callableMetadata,
          argumentsToCompile,
          context,
          keepValue,
          memberAccessPath: memberAccessPathAfterCall,
          contextNodeName: getNodeName(node)
        });
      }

      const callInstructions = [];
      for (const argumentNode of argumentsToCompile) {
        callInstructions.push(...compileExpression(argumentNode, context, { keepValue: true }));
      }

      const indirectResultType = callableMetadata
        ? callableMetadata.resultType
        : 'i32';
      const typeIndex = ensureFunctionType(
        context.module,
        argumentsToCompile.map(() => 'i32'),
        indirectResultType
      );

      callInstructions.push(...instructions);
      callInstructions.push(`call_indirect (type ${typeIndex | 0})`);

      if (!keepValue && indirectResultType !== null) {
        callInstructions.push('drop');
      }

      return callInstructions;
    }

    // If we have member access after indexing, handle it
    if (memberAccessPath.length > 0) {
      // After indexing, we have an address on the stack pointing to an element
      // Now apply member access to that address
      instructions = instructions.concat(
        compileMemberAccessFromAddress(memberAccessPath, accessInfo, context)
      );

      if (!keepValue) {
        instructions.push('drop');
      }
      return instructions;
    }
    
    // Struct expressions carry their complete object's address, like subarrays.
    if (getIndexedStructValueLayout(accessInfo, context)) return instructions;

    // No member access, just return indexed access result
    if (accessInfo.resultIsAddress) {
      return instructions;
    }

    return [
      ...instructions,
      getLoadOpcodeForType(accessInfo.watType)
    ];
  }

  const indexExpressions = getIndexExpressionsFromPostfix(node);
  if (indexExpressions.length > 0) {
    throw CompilationError('Only simple array/pointer indexing is supported right now', getNodeName(node));
  }

  // Direct member access (no indexing) on primary expression
  if (memberAccessPath.length > 0 && !memberAccessAfterCall) {
    const calleeMemberPath = callSuffix ? memberAccessPathBeforeCall : memberAccessPath;
    const baseName = getSimpleIdentifierName(primaryExpression);
    if (baseName) {
      const memberAccess = resolvePostfixMemberAccess(baseName, calleeMemberPath, context);
      if (memberAccess) {
        if (postfixOperator) {
          if (memberAccess.isStruct || memberAccess.isArray) {
            throw CompilationError('Postfix increment/decrement requires a scalar struct member', getNodeName(node));
          }
          const delta = postfixOperator.token === 'TOKEN__2B__2B_' ? 1 : -1;
          return emitUpdateLValueInstructions({
            kind: 'indirect',
            addressInstructions: memberAccess.addressInstructions,
            readOnly: memberAccess.readOnly,
            watType: memberAccess.watType || 'i32'
          }, delta, context, { prefix: false, keepValue });
        }

        if (callSuffix) {
          const pointerInstructions = [
            ...memberAccess.addressInstructions,
            getLoadOpcodeForType(memberAccess.watType || 'i32')
          ];
          const callableMetadata = buildIndirectCallableMetadata(memberAccess.field || null, context);
          return emitIndirectCallInstructions({
            calleePointerInstructions: pointerInstructions,
            callableMetadata,
            argumentsToCompile,
            context,
            keepValue,
            memberAccessPath: memberAccessPathAfterCall,
            contextNodeName: getNodeName(node)
          });
        }

        if (!keepValue) {
          return memberAccess.addressInstructions.concat('drop');
        }
        if (memberAccess.isStruct || memberAccess.isArray) {
          return memberAccess.addressInstructions;
        }
        return memberAccess.addressInstructions.concat(getLoadOpcodeForType(memberAccess.watType || 'i32'));
      }
    }

    const memberAccess = resolvePostfixMemberAccessFromPrimaryExpression(
      primaryExpression,
      callSuffix ? memberAccessPathBeforeCall : memberAccessPath,
      context
    );
    if (memberAccess) {
      if (!keepValue) {
        return memberAccess.addressInstructions.concat('drop');
      }
      if (memberAccess.isStruct || memberAccess.isArray) {
        return memberAccess.addressInstructions;
      }
      return memberAccess.addressInstructions.concat(getLoadOpcodeForType(memberAccess.watType || 'i32'));
    }
  }

  if (postfixOperator) {
    const derefOperand = getDereferencedOperandFromPrimaryExpression(primaryExpression);
    if (derefOperand) {
      const delta = postfixOperator.token === 'TOKEN__2B__2B_' ? 1 : -1;
      const pointeeType = inferPointerPointeeType(derefOperand, context) || 'i32';
      return emitUpdateLValueInstructions({
        kind: 'indirect',
        addressInstructions: compileExpression(derefOperand, context, { keepValue: true }),
        watType: pointeeType
      }, delta, context, { prefix: false, keepValue });
    }
  }

  if (postfixOperator) {
    const delta = postfixOperator.token === 'TOKEN__2B__2B_' ? 1 : -1;
    try {
      const lvalue = resolveLValue(primaryExpression || node, context);
      return emitUpdateLValueInstructions(lvalue, delta, context, { prefix: false, keepValue });
    } catch (error) {
      const targetName = extractIdentifierFromNode(primaryExpression);
      if (targetName) {
        return emitUpdateInstructions(targetName, delta, context, { prefix: false, keepValue });
      }
      throw error;
    }
  }

  const calleeName = extractIdentifierFromNode(primaryExpression);
  if (!calleeName) {
    throw CompilationError('Only named function calls are supported right now', getNodeName(node));
  }

  const instructions = [];
  // Fixed signatures for non-variadic stdio functions (fopen, fwrite, etc.)
  const fixedStdIoHostSignatures = {
    __malloc: { paramTypes: ['i32'], resultType: 'i32' },
    __free: { paramTypes: ['i32'], resultType: null },
    strlen: { paramTypes: ['i32'], resultType: 'i32' },
    strcmp: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strncmp: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    strcpy: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strncpy: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    strcat: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strncat: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    strstr: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strchr: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strrchr: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strspn: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strcspn: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    strtok: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    memcmp: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    memcpy: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    memmove: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    memset: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    memchr: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    fopen: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    freopen: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    fclose: { paramTypes: ['i32'], resultType: 'i32' },
    fflush: { paramTypes: ['i32'], resultType: 'i32' },
    fread: { paramTypes: ['i32', 'i32', 'i32', 'i32'], resultType: 'i32' },
    fwrite: { paramTypes: ['i32', 'i32', 'i32', 'i32'], resultType: 'i32' },
    fseek: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    ftell: { paramTypes: ['i32'], resultType: 'i32' },
    fgetpos: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    fsetpos: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    rewind: { paramTypes: ['i32'], resultType: null },
    clearerr: { paramTypes: ['i32'], resultType: null },
    feof: { paramTypes: ['i32'], resultType: 'i32' },
    ferror: { paramTypes: ['i32'], resultType: 'i32' },
    remove: { paramTypes: ['i32'], resultType: 'i32' },
    rename: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    fgetc: { paramTypes: ['i32'], resultType: 'i32' },
    fgets: { paramTypes: ['i32', 'i32', 'i32'], resultType: 'i32' },
    fputc: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    fputs: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    getc: { paramTypes: ['i32'], resultType: 'i32' },
    getchar: { paramTypes: [], resultType: 'i32' },
    putc: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    putchar: { paramTypes: ['i32'], resultType: 'i32' },
    puts: { paramTypes: ['i32'], resultType: 'i32' },
    ungetc: { paramTypes: ['i32', 'i32'], resultType: 'i32' }
  };
  // ctype.h — all functions take one int, return int; come from ctype.wasm linked lib
  const ctypeHostSignatures = {
    isalnum:  { paramTypes: ['i32'], resultType: 'i32' },
    isalpha:  { paramTypes: ['i32'], resultType: 'i32' },
    iscntrl:  { paramTypes: ['i32'], resultType: 'i32' },
    isdigit:  { paramTypes: ['i32'], resultType: 'i32' },
    isgraph:  { paramTypes: ['i32'], resultType: 'i32' },
    islower:  { paramTypes: ['i32'], resultType: 'i32' },
    isprint:  { paramTypes: ['i32'], resultType: 'i32' },
    ispunct:  { paramTypes: ['i32'], resultType: 'i32' },
    isspace:  { paramTypes: ['i32'], resultType: 'i32' },
    isupper:  { paramTypes: ['i32'], resultType: 'i32' },
    isxdigit: { paramTypes: ['i32'], resultType: 'i32' },
    tolower:  { paramTypes: ['i32'], resultType: 'i32' },
    toupper:  { paramTypes: ['i32'], resultType: 'i32' }
  };
  const timeLocaleHostSignatures = {
    time: { paramTypes: ['i32'], resultType: 'i32' },
    clock: { paramTypes: [], resultType: 'i32' },
    difftime: { paramTypes: ['i32', 'i32'], resultType: 'f64' },
    localtime: { paramTypes: ['i32'], resultType: 'i32' },
    gmtime: { paramTypes: ['i32'], resultType: 'i32' },
    mktime: { paramTypes: ['i32'], resultType: 'i32' },
    asctime: { paramTypes: ['i32'], resultType: 'i32' },
    ctime: { paramTypes: ['i32'], resultType: 'i32' },
    strftime: { paramTypes: ['i32', 'i32', 'i32', 'i32'], resultType: 'i32' },
    setlocale: { paramTypes: ['i32', 'i32'], resultType: 'i32' },
    localeconv: { paramTypes: [], resultType: 'i32' }
  };
  const setjmpHostSignatures = {
    setjmp: { paramTypes: ['i32'], resultType: 'i32', field: '_setjmp_capture_js' },
    longjmp: { paramTypes: ['i32', 'i32'], resultType: 'i32', field: '_longjmp_unwind_js' }
  };
  const variadicStdIoHostSignatures = {
    printf: { arity: 8, paramType: 'f64', resultType: 'i32' },
    fprintf: { arity: 9, paramType: 'f64', resultType: 'i32' },
    sprintf: { arity: 9, paramType: 'f64', resultType: 'i32' },
    vprintf: { arity: 2, paramType: 'f64', resultType: 'i32' },
    vsprintf: { arity: 3, paramType: 'f64', resultType: 'i32' },
    scanf: { arity: 8, paramType: 'i32', resultType: 'i32' },
    fscanf: { arity: 9, paramType: 'i32', resultType: 'i32' },
    sscanf: { arity: 9, paramType: 'i32', resultType: 'i32' }
  };

  // Handle host imports:
  //   1. Functions declared with the '__object__method' naming convention
  //      (registered by registerHostExternImport during module building).
  //   2. Legacy stdio variadic special-cases mapped to fixed f64 arity.
  //   3. Fixed-signature stdio non-variadic functions (fopen, fwrite, etc.)
  //   4. ctype.h functions (isalpha, isdigit, etc.) linked from ctype.wasm
  //
  // All handled here, BEFORE the generic args loop, so that arguments
  // can be coerced to the required WAT types before the call is emitted.
  {
    const hostFn = context.module.functionsByName.get(calleeName);
    const isNamedHostImport = !!(hostFn && hostFn.isHostImport);
    const variadicStdIoHost = variadicStdIoHostSignatures[calleeName] || null;
    const fixedStdIoHost = fixedStdIoHostSignatures[calleeName] || null;
    const ctypeHost = ctypeHostSignatures[calleeName] || null;
    const timeLocaleHost = timeLocaleHostSignatures[calleeName] || null;
    const setjmpHost = setjmpHostSignatures[calleeName] || null;
    const isVariadicStdIoHost = !!variadicStdIoHost;
    const isFixedStdIoHost = !!fixedStdIoHost;
    const isCtypeHost = !!ctypeHost;
    const isTimeLocaleHost = !!timeLocaleHost;
    const isSetjmpHost = !!setjmpHost;

    const hasGuestDefinition = hostFn && !hostFn.declaredOnly && !hostFn.isHostImport;
    if (!hasGuestDefinition && (isNamedHostImport || isVariadicStdIoHost || isFixedStdIoHost || isCtypeHost || isTimeLocaleHost || isSetjmpHost)) {
      let importDef;

      if (isVariadicStdIoHost) {
        // Variadic stdio hosts use fixed import arity/signatures so WAT can
        // coerce each argument deterministically before emitting the call.
        const hostArity = variadicStdIoHost.arity;
        const hostParamType = variadicStdIoHost.paramType || 'i32';
        const hostParamTypes = [];
        for (let hi = 0; hi < hostArity; hi += 1) hostParamTypes.push(hostParamType);
        importDef = ensureImportedFunction(context.module, {
          sourceName: calleeName,
          internalName: `imp_${sanitizeIdentifier(calleeName)}`,
          module: 'env',
          field: calleeName,
          paramTypes: hostParamTypes,
          resultType: variadicStdIoHost.resultType || 'i32'
        });
      } else if (isFixedStdIoHost) {
        importDef = ensureImportedFunction(context.module, {
          sourceName: calleeName,
          internalName: `imp_${sanitizeIdentifier(calleeName)}`,
          module: 'env',
          field: fixedStdIoHost.field || calleeName,
          paramTypes: fixedStdIoHost.paramTypes,
          resultType: fixedStdIoHost.resultType
        });
      } else if (isCtypeHost) {
        importDef = ensureImportedFunction(context.module, {
          sourceName: calleeName,
          internalName: `imp_${sanitizeIdentifier(calleeName)}`,
          module: 'env',
          field: calleeName,
          paramTypes: ctypeHost.paramTypes,
          resultType: ctypeHost.resultType
        });
      } else if (isTimeLocaleHost) {
        importDef = ensureImportedFunction(context.module, {
          sourceName: calleeName,
          internalName: `imp_${sanitizeIdentifier(calleeName)}`,
          module: 'env',
          field: calleeName,
          paramTypes: timeLocaleHost.paramTypes,
          resultType: timeLocaleHost.resultType
        });
      } else if (isSetjmpHost) {
        importDef = ensureImportedFunction(context.module, {
          sourceName: calleeName,
          internalName: `imp_${sanitizeIdentifier(calleeName)}`,
          module: 'env',
          field: setjmpHost.field || calleeName,
          paramTypes: setjmpHost.paramTypes,
          resultType: setjmpHost.resultType
        });
      } else {
        importDef = hostFn.importDef;
      }

      const paramTypes = importDef.paramTypes || [];
      const arity = isVariadicStdIoHost ? (variadicStdIoHost.arity || 0) : paramTypes.length;

      for (let i = 0; i < arity; i += 1) {
        const targetType = paramTypes[i] || (isVariadicStdIoHost ? (variadicStdIoHost.paramType || 'i32') : 'i32');
        if (i < argumentsToCompile.length) {
          const argNode = argumentsToCompile[i];
          const argType = inferExpressionType(argNode, context) || 'i32';
          const argInstr = compileExpression(argNode, context, { keepValue: true });
          instructions.push(...coerceInstructionsToType(argInstr, argType, targetType, context));
        } else {
          instructions.push(`${targetType}.const 0`);
        }
      }

      instructions.push(`call ${"$"}${importDef.internalName}`);

      if (keepValue && importDef.resultType === null) {
        instructions.push('i32.const 0');
      }

      if (!keepValue && importDef.resultType !== null) {
        instructions.push('drop');
      }

      return instructions;
    }
  }

  const fn = context.module.functionsByName.get(calleeName) || null;

  validateDirectFunctionCallArguments(calleeName, fn, argumentsToCompile.length, getNodeName(node));

  if (fn && fn.isVariadic) {
    const paramTypes = Array.isArray(fn.params) ? fn.params.map((param) => toWatType(param.watType || 'i32')) : [];
    const fixedParamCount = Math.max(0, paramTypes.length - 1); // last param is __maiac_va_base
    const fixedArgumentNodes = argumentsToCompile.slice(0, fixedParamCount);
    const variadicArgumentNodes = argumentsToCompile.slice(fixedParamCount);

    for (let i = 0; i < fixedParamCount; i += 1) {
      const targetType = paramTypes[i] || 'i32';
      const argNode = fixedArgumentNodes[i];
      const argType = inferExpressionType(argNode, context) || 'i32';
      const argInstr = compileExpression(argNode, context, { keepValue: true });
      instructions.push(...coerceInstructionsToType(argInstr, argType, targetType, context));
    }

    if (variadicArgumentNodes.length === 0) {
      instructions.push('i32.const 0');
      instructions.push(`call ${"$"}${sanitizeIdentifier(calleeName)}`);
      if (!keepValue && fn.resultType !== null) {
        instructions.push('drop');
      } else if (keepValue && fn.resultType === null) {
        instructions.push('i32.const 0');
      }
      return instructions;
    }

    context.module.usesLinearMemory = true;

    const savedSpLocal = ensureInternalLocal(context, '__maiac_va_sp_save', 'i32');
    const baseLocal = ensureInternalLocal(context, '__maiac_va_base_tmp', 'i32');

    const packedArgs = [];
    let packedSize = 0;
    for (const argNode of variadicArgumentNodes) {
      const inferred = inferExpressionType(argNode, context) || 'i32';
      const storeType = (inferred === 'f32' || inferred === 'f64') ? 'f64' : 'i32';
      const slotSize = storeType === 'f64' ? 8 : 4;
      packedArgs.push({ node: argNode, sourceType: inferred, storeType, offset: packedSize });
      packedSize += slotSize;
    }

    instructions.push(
      'global.get $__stack_ptr',
      `local.set ${"$"}${savedSpLocal.name}`,
      'global.get $__stack_ptr',
      `i32.const ${packedSize}`,
      'i32.add',
      'global.set $__stack_ptr',
      `local.get ${"$"}${savedSpLocal.name}`,
      `local.set ${"$"}${baseLocal.name}`
    );

    for (const packed of packedArgs) {
      const valueInstructions = compileExpression(packed.node, context, { keepValue: true });
      instructions.push(
        `local.get ${"$"}${baseLocal.name}`,
        `i32.const ${packed.offset}`,
        'i32.add',
        ...coerceInstructionsToType(valueInstructions, packed.sourceType, packed.storeType, context),
        packed.storeType === 'f64' ? 'f64.store' : 'i32.store'
      );
    }

    instructions.push(`local.get ${"$"}${baseLocal.name}`);
    instructions.push(`call ${"$"}${sanitizeIdentifier(calleeName)}`);
    instructions.push(`local.get ${"$"}${savedSpLocal.name}`, 'global.set $__stack_ptr');

    if (!keepValue && fn.resultType !== null) {
      instructions.push('drop');
    } else if (keepValue && fn.resultType === null) {
      instructions.push('i32.const 0');
    }

    return instructions;
  }

  if (fn && fn.returnsStructByValue) {
    const structLayout = resolveStructLayout(
      (fn.structReturnLayout && fn.structReturnLayout.name) || null,
      context.module,
      fn.structReturnLayout || null
    );
    const temporary = allocateStructReturnTemporary(context, structLayout);
    const sretLocal = temporary.local;
    instructions.push(...temporary.prepare);

    const userParamTypes = Array.isArray(fn.userParams)
      ? fn.userParams.map((param) => toWatType(param.watType || 'i32'))
      : [];

    for (let i = 0; i < userParamTypes.length; i += 1) {
      const targetType = userParamTypes[i] || 'i32';
      const argNode = argumentsToCompile[i];
      const argType = inferExpressionType(argNode, context) || 'i32';
      const argInstr = compileExpression(argNode, context, { keepValue: true });
      instructions.push(...coerceInstructionsToType(argInstr, argType, targetType, context));
    }

    instructions.push(`call ${"$"}${sanitizeIdentifier(calleeName)}`);

    if (memberAccessPath.length > 0) {
      const baseAccessInfo = {
        symbol: {
          structName: fn.structReturnLayout ? (fn.structReturnLayout.name || null) : null,
          structLayout: fn.structReturnLayout || null
        }
      };
      const memberInstructions = compileMemberAccessFromAddress(memberAccessPath, baseAccessInfo, context);
      instructions.push(`local.get ${"$"}${sretLocal.name}`);
      instructions.push(...memberInstructions);
      if (!keepValue) {
        instructions.push('drop');
      }
      return instructions;
    }

    if (keepValue) {
      instructions.push(`local.get ${"$"}${sretLocal.name}`);
    }

    return instructions;
  }

  if (fn && !fn.isVariadic) {
    const paramTypes = Array.isArray(fn.params)
      ? fn.params.map((param) => toWatType(param.watType || 'i32'))
      : [];

    const fixedParamCount = paramTypes.length;

    for (let i = 0; i < fixedParamCount; i += 1) {
      const targetType = paramTypes[i] || 'i32';
      const argNode = argumentsToCompile[i];
      const argType = inferExpressionType(argNode, context) || 'i32';
      const argInstr = compileExpression(argNode, context, { keepValue: true });
      instructions.push(...coerceInstructionsToType(argInstr, argType, targetType, context));
    }
  } else if (fn) {
    for (const argumentNode of argumentsToCompile) {
      instructions.push(...compileExpression(argumentNode, context, { keepValue: true }));
    }
  }

  if (!fn) {
    const calleeSymbol = resolveSymbol(calleeName, context);
    const calleeIndexExpressions = getIndexExpressionsFromPostfix(node);
    const nestedCalleePostfix = primaryExpression ? findFirstNonterminal(primaryExpression, 'postfixExpression') : null;
    const nestedIndexedCallee = nestedCalleePostfix ? getIndexedAccessInfoFromPostfix(nestedCalleePostfix, context) : null;

    if (nestedIndexedCallee && !nestedIndexedCallee.resultIsAddress) {
      const pointerInstructions = [
        ...nestedIndexedCallee.addressInstructions,
        getLoadOpcodeForType(nestedIndexedCallee.watType || 'i32')
      ];
      const callableMetadata = buildIndirectCallableMetadata(nestedIndexedCallee.symbol || null, context);
      return instructions.concat(emitIndirectCallInstructions({
        calleePointerInstructions: pointerInstructions,
        callableMetadata,
        argumentsToCompile,
        context,
        keepValue,
        memberAccessPath: memberAccessPathAfterCall,
        contextNodeName: getNodeName(node)
      }));
    }

    if (calleeSymbol && calleeIndexExpressions.length > 0 && (calleeSymbol.isArray || calleeSymbol.declaredAsArray)) {
      const indexedCallee = getIndexedAccessInfo(calleeName, calleeIndexExpressions, context);
      const pointerInstructions = [
        ...indexedCallee.addressInstructions,
        getLoadOpcodeForType(indexedCallee.watType || 'i32')
      ];
      const callableMetadata = buildIndirectCallableMetadata(indexedCallee.symbol || null, context);
      return instructions.concat(emitIndirectCallInstructions({
        calleePointerInstructions: pointerInstructions,
        callableMetadata,
        argumentsToCompile,
        context,
        keepValue,
        memberAccessPath: memberAccessPathAfterCall,
        contextNodeName: getNodeName(node)
      }));
    }

    const calleeIsFunctionPointerLike = !!(
      calleeSymbol
      && (calleeSymbol.watType || 'i32') === 'i32'
      && (
        // Canonical pointer metadata
        (calleeSymbol.pointerDepth || 0) > 0
        // Function-pointer declarators may be tagged as isFunctionDeclaration
        // in local declarations (e.g., int (*fn)(int,int);), but are still
        // frame-backed values that should lower to call_indirect.
        || (calleeSymbol.hasStackOffset && calleeSymbol.isFunctionDeclaration)
        // Keep compatibility with declarators that carry parameter metadata.
        || (Array.isArray(calleeSymbol.params) && (calleeSymbol.params.length > 0 || calleeSymbol.isVariadic))
      )
    );

    if (!calleeSymbol || !calleeIsFunctionPointerLike) {
      for (const argumentNode of argumentsToCompile) {
        instructions.push(...compileExpression(argumentNode, context, { keepValue: true }));
        instructions.push('drop');
      }
      if (keepValue) {
        instructions.push('i32.const 0');
      }
      return instructions;
    }

    const pointerInstructions = compileExpression(primaryExpression, context, { keepValue: true });
    const callableMetadata = buildIndirectCallableMetadata(calleeSymbol, context);
    return instructions.concat(emitIndirectCallInstructions({
      calleePointerInstructions: pointerInstructions,
      callableMetadata,
      argumentsToCompile,
      context,
      keepValue,
      memberAccessPath: memberAccessPathAfterCall,
      contextNodeName: getNodeName(node)
    }));
  }

  instructions.push(`call ${"$"}${sanitizeIdentifier(calleeName)}`);

  if (memberAccessAfterCall && fn.returnPointerDepth === 1) {
    const access = resolveMemberAccessFromAddress(memberAccessPathAfterCall, {
      symbol: { structLayout: fn.structReturnLayout }, baseIsPointerValue: true
    }, context);
    instructions.push(...access.addressInstructions);
    if (!access.isStruct && !access.isArray) {
      instructions.push(getLoadOpcodeForType(access.watType));
    }
    if (!keepValue) instructions.push('drop');
    return instructions;
  }

  // Apply any chained call suffixes: e.g., getOp()(3,4) where getOp() returns a fn ptr.
  if (chainedCallSuffixes.length > 0) {
    let chained = instructions;
    for (const suffix of chainedCallSuffixes) {
      chained = applyChainedCallSuffix(chained, suffix);
    }
    if (!keepValue) {
      chained.push('drop');
    }
    return chained;
  }

  if (!keepValue && fn.resultType !== null) {
    instructions.push('drop');
  } else if (keepValue && fn.resultType === null) {
    instructions.push('i32.const 0');
  }

  return instructions;
}

function extractIdentifierFromNode(node) {
  const identifier = findFirstTerminal(node, 'Identifier');
  return identifier ? identifier.value : null;
}

function resolveSymbol(name, context) {
  if (name === 'this') {
    const receiverParamNames = ['self', '__self', 'this'];

    for (const paramName of receiverParamNames) {
      const directParam = context.params.get(paramName);
      if (directParam) {
        return directParam;
      }
    }

    for (const [paramName, paramSymbol] of context.params.entries()) {
      if (/^(?:self|this)$/i.test(String(paramName || ''))) {
        return paramSymbol;
      }
    }

    for (const [, paramSymbol] of context.params.entries()) {
      if (paramSymbol && (paramSymbol.pointerDepth || 0) > 0) {
        return paramSymbol;
      }
    }
  }

  return context.locals.get(name)
    || context.params.get(name)
    || context.module.globalsByName.get(name)
    || null;
}

function getLoadOpcodeForType(watType) {
  if (!watType) watType = 'i32';
  const __sw_7578 = watType;
  if (__sw_7578 === 'i64') {
       return 'i64.load';
  }
  else if (__sw_7578 === 'f32') {
       return 'f32.load';
  }
  else if (__sw_7578 === 'f64') {
       return 'f64.load';
  }
  else if (__sw_7578 === 'i8') {
        return 'i32.load8_u';
  }
  else {
          return 'i32.load';
  }
}

function getStoreOpcodeForType(watType) {
  if (!watType) watType = 'i32';
  const __sw_7588 = watType;
  if (__sw_7588 === 'i64') {
       return 'i64.store';
  }
  else if (__sw_7588 === 'f32') {
       return 'f32.store';
  }
  else if (__sw_7588 === 'f64') {
       return 'f64.store';
  }
  else if (__sw_7588 === 'i8') {
        return 'i32.store8';
  }
  else {
          return 'i32.store';
  }
}

function isRuntimeInternalGlobalName(name) {
  return ['__stack_ptr', '__frame_ptr'].includes(String(name || ''));
}

function isGlobalSymbol(symbol, context) {
  if (!symbol || !context || !context.module || !context.module.globalsByName) {
    return false;
  }

  if (symbol.staticStorageBacking) {
    const staticBacking = context.module.globalsByName.get(symbol.staticStorageBacking.sourceName);
    return staticBacking === symbol.staticStorageBacking;
  }

  const candidate = context.module.globalsByName.get(symbol.sourceName);
  return candidate === symbol;
}

function parseNumericGlobalInitializerValue(initExpression, watType) {
  const text = String(initExpression || '').trim();
  if (!text || text.charCodeAt(0) !== 40 || text.charCodeAt(text.length - 1) !== 41) {
    return null;
  }
  const constIdx = text.indexOf('.const ');
  if (constIdx <= 0) {
    return null;
  }
  const literalType = text.slice(1, constIdx).trim();
  const rawValue = text.slice(constIdx + 7, text.length - 1).trim();
  const numericValue = maiacParseFloat(rawValue);
  if (!maiacIsFinite(numericValue)) {
    return null;
  }

  if (watType === 'i64' || literalType === 'i64') {
    return maiacTrunc(numericValue);
  }

  if (watType === 'f32' || watType === 'f64' || literalType === 'f32' || literalType === 'f64') {
    return numericValue;
  }

  return maiacTrunc(numericValue);
}

function encodeScalarInitializerBytes(value, watType) {
  return maiacEncodeScalarBytes(value, watType || 'i32');
}

function staticAggWriteScalar(ctx, type, value, at) {
  const encoded = encodeScalarInitializerBytes(value, getStorageTypeForSymbol(type));
  for (let index = 0; index < encoded.length; ++index) ctx.bytes[at + index] = encoded[index];
}

function staticAggScalarValue(ctx, node, type) {
  const terminals = findAll(node, (part) => part.kind === 'terminal');
  if ((type.pointerDepth || 0) > 0) {
    if (terminals.length === 1 && terminals[0].token === 'StringLiteral')
      return registerStringLiteral(terminals[0].value, ctx.moduleModel).offset;
    const addressOf = terminals.length === 2 && terminals[0].value === '&';
    const identifier = addressOf ? terminals[1] : terminals[0];
    if ((terminals.length === 1 || addressOf) && identifier && identifier.token === 'Identifier') {
      const symbol = ctx.moduleModel.globalsByName.get(identifier.value);
      if (symbol && (addressOf || symbol.isArray)) return ensureGlobalMemorySlot(symbol, ctx.moduleModel);
      const fn = ctx.moduleModel.functionTableByName && ctx.moduleModel.functionTableByName.get(identifier.value);
      if (fn) return fn.tableIndex;
    }
  }
  if (terminals.some((part) => part.token === 'TOKEN_sizeof')
      || findAll(node, (part) => isNonterminal(part, 'postfixSuffix')).length)
    throw CompilationError('Unsupported static initializer expression', ctx.target.sourceName);
  const floating = terminals.find((part) => part.token === 'FloatingConstant');
  if (floating && terminals.every((part) => part === floating || ['+', '-'].includes(part.value)))
    return (terminals[0].value === '-' ? -1 : 1) * parseCFloatingLiteral(floating.value);
  return evaluateConstantExpression(node, ctx.moduleModel.enumValues);
}

function staticAggChildren(ctx, type) {
  if (type.isArray) {
    const element = getArrayElementDescriptor(type);
    const stride = getSymbolSize(element);
    const list = [];
    for (let idx = 0; idx < type.arrayLength; idx++) {
      list.push({ type: element, offset: idx * stride });
    }
    return list;
  }
  if (type.isStruct) {
    const layout = resolveStructLayout(type.structName || null, ctx.moduleModel, type.structLayout || null);
    if (!layout) throw CompilationError('Unknown static aggregate layout', ctx.target.sourceName);
    const list = [];
    for (let i = 0; i < layout.fields.length; i++) {
      const fld = layout.fields[i];
      list.push({ type: fld, offset: fld.offset });
    }
    return list;
  }
  return null;
}

function staticAggConsume(ctx, type, entries, state, at) {
  const fields = staticAggChildren(ctx, type);
  if (!fields) {
    if (state.index < entries.length) {
      const node = entries[state.index];
      state.index = state.index + 1;
      const list = firstNonterminal(node, 'initializerList');
      if (list) staticAggWrite(ctx, type, node, at);
      else staticAggWriteScalar(ctx, type, staticAggScalarValue(ctx, node, type), at);
    }
    return;
  }
  for (const field of fields) {
    if (state.index >= entries.length) break;
    const node = entries[state.index];
    const string = field.type.isArray && getStringLiteralInitializerValues(node);
    if (firstNonterminal(node, 'initializerList') || string) {
      state.index = state.index + 1;
      staticAggWrite(ctx, field.type, node, at + field.offset);
    } else staticAggConsume(ctx, field.type, entries, state, at + field.offset);
  }
}

function staticAggWrite(ctx, type, node, at) {
  const string = type.isArray && getStringLiteralInitializerValues(node);
  if (string) {
    if (type.baseWatType !== 'i8' || (type.pointerDepth || 0) > 0 || string.length > type.arrayLength)
      throw CompilationError('Invalid static string array initializer', ctx.target.sourceName);
    for (let index = 0; index < string.length; ++index) ctx.bytes[at + index] = string[index] & 255;
    return;
  }
  const entries = getInitializerListEntries(node);
  const entryInitializers = [];
  for (let ei = 0; ei < entries.length; ei++) {
    if (entries[ei].designation)
      throw CompilationError('Static designated initializers are not supported yet', ctx.target.sourceName);
    entryInitializers.push(entries[ei].initializer);
  }
  const state = {};
  state.index = 0;
  staticAggConsume(ctx, type, entryInitializers, state, at);
  if (state.index < entries.length)
    throw CompilationError('Too many static initializer elements', ctx.target.sourceName);
}

function encodeStaticAggregateInitializer(target, initializer, bytes, offset, moduleModel) {
  staticAggWrite({ target: target, bytes: bytes, moduleModel: moduleModel }, target, initializer, offset);
}

function ensureGlobalMemorySlot(symbol, moduleModel) {
  if (!symbol || !moduleModel) {
    return null;
  }

  if (symbol.globalDataOffset != null) {
    return symbol.globalDataOffset;
  }

  if (isRuntimeInternalGlobalName(symbol.sourceName)) {
    return null;
  }

  const size = Math.max(1, getSymbolSize(symbol));
  const alignment = Math.max(1, Math.min(8, getAlignmentForSymbol(symbol)));
  const offset = alignTo(moduleModel.nextDataOffset || 0, alignment);
  const bytes = [];
  for (let bi = 0; bi < size; bi += 1) bytes.push(0);

  // Reserve before resolving pointer fields: aggregate tables can reference
  // each other or themselves, including declarations appearing later.
  moduleModel.dataSegments.push({ offset, bytes });
  moduleModel.nextDataOffset = offset + bytes.length;
  moduleModel.usesLinearMemory = true;
  symbol.globalDataOffset = offset;

  if ((symbol.isArray || symbol.isStruct) && symbol.initializer) {
    encodeStaticAggregateInitializer(symbol, symbol.initializer, bytes, 0, moduleModel);
  } else if (symbol.isArray && Array.isArray(symbol.initializerBytes)) {
    for (let index = 0; index < Math.min(size, symbol.initializerBytes.length); index += 1) {
      bytes[index] = Number(symbol.initializerBytes[index]) & 0xFF;
    }
  } else if (!symbol.isArray && !symbol.isStruct) {
    const storageType = getStorageTypeForSymbol(symbol);
    const initialValue = parseNumericGlobalInitializerValue(symbol.initExpression, storageType);
    if (initialValue != null) {
      const initBytes = encodeScalarInitializerBytes(initialValue, storageType);
      for (let i = 0; i < Math.min(bytes.length, initBytes.length); i += 1) {
        bytes[i] = initBytes[i];
      }
    }
  }

  return offset;
}

function getAddressableStorageInstructionsForSymbol(symbol, context) {
  if (!symbol) {
    return null;
  }

  if (symbol.hasStackOffset) {
    return [
      'local.get $__frame',
      `i32.const ${symbol.stackOffset | 0}`,
      'i32.add'
    ];
  }

  if (symbol.staticStorageBacking) {
    if (isRuntimeInternalGlobalName(symbol.staticStorageBacking.sourceName)) return null;
    const offset = ensureGlobalMemorySlot(symbol.staticStorageBacking, context.module);
    return [`i32.const ${offset | 0}`];
  }

  if (isGlobalSymbol(symbol, context)) {
    if (isRuntimeInternalGlobalName(symbol.sourceName)) return null;
    const offset = ensureGlobalMemorySlot(symbol, context.module);
    return [`i32.const ${offset | 0}`];
  }

  return null;
}

function emitAddressOfSymbol(name, context) {
  const symbol = resolveSymbol(name, context);
  if (!symbol) {
    if (context.module && context.module.functionTableByName && context.module.functionTableByName.has(name)) {
      const fnInfo = context.module.functionTableByName.get(name);
      return [`i32.const ${fnInfo.tableIndex | 0}`];
    }
    throw CompilationError(`Unknown symbol '${name}'`, context.function.sourceName);
  }

  const addressInstructions = getAddressableStorageInstructionsForSymbol(symbol, context);
  if (addressInstructions) {
    return addressInstructions;
  }

  throw CompilationError(`Address-of is currently supported only for frame-backed locals and parameters ('${name}')`, context.function.sourceName);
}

function emitIndexedAddress(name, indexExpression, context) {
  const accessInfo = getIndexedAccessInfo(name, indexExpression, context);
  return accessInfo.addressInstructions;
}

function emitLoadInstruction(name, context) {
  if (name === 'NULL') {
    return ['i32.const 0'];
  }

  if (String(name || '').includes('.')) {
    const memberAccess = resolveMemberAccess(name, context);
    if (!memberAccess) {
      throw CompilationError(`Unknown symbol '${name}'`, context.function.sourceName);
    }
    return memberAccess.isStruct
      ? memberAccess.addressInstructions
      : [...memberAccess.addressInstructions, getLoadOpcodeForType(memberAccess.watType || 'i32')];
  }

  const symbol = resolveSymbol(name, context);
  if (!symbol) {
    if (context.module && context.module.functionTableByName && context.module.functionTableByName.has(name)) {
      const fnInfo = context.module.functionTableByName.get(name);
      return [`i32.const ${fnInfo.tableIndex | 0}`];
    }
    throw CompilationError(`Unknown symbol '${name}'`, context.function.sourceName);
  }

  if (symbol.isArray || symbol.isStruct) {
    return emitAddressOfSymbol(name, context);
  }

  const addressInstructions = getAddressableStorageInstructionsForSymbol(symbol, context);
  if (addressInstructions) {
    return [
      ...addressInstructions,
      getLoadOpcodeForType(getStorageTypeForSymbol(symbol))
    ];
  }

  if (context.locals.has(name) || context.params.has(name)) {
    return [`local.get ${"$"}${symbol.name}`];
  }

  return [`global.get ${"$"}${symbol.name}`];
}

function emitStoreToAddress(addressInstructions, rhsInstructions, watType, context, keepValue) {
  const instructions = [
    ...addressInstructions,
    ...rhsInstructions
  ];

  if (keepValue) {
    const tempLocal = ensureInternalLocal(context, `__tmp_${watType}`, watType || 'i32');
    instructions.push(`local.set ${"$"}${tempLocal.name}`);
    instructions.push(`local.get ${"$"}${tempLocal.name}`);
    instructions.push(getStoreOpcodeForType(watType || 'i32'));
    instructions.push(`local.get ${"$"}${tempLocal.name}`);
    return instructions;
  }

  instructions.push(getStoreOpcodeForType(watType || 'i32'));
  return instructions;
}

function emitUpdateInstructions(name, delta, context, options = {}) {
  const prefix = options.prefix !== false;
  const keepValue = options.keepValue !== false;
  const memberAccess = String(name || '').includes('.') ? resolveMemberAccess(name, context) : null;
  const symbol = memberAccess ? null : resolveSymbol(name, context);

  if (!symbol && !memberAccess) {
    throw CompilationError(`Unknown update target '${name}'`, context.function.sourceName);
  }

  if (symbol && symbol.isConst) {
    throw CompilationError(`Increment/decrement of read-only variable '${name}'`, context.function.sourceName);
  }

  const watType = memberAccess ? (memberAccess.watType || 'i32') : getStorageTypeForSymbol(symbol);
  const magnitude = maiacAbs(delta);
  const pointerStep = memberAccess
    ? ((memberAccess.pointerDepth || 0) > 0
      ? getStrideForAccess(memberAccess.baseWatType || 'i32', memberAccess.pointeeArrayDimensions || [])
      : 1)
    : getPointerStepForSymbol(symbol);
  const scaledMagnitude = magnitude * pointerStep;
  const addressInstructions = memberAccess
    ? memberAccess.addressInstructions
    : getAddressableStorageInstructionsForSymbol(symbol, context);

  let constInstruction = `i32.const ${scaledMagnitude}`;
  let arithmeticInstruction = delta >= 0 ? 'i32.add' : 'i32.sub';

  if (watType === 'i64') {
    constInstruction = `i64.const ${scaledMagnitude}`;
    arithmeticInstruction = delta >= 0 ? 'i64.add' : 'i64.sub';
  } else if (watType === 'f32') {
    constInstruction = `f32.const ${scaledMagnitude}`;
    arithmeticInstruction = delta >= 0 ? 'f32.add' : 'f32.sub';
  } else if (watType === 'f64') {
    constInstruction = `f64.const ${scaledMagnitude}`;
    arithmeticInstruction = delta >= 0 ? 'f64.add' : 'f64.sub';
  }

  if (addressInstructions) {
    const addrTemp = ensureInternalLocal(context, '__tmp_addr', 'i32');
    const valueTemp = ensureInternalLocal(context, `__tmp_${watType}`, watType);
    const instructions = [
      ...addressInstructions,
      `local.tee ${"$"}${addrTemp.name}`,
      getLoadOpcodeForType(watType),
      constInstruction,
      arithmeticInstruction,
      `local.set ${"$"}${valueTemp.name}`,
      `local.get ${"$"}${addrTemp.name}`,
      `local.get ${"$"}${valueTemp.name}`,
      getStoreOpcodeForType(watType)
    ];

    if (keepValue) {
      if (prefix) {
        instructions.push(`local.get ${"$"}${valueTemp.name}`);
      } else {
        const oldValueTemp = ensureInternalLocal(context, `__tmp_old_${watType}`, watType);
        return [
          ...addressInstructions,
          `local.tee ${"$"}${addrTemp.name}`,
          getLoadOpcodeForType(watType),
          `local.tee ${"$"}${oldValueTemp.name}`,
          constInstruction,
          arithmeticInstruction,
          `local.set ${"$"}${valueTemp.name}`,
          `local.get ${"$"}${addrTemp.name}`,
          `local.get ${"$"}${valueTemp.name}`,
          getStoreOpcodeForType(watType),
          `local.get ${"$"}${oldValueTemp.name}`
        ];
      }
    }

    return instructions;
  }

  const isLocal = context.locals.has(name) || context.params.has(name);
  const loadInstruction = isLocal ? `local.get ${"$"}${symbol.name}` : `global.get ${"$"}${symbol.name}`;
  const setInstruction = isLocal ? `local.set ${"$"}${symbol.name}` : `global.set ${"$"}${symbol.name}`;
  const teeInstruction = isLocal ? `local.tee ${"$"}${symbol.name}` : null;

  if (prefix) {
    const instructions = [
      loadInstruction,
      constInstruction,
      arithmeticInstruction
    ];

    if (teeInstruction && keepValue) {
      instructions.push(teeInstruction);
    } else {
      instructions.push(setInstruction);
      if (keepValue) {
        instructions.push(loadInstruction);
      }
    }

    return instructions;
  }

  if (keepValue) {
    return [
      loadInstruction,
      loadInstruction,
      constInstruction,
      arithmeticInstruction,
      setInstruction
    ];
  }

  return [
    loadInstruction,
    constInstruction,
    arithmeticInstruction,
    setInstruction
  ];
}

function emitUpdateLValueInstructions(lvalue, delta, context, options = {}) {
  if (lvalue.kind === 'symbol') {
    const sym = resolveSymbol(lvalue.name, context);
    if (sym && sym.isConst) {
      throw CompilationError(`Increment/decrement of read-only variable '${lvalue.name}'`, context.function ? context.function.sourceName : null);
    }
  }
  if (!lvalue) {
    throw CompilationError('Missing update target', context.function.sourceName);
  }

  if (lvalue.kind === 'symbol') {
    return emitUpdateInstructions(lvalue.name, delta, context, options);
  }

  if (lvalue.kind !== 'indirect') {
    throw CompilationError('Unsupported update target kind', context.function.sourceName);
  }

  if (lvalue.readOnly) {
    throw CompilationError('Increment/decrement through read-only pointer is not allowed', context.function ? context.function.sourceName : null);
  }

  const prefix = options.prefix !== false;
  const keepValue = options.keepValue !== false;
  const watType = lvalue.watType || 'i32';
  const magnitude = maiacAbs(delta);
  const constInstruction = watType === 'i64'
    ? `i64.const ${magnitude}`
    : (watType === 'f32'
      ? `f32.const ${magnitude}`
      : (watType === 'f64'
        ? `f64.const ${magnitude}`
        : `i32.const ${magnitude}`));
  const arithmeticInstruction = watType === 'i64'
    ? (delta >= 0 ? 'i64.add' : 'i64.sub')
    : (watType === 'f32'
      ? (delta >= 0 ? 'f32.add' : 'f32.sub')
      : (watType === 'f64'
        ? (delta >= 0 ? 'f64.add' : 'f64.sub')
        : (delta >= 0 ? 'i32.add' : 'i32.sub')));
  const addrTemp = ensureInternalLocal(context, '__tmp_addr', 'i32');
  const valueTemp = ensureInternalLocal(context, `__tmp_${watType}`, watType);
  const instructions = [
    ...lvalue.addressInstructions,
    `local.tee ${"$"}${addrTemp.name}`,
    getLoadOpcodeForType(watType),
    constInstruction,
    arithmeticInstruction,
    `local.set ${"$"}${valueTemp.name}`,
    `local.get ${"$"}${addrTemp.name}`,
    `local.get ${"$"}${valueTemp.name}`,
    getStoreOpcodeForType(watType)
  ];

  if (keepValue) {
    if (prefix) {
      instructions.push(`local.get ${"$"}${valueTemp.name}`);
    } else {
      const oldValueTemp = ensureInternalLocal(context, `__tmp_old_${watType}`, watType);
      return [
        ...lvalue.addressInstructions,
        `local.tee ${"$"}${addrTemp.name}`,
        getLoadOpcodeForType(watType),
        `local.tee ${"$"}${oldValueTemp.name}`,
        constInstruction,
        arithmeticInstruction,
        `local.set ${"$"}${valueTemp.name}`,
        `local.get ${"$"}${addrTemp.name}`,
        `local.get ${"$"}${valueTemp.name}`,
        getStoreOpcodeForType(watType),
        `local.get ${"$"}${oldValueTemp.name}`
      ];
    }
  }

  return instructions;
}

function emitStoreInstructions(name, rhsInstructions, context, keepValue) {
  const symbol = resolveSymbol(name, context);
  if (!symbol) {
    throw CompilationError(`Unknown assignment target '${name}'`, context.function.sourceName);
  }

  const addressInstructions = getAddressableStorageInstructionsForSymbol(symbol, context);
  if (addressInstructions) {
    return emitStoreToAddress(
      addressInstructions,
      rhsInstructions,
      getStorageTypeForSymbol(symbol),
      context,
      keepValue
    );
  }

  if (context.locals.has(name) || context.params.has(name)) {
    return rhsInstructions.concat(keepValue ? `local.tee ${"$"}${symbol.name}` : `local.set ${"$"}${symbol.name}`);
  }

  const instructions = rhsInstructions.concat(`global.set ${"$"}${symbol.name}`);
  if (keepValue) {
    instructions.push(`global.get ${"$"}${symbol.name}`);
  }
  return instructions;
}

function registerStringLiteral(text, moduleModel) {
  if (moduleModel.stringLiterals.has(text)) {
    return moduleModel.stringLiterals.get(text);
  }

  const values = [...parseCStringLiteral(text), 0];
  // Store as raw bytes (1 byte per char), not 4-byte words.
  const bytes = values.map((v) => Number(v) & 0xFF);
  const offset = alignTo(moduleModel.nextDataOffset || 0, 4);
  const dataSegment = {
    offset,
    bytes
  };

  moduleModel.dataSegments.push(dataSegment);
  moduleModel.stringLiterals.set(text, dataSegment);
  moduleModel.nextDataOffset = offset + bytes.length;
  moduleModel.usesLinearMemory = true;
  return dataSegment;
}

function emitStringLiteralAddress(text, context) {
  const dataSegment = registerStringLiteral(text, context.module);
  return [`i32.const ${dataSegment.offset | 0}`];
}

function emitWatFromModule(moduleModel) {
  return renderModule(moduleModel);
}

function stripWatComments(source) {
  return String(source)
    .replace(/^\s*;;.*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function validateWat(wat) { return { wasm: null, validationError: null }; }

// Built-in include directory shipped with the compiler (maiac_compat.h etc.).
const COMPILER_INCLUDE_DIR = '';
// Project-level public headers (stdlib.h, string.h, ...).
const PROJECT_INCLUDE_DIR = '';

function compileSource(source, options = {}) {
  const backend = options.backend || 'wat';
  

  if (backend !== 'wat') {
    throw maiacError(`Unsupported backend '${backend}'. Supported backends: ${'wat'}`);
  }

  // Always add the compiler's own include/ dir so <maiac_compat.h> resolves.
  const includeDirs = [
    COMPILER_INCLUDE_DIR,
    PROJECT_INCLUDE_DIR,
    ...(options.includeDirs || [])
  ];

  let parsed = parseCSource(source, {
    sourcePath: options.sourcePath || null,
    includeDirs,
    resolveSystemIncludes: options.resolveSystemIncludes === true,
    serializeParseTrees: options.serializeParseTrees
  });
  let moduleModel = buildModuleModel(parsed.ast);
  if (options.releaseIntermediateModels === true) {
    parsed.ast = null;
  }
  const wat = emitWatFromModule(moduleModel);

  // Collect annotated host-import descriptors so callers can generate the
  // corresponding JS env wrapper without parsing the WAT themselves.
  const hostImports = (moduleModel.imports || [])
    .filter((imp) => imp.hostInfo != null);
  if (options.releaseIntermediateModels === true) {
    moduleModel = null;
  }

  let wasm = null;
  let validationError = null;

  if (options.validate !== false) {
    try {
      wasm = validateWat(wat);
    } catch (error) {
      validationError = error;
      if (options.wasmOut) {
        throw error;
      }
    }
  }

  return { module: moduleModel, wat: wat, wasm: wasm, validationError: validationError, hostImports: hostImports };
}



function compileCToWat(source) { var r = compileSource(String(source), { validate: false, serializeParseTrees: false }); return r.wat; }
function preprocessCSourceWasm(source) { return preprocessCSource(String(source), {}); }
