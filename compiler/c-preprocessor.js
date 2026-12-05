'use strict';

const fs = require('fs');
const path = require('path');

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
  if (/^0[xX][0-9a-fA-F]+$/.test(value)) return parseInt(value.slice(2), 16);
  if (/^0[bB][01]+$/.test(value)) return parseInt(value.slice(2), 2);
  if (/^0[0-7]+$/.test(value) && value.length > 1) return parseInt(value.slice(1), 8);
  return parseInt(value, 10);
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
    return parseInt(body.slice(2), 16);
  }

  if (/^\\[0-7]{1,3}$/.test(body)) {
    return parseInt(body.slice(1), 8);
  }

  return body.codePointAt(0);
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

  try {
    return !!Function(`"use strict"; return Number((${expr})) ? 1 : 0;`)();
  } catch (_error) {
    return false;
  }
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
        parts.push(' '.repeat(identifier.length));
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

module.exports = {
  collectNamedAggregateTags,
  collectTypedefAliases,
  preprocessCSource,
  normalizeSourceForCurrentParser: preprocessCSource
};
