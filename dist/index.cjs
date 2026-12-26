/* Includes jsonc-parser
The MIT License (MIT)

Copyright (c) Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/jsonc-parser/lib/umd/main.js
var require_main = __commonJS({
  "node_modules/jsonc-parser/lib/umd/main.js"(exports2, module2) {
    (function(factory) {
      if (typeof module2 === "object" && typeof module2.exports === "object") {
        var v = factory(require, exports2);
        if (v !== void 0) module2.exports = v;
      } else if (typeof define === "function" && define.amd) {
        define(["require", "exports", "./impl/format", "./impl/edit", "./impl/scanner", "./impl/parser"], factory);
      }
    })(function(require2, exports3) {
      "use strict";
      Object.defineProperty(exports3, "__esModule", { value: true });
      exports3.applyEdits = exports3.modify = exports3.format = exports3.printParseErrorCode = exports3.ParseErrorCode = exports3.stripComments = exports3.visit = exports3.getNodeValue = exports3.getNodePath = exports3.findNodeAtOffset = exports3.findNodeAtLocation = exports3.parseTree = exports3.parse = exports3.getLocation = exports3.SyntaxKind = exports3.ScanError = exports3.createScanner = void 0;
      const formatter = require2("./impl/format");
      const edit = require2("./impl/edit");
      const scanner = require2("./impl/scanner");
      const parser = require2("./impl/parser");
      exports3.createScanner = scanner.createScanner;
      var ScanError;
      (function(ScanError2) {
        ScanError2[ScanError2["None"] = 0] = "None";
        ScanError2[ScanError2["UnexpectedEndOfComment"] = 1] = "UnexpectedEndOfComment";
        ScanError2[ScanError2["UnexpectedEndOfString"] = 2] = "UnexpectedEndOfString";
        ScanError2[ScanError2["UnexpectedEndOfNumber"] = 3] = "UnexpectedEndOfNumber";
        ScanError2[ScanError2["InvalidUnicode"] = 4] = "InvalidUnicode";
        ScanError2[ScanError2["InvalidEscapeCharacter"] = 5] = "InvalidEscapeCharacter";
        ScanError2[ScanError2["InvalidCharacter"] = 6] = "InvalidCharacter";
      })(ScanError || (exports3.ScanError = ScanError = {}));
      var SyntaxKind;
      (function(SyntaxKind2) {
        SyntaxKind2[SyntaxKind2["OpenBraceToken"] = 1] = "OpenBraceToken";
        SyntaxKind2[SyntaxKind2["CloseBraceToken"] = 2] = "CloseBraceToken";
        SyntaxKind2[SyntaxKind2["OpenBracketToken"] = 3] = "OpenBracketToken";
        SyntaxKind2[SyntaxKind2["CloseBracketToken"] = 4] = "CloseBracketToken";
        SyntaxKind2[SyntaxKind2["CommaToken"] = 5] = "CommaToken";
        SyntaxKind2[SyntaxKind2["ColonToken"] = 6] = "ColonToken";
        SyntaxKind2[SyntaxKind2["NullKeyword"] = 7] = "NullKeyword";
        SyntaxKind2[SyntaxKind2["TrueKeyword"] = 8] = "TrueKeyword";
        SyntaxKind2[SyntaxKind2["FalseKeyword"] = 9] = "FalseKeyword";
        SyntaxKind2[SyntaxKind2["StringLiteral"] = 10] = "StringLiteral";
        SyntaxKind2[SyntaxKind2["NumericLiteral"] = 11] = "NumericLiteral";
        SyntaxKind2[SyntaxKind2["LineCommentTrivia"] = 12] = "LineCommentTrivia";
        SyntaxKind2[SyntaxKind2["BlockCommentTrivia"] = 13] = "BlockCommentTrivia";
        SyntaxKind2[SyntaxKind2["LineBreakTrivia"] = 14] = "LineBreakTrivia";
        SyntaxKind2[SyntaxKind2["Trivia"] = 15] = "Trivia";
        SyntaxKind2[SyntaxKind2["Unknown"] = 16] = "Unknown";
        SyntaxKind2[SyntaxKind2["EOF"] = 17] = "EOF";
      })(SyntaxKind || (exports3.SyntaxKind = SyntaxKind = {}));
      exports3.getLocation = parser.getLocation;
      exports3.parse = parser.parse;
      exports3.parseTree = parser.parseTree;
      exports3.findNodeAtLocation = parser.findNodeAtLocation;
      exports3.findNodeAtOffset = parser.findNodeAtOffset;
      exports3.getNodePath = parser.getNodePath;
      exports3.getNodeValue = parser.getNodeValue;
      exports3.visit = parser.visit;
      exports3.stripComments = parser.stripComments;
      var ParseErrorCode;
      (function(ParseErrorCode2) {
        ParseErrorCode2[ParseErrorCode2["InvalidSymbol"] = 1] = "InvalidSymbol";
        ParseErrorCode2[ParseErrorCode2["InvalidNumberFormat"] = 2] = "InvalidNumberFormat";
        ParseErrorCode2[ParseErrorCode2["PropertyNameExpected"] = 3] = "PropertyNameExpected";
        ParseErrorCode2[ParseErrorCode2["ValueExpected"] = 4] = "ValueExpected";
        ParseErrorCode2[ParseErrorCode2["ColonExpected"] = 5] = "ColonExpected";
        ParseErrorCode2[ParseErrorCode2["CommaExpected"] = 6] = "CommaExpected";
        ParseErrorCode2[ParseErrorCode2["CloseBraceExpected"] = 7] = "CloseBraceExpected";
        ParseErrorCode2[ParseErrorCode2["CloseBracketExpected"] = 8] = "CloseBracketExpected";
        ParseErrorCode2[ParseErrorCode2["EndOfFileExpected"] = 9] = "EndOfFileExpected";
        ParseErrorCode2[ParseErrorCode2["InvalidCommentToken"] = 10] = "InvalidCommentToken";
        ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfComment"] = 11] = "UnexpectedEndOfComment";
        ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfString"] = 12] = "UnexpectedEndOfString";
        ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfNumber"] = 13] = "UnexpectedEndOfNumber";
        ParseErrorCode2[ParseErrorCode2["InvalidUnicode"] = 14] = "InvalidUnicode";
        ParseErrorCode2[ParseErrorCode2["InvalidEscapeCharacter"] = 15] = "InvalidEscapeCharacter";
        ParseErrorCode2[ParseErrorCode2["InvalidCharacter"] = 16] = "InvalidCharacter";
      })(ParseErrorCode || (exports3.ParseErrorCode = ParseErrorCode = {}));
      function printParseErrorCode2(code) {
        switch (code) {
          case 1:
            return "InvalidSymbol";
          case 2:
            return "InvalidNumberFormat";
          case 3:
            return "PropertyNameExpected";
          case 4:
            return "ValueExpected";
          case 5:
            return "ColonExpected";
          case 6:
            return "CommaExpected";
          case 7:
            return "CloseBraceExpected";
          case 8:
            return "CloseBracketExpected";
          case 9:
            return "EndOfFileExpected";
          case 10:
            return "InvalidCommentToken";
          case 11:
            return "UnexpectedEndOfComment";
          case 12:
            return "UnexpectedEndOfString";
          case 13:
            return "UnexpectedEndOfNumber";
          case 14:
            return "InvalidUnicode";
          case 15:
            return "InvalidEscapeCharacter";
          case 16:
            return "InvalidCharacter";
        }
        return "<unknown ParseErrorCode>";
      }
      exports3.printParseErrorCode = printParseErrorCode2;
      function format(documentText, range, options) {
        return formatter.format(documentText, range, options);
      }
      exports3.format = format;
      function modify(text, path, value, options) {
        return edit.setProperty(text, path, value, options);
      }
      exports3.modify = modify;
      function applyEdits(text, edits) {
        let sortedEdits = edits.slice(0).sort((a, b) => {
          const diff = a.offset - b.offset;
          if (diff === 0) {
            return a.length - b.length;
          }
          return diff;
        });
        let lastModifiedOffset = text.length;
        for (let i = sortedEdits.length - 1; i >= 0; i--) {
          let e = sortedEdits[i];
          if (e.offset + e.length <= lastModifiedOffset) {
            text = edit.applyEdit(text, e);
          } else {
            throw new Error("Overlapping edit");
          }
          lastModifiedOffset = e.offset;
        }
        return text;
      }
      exports3.applyEdits = applyEdits;
    });
  }
});

// src/action.js
var import_node_fs3 = require("node:fs");
var import_node_path3 = require("node:path");

// src/project.js
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var import_jsonc_parser = __toESM(require_main(), 1);

// src/graph.js
var recognizers = /* @__PURE__ */ new Set([
  "templatematch",
  "featurematch",
  "colormatch",
  "ocr",
  "neuralnetworkclassify",
  "neuralnetworkdetect",
  "nnclassify",
  "nndetect"
]);
var actions = /* @__PURE__ */ new Set([
  "click",
  "longpress",
  "swipe",
  "multiswipe",
  "touchdown",
  "touchmove",
  "touchup",
  "scroll",
  "key",
  "clickkey",
  "longpresskey",
  "keydown",
  "keyup",
  "inputtext",
  "startapp",
  "stopapp",
  "bindtarget",
  "screencap"
]);
var externalActions = /* @__PURE__ */ new Set(["custom", "command", "shell"]);
var controlActions = /* @__PURE__ */ new Set(["default", "donothing", "stop", "stoptask"]);
var object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var list = (value) => value == null ? [] : Array.isArray(value) ? value : [value];
function typeOf(field) {
  const type = object(field) ? field.type : field;
  return typeof type === "string" ? type.toLowerCase() : type === void 0 ? "default" : "";
}
function recognition(node) {
  const result = { builtin: false, custom: false, unknown: false, refs: [] };
  const pending = [node];
  while (pending.length) {
    const part = pending.pop();
    if (typeof part === "string") {
      result.refs.push(part);
      continue;
    }
    if (!object(part)) {
      result.unknown = true;
      continue;
    }
    const field = part.recognition;
    const type = typeOf(field);
    if (type === "and" || type === "or") {
      const params = object(field) ? field.param ?? field : part;
      const children = params[type === "and" ? "all_of" : "any_of"];
      if (!Array.isArray(children) || !children.length) result.unknown = true;
      else for (const child of children) pending.push(child);
    } else if (type === "custom") result.custom = true;
    else if (recognizers.has(type)) result.builtin = true;
    else if (type !== "directhit" && type !== "default") result.unknown = true;
  }
  return result;
}
function readEdge(value) {
  if (object(value)) return { name: value.name, anchor: value.anchor === true };
  if (typeof value !== "string") return {};
  let anchor = false;
  const name = value.replace(/^(?:\[(?:JumpBack|Anchor)\])+/, (prefix) => {
    anchor = prefix.includes("[Anchor]");
    return "";
  });
  return { name, anchor };
}
function alwaysHits(node) {
  const type = typeOf(node.recognition);
  if (type !== "default" && type !== "directhit") return false;
  if (node.inverse || node.max_hit !== void 0 && node.max_hit !== 4294967295) return false;
  const params = node.recognition?.param ?? node.recognition;
  const empty = (value) => value == null || Array.isArray(value) && value.length === 0;
  return [node.roi, node.roi_offset, params?.roi, params?.roi_offset].every(empty);
}
function describe(name, node) {
  const reco = recognition(node);
  const action = typeOf(node.action);
  const assignments = object(node.anchor) ? Object.entries(node.anchor) : list(node.anchor).map((key) => [key, name]);
  return {
    reco,
    enabled: (node.enable ?? node.enabled) !== false && node.max_hit !== 0,
    alwaysHits: alwaysHits(node),
    actionBuiltin: actions.has(action),
    actionCustom: externalActions.has(action),
    actionUnknown: !actions.has(action) && !externalActions.has(action) && !controlActions.has(action),
    assignments,
    groups: action === "stop" || action === "stoptask" ? [] : [node.next, node.on_error, node.interrupt].filter((value) => value != null).map((value) => list(value).map(readEdge))
  };
}
function applyOverride(base, patch) {
  const merged = { ...base, ...patch };
  if (!base) return merged;
  for (const key of ["recognition", "action"]) {
    const field = patch[key];
    const old = base[key];
    const prevType = typeOf(old);
    const newType = typeOf(field);
    if (newType !== "default" && newType !== prevType) continue;
    if (object(field)) {
      const oldParams2 = object(old) ? old.param ?? old : {};
      const param = { ...oldParams2, ...field.param ?? field };
      const type = object(old) ? old.type : old;
      merged[key] = { type, param };
    } else if (newType === "default") merged[key] = old;
    if (key !== "recognition" || !["and", "or"].includes(prevType)) continue;
    const operand = prevType === "and" ? "all_of" : "any_of";
    const oldParams = object(old) ? old.param ?? old : base;
    const newParams = object(field) ? field.param ?? field : patch;
    const children = newParams[operand] ?? oldParams[operand];
    if (object(merged[key])) {
      const current = merged[key];
      merged[key] = { ...current, param: { ...current.param ?? current, [operand]: children } };
    } else merged[operand] = children;
  }
  if (Object.hasOwn(patch, "enabled") && !Object.hasOwn(patch, "enable")) delete merged.enable;
  return merged;
}
function candidates(node, lookup) {
  const edges = [];
  for (const group of node.groups) {
    for (let edge of group) {
      if (edge.anchor) {
        const binding = node.assignments.find(([key]) => key === edge.name);
        if (!binding) {
          edges.push(edge);
          continue;
        }
        if (!binding[1]) continue;
        edge = { name: binding[1], anchor: false };
      }
      const target = lookup(edge.name);
      if (target && !target.enabled) continue;
      edges.push(edge);
      if (target?.alwaysHits) break;
    }
  }
  return edges;
}
function evidence() {
  return { reached: /* @__PURE__ */ new Set(), builtin: /* @__PURE__ */ new Set(), custom: /* @__PURE__ */ new Set() };
}
function trace({ name, entry }, lookup, union) {
  const seen = evidence();
  const executed = /* @__PURE__ */ new Map();
  const missing = /* @__PURE__ */ new Set();
  const bindings = /* @__PURE__ */ new Map();
  const requested = /* @__PURE__ */ new Set();
  const pending = [[entry, false]];
  let unknown = false;
  while (pending.length) {
    const [id, recognitionOnly] = pending.pop();
    if (recognitionOnly ? seen.reached.has(id) : executed.has(id)) continue;
    const node = lookup(id);
    if (!node) {
      if (typeof id === "string" && id) missing.add(id);
      else unknown = true;
      continue;
    }
    if (!recognitionOnly && !node.enabled) continue;
    if (!seen.reached.has(id)) {
      seen.reached.add(id);
      if (node.reco.builtin) seen.builtin.add(id);
      if (node.reco.custom) seen.custom.add(id);
      if (node.reco.unknown) unknown = true;
      for (const ref of node.reco.refs) pending.push([ref, true]);
    }
    if (recognitionOnly) continue;
    const edges = candidates(node, lookup);
    executed.set(id, edges);
    if (node.actionBuiltin) seen.builtin.add(id);
    if (node.actionCustom) seen.custom.add(id);
    if (node.actionUnknown) unknown = true;
    for (const [key, target] of node.assignments) {
      if (!bindings.has(key)) bindings.set(key, /* @__PURE__ */ new Set());
      const targets = bindings.get(key);
      if (target === "" || targets.has(target)) continue;
      targets.add(target);
      if (requested.has(key)) pending.push([target, false]);
    }
    for (const edge of edges) {
      if (!edge.anchor) pending.push([edge.name, false]);
      else if (!requested.has(edge.name)) {
        requested.add(edge.name);
        for (const target of bindings.get(edge.name) ?? []) pending.push([target, false]);
      }
    }
  }
  for (const key of requested) {
    if (!bindings.has(key)) missing.add("[Anchor]" + key);
  }
  let branches = 0;
  for (const edges of executed.values()) {
    const targets = /* @__PURE__ */ new Set();
    for (const edge of edges) {
      const names = edge.anchor ? bindings.get(edge.name) ?? [] : [edge.name];
      for (const target of names) {
        if (executed.has(target)) targets.add(target);
      }
      if (targets.size > 1) {
        branches++;
        break;
      }
    }
  }
  for (const group of ["reached", "builtin", "custom"]) {
    for (const id of seen[group]) union[group].add(id);
  }
  const builtin = seen.builtin.size;
  const custom = seen.custom.size;
  let kind = "unknown";
  if (!unknown && !missing.size) {
    if (builtin) kind = custom ? "mixed" : "builtin";
    else if (custom) kind = "delegated";
  }
  return {
    name,
    entry,
    kind,
    reachable: seen.reached.size,
    builtin,
    custom,
    branches,
    missing: [...missing].sort(),
    builtinExample: seen.builtin.values().next().value ?? null,
    customExample: seen.custom.values().next().value ?? null
  };
}
function analyzeGraph(nodes, entries) {
  const graph = /* @__PURE__ */ new Map();
  const names = /* @__PURE__ */ new Set();
  const external = /* @__PURE__ */ new Set();
  const union = evidence();
  function register(map, name, data) {
    if (!object(data) || name.startsWith("$")) return;
    const node = describe(name, data);
    names.add(name);
    if (node.reco.custom || node.actionCustom) external.add(name);
    map.set(name, node);
  }
  for (const [name, data] of Object.entries(nodes)) register(graph, name, data);
  const tasks = entries.map((task) => {
    const overrides = /* @__PURE__ */ new Map();
    for (const [name, patch] of Object.entries(task.override ?? {})) {
      if (!object(patch)) continue;
      const base = Object.hasOwn(nodes, name) ? nodes[name] : void 0;
      register(overrides, name, applyOverride(base, patch));
    }
    return trace(task, (id) => overrides.get(id) ?? graph.get(id), union);
  });
  let reachableBothCount = 0;
  for (const id of union.custom) if (union.builtin.has(id)) reachableBothCount++;
  return {
    nodeCount: names.size,
    customNodeCount: external.size,
    reachableNodeCount: union.reached.size,
    reachableBuiltinCount: union.builtin.size,
    reachableCustomCount: union.custom.size,
    reachableBothCount,
    tasks
  };
}

// src/sources.js
var languagesByExtension = /* @__PURE__ */ new Map();
for (const [name, extensions] of Object.entries({
  "C++": "cc cpp cxx h hh hpp hxx inl ipp mm",
  C: "c",
  "C#": "cs",
  Go: "go",
  Python: "py pyw",
  JavaScript: "js jsx mjs cjs",
  TypeScript: "ts tsx mts cts",
  Rust: "rs",
  Java: "java",
  Kotlin: "kt kts",
  Lua: "lua",
  Swift: "swift",
  Dart: "dart"
})) {
  for (const extension of extensions.split(" ")) languagesByExtension.set(extension, name);
}
var ignoredDirectory = /(?:^|\/)(?:\.[^/]+|__pycache__|__tests__|tests?|testdata|fixtures|vendor|third[_-]?party|node_modules|venv|build|cmake-build-[^/]+|install|target|dist|coverage|obj|out|tools|docs)\//i;
var ignoredSource = /(?:^|\/)(?:test_[^/]*\.[^./]+|(?:conftest|setup)\.py|[^/]*[._-](?:spec|tests?)\.[^./]+|[^/]*\.(?:config|min|d)\.[cm]?[jt]sx?)$/i;
var pipelinePath = /^(?:assets\/)?(?:resources?[^/]*\/(?:[^/]+\/)*)?pipeline\//i;
var agentPath = /^(?:(?:src|assets)\/)?(?:agents?|(?:go|python|cpp|rust|node)[_-]agent|agent[_-](?:go|python|cpp|rust|node))\//i;
function prefixMatcher(prefixes, filterChildren = false) {
  const roots = prefixes.map((prefix) => {
    const root = prefix.replaceAll("\\", "/").replace(/^(?:\.\/)+/, "").replace(/\/+$/, "");
    if (!prefix || /^(?:[\\/]|[a-z]:)/i.test(prefix) || root.split("/").includes("..")) {
      throw new TypeError(`Expected a repository-relative path, got ${JSON.stringify(prefix)}`);
    }
    return root === "." ? "" : root;
  });
  return (path) => roots.some((root) => {
    if (root && path !== root && !path.startsWith(root + "/")) return false;
    const child = root ? path.slice(root.length + 1) : path;
    return !filterChildren || !ignoredDirectory.test(child);
  });
}
function defaultAgentMatcher(files) {
  const go = files.some(({ path }) => path === "go.mod");
  const python = files.some(({ path }) => path === "agent.py" || path === "main.py");
  const rust = files.some(({ path }) => path === "Cargo.toml");
  return (path) => agentPath.test(path) || /^agent\.[^/]+$/i.test(path) || go && /^(?:(?:cmd|internal|pkg)\/.*|[^/]+)\.go$/.test(path) || python && /^(?:(?:custom|utils)\/.*|[^/]+)\.py$/.test(path) || rust && /^src\/.*\.rs$/.test(path);
}
function measureSources(files, { agentRoots, pipelineRoots, resourceDirs = [], exclude = [] } = {}) {
  const defaultAgent = defaultAgentMatcher(files);
  const declared = prefixMatcher(resourceDirs, true);
  const isAgent = agentRoots === void 0 ? (path) => defaultAgent(path) && !ignoredDirectory.test(path) : prefixMatcher(agentRoots, true);
  const isPipeline = pipelineRoots === void 0 ? (path) => declared(path) || pipelinePath.test(path) && !ignoredDirectory.test(path) : prefixMatcher(pipelineRoots, true);
  const excluded = prefixMatcher(exclude);
  const languages = {};
  const pipelineFiles = [];
  const agentFiles = [];
  const seen = /* @__PURE__ */ new Set();
  let pipelineBytes = 0;
  let agentBytes = 0;
  for (const { path, bytes } of files) {
    if (seen.has(path) || excluded(path)) continue;
    seen.add(path);
    const extension = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
    if ((extension === "json" || extension === "jsonc") && isPipeline(path)) {
      pipelineFiles.push(path);
      pipelineBytes += bytes;
    } else {
      const language = languagesByExtension.get(extension);
      if (!language || ignoredSource.test(path) || !isAgent(path)) continue;
      agentFiles.push(path);
      agentBytes += bytes;
      languages[language] = (languages[language] ?? 0) + bytes;
    }
  }
  const total = pipelineBytes + agentBytes;
  return {
    pipelineBytes,
    agentBytes,
    pipelineShare: total === 0 ? null : pipelineBytes / total,
    languages,
    pipelineFiles: pipelineFiles.sort(),
    agentFiles: agentFiles.sort()
  };
}

// src/project.js
var interfaces = ["interface.json", "interface.jsonc", "assets/interface.json", "assets/interface.jsonc"];
var isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var list2 = (value) => Array.isArray(value) ? value : value == null ? [] : [value];
function relative(dir, value) {
  if (typeof value !== "string" || !value) throw new Error("Empty or invalid project path");
  const path = value.replaceAll("\\", "/").replace(/^\{PROJECT_DIR\}(?=\/|$)/, ".");
  const result = import_node_path.posix.join(dir, path);
  if (/^([a-z]:|\/)/i.test(path) || /^(\.\.\/|\.\.$)/.test(result) || result.includes("\0")) {
    throw new Error("Path outside project: " + value);
  }
  return result.replace(/\/$/, "");
}
function inventory(root) {
  const files = [];
  const git = (...args) => (0, import_node_child_process.execFileSync)("git", ["-C", root, ...args], {
    encoding: "utf8",
    maxBuffer: 128 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"]
  }).trimEnd();
  let tracked = false;
  try {
    tracked = git("rev-parse", "--is-inside-work-tree") === "true";
  } catch {
  }
  if (tracked) {
    let directory = function(path) {
      if (!safe.has(path)) {
        safe.set(
          path,
          directory(import_node_path.posix.dirname(path)) && !!(0, import_node_fs.lstatSync)((0, import_node_path.join)(root, path), { throwIfNoEntry: false })?.isDirectory()
        );
      }
      return safe.get(path);
    };
    const safe = /* @__PURE__ */ new Map([[".", true]]);
    for (const path of git("ls-files", "--cached", "-z", "--", ".").split("\0")) {
      if (!path || !directory(import_node_path.posix.dirname(path))) continue;
      const stat = (0, import_node_fs.lstatSync)((0, import_node_path.join)(root, path), { throwIfNoEntry: false });
      if (stat?.isFile()) files.push({ path, bytes: stat.size });
    }
  } else {
    let walk = function(dir) {
      for (const entry of (0, import_node_fs.readdirSync)((0, import_node_path.join)(root, dir), { withFileTypes: true })) {
        const path = import_node_path.posix.join(dir, entry.name);
        if (entry.isDirectory() && !/^(\..*|node_modules|venv|__pycache__|target|install|build|dist|vendor)$/i.test(entry.name)) {
          walk(path);
        } else if (entry.isFile()) {
          files.push({ path, bytes: (0, import_node_fs.lstatSync)((0, import_node_path.join)(root, path)).size });
        }
      }
    };
    walk(".");
  }
  return { files, tracked };
}
function readObject(root, names, path) {
  if (!names.has(path)) throw new Error("File not found in project inventory: " + path);
  const content = (0, import_node_fs.readFileSync)((0, import_node_path.join)(root, path), "utf8").replace(/^\uFEFF/, "");
  const errors = [];
  const result = (0, import_jsonc_parser.parse)(content, errors, { allowTrailingComma: true });
  if (errors.length) {
    const { offset, error } = errors[0];
    throw new Error(
      path + ":" + content.slice(0, offset).split("\n").length + " " + (0, import_jsonc_parser.printParseErrorCode)(error)
    );
  }
  if (!isObject(result)) throw new Error("Expected a JSON object in " + path);
  return result;
}
function selectProfile(pi, options) {
  const select = (items, name, label) => {
    if (!name) return items;
    const matches = items.filter((item) => item.name === name);
    if (!matches.length)
      throw new Error(
        "Unknown " + label + ' "' + name + '". Choices: ' + items.map((x) => x.name).join(", ")
      );
    return matches;
  };
  const resources = select(list2(pi.resource), options.resource, "resource");
  const controllers = select(list2(pi.controller), options.controller, "controller");
  for (const resource of resources.length ? resources : [{}]) {
    for (const controller of controllers.length ? controllers : [{}]) {
      if (!controller.name || permits(resource.controller, controller.name)) return { resource, controller };
    }
  }
  throw new Error("No compatible resource and controller pair");
}
function permits(filter, name) {
  return !name || filter == null || list2(filter).includes(name);
}
function pipelineDirs(paths, dir) {
  return paths.map((path) => import_node_path.posix.join(relative(dir, path), "pipeline"));
}
function loadNodes(files, roots, read) {
  const nodes = /* @__PURE__ */ Object.create(null);
  const definitions = /* @__PURE__ */ new Map();
  let loadedFiles = 0;
  for (const root of roots) {
    const seen = /* @__PURE__ */ new Set();
    for (const path of files) {
      if (root !== "." && !path.startsWith(root + "/")) continue;
      loadedFiles++;
      for (const [name, node] of Object.entries(read(path))) {
        if (name.startsWith("$")) continue;
        if (!isObject(node)) throw new Error("Invalid node " + name + " in " + path);
        if (seen.has(name)) throw new Error("Duplicate node in one resource layer: " + name + " in " + path);
        seen.add(name);
        nodes[name] = applyOverride(nodes[name], node);
        if (!definitions.has(name)) definitions.set(name, []);
        definitions.get(name).push(path);
      }
    }
  }
  return { nodes, definitions, loadedFiles };
}
function inspectProject(project = ".", options = {}) {
  const root = (0, import_node_fs.realpathSync)(project);
  const { files, tracked } = inventory(root);
  const names = new Set(files.map((file) => file.path));
  const read = (path) => readObject(root, names, path);
  const warnings = [];
  const interfacePath = options.interface ? relative(".", options.interface) : interfaces.find((path) => names.has(path));
  const pi = interfacePath ? read(interfacePath) : {};
  const dir = interfacePath ? import_node_path.posix.dirname(interfacePath) : ".";
  const { resource, controller } = selectProfile(pi, options);
  const declared = pipelineDirs(
    [
      ...list2(pi.resource).flatMap((r) => list2(r.path)),
      ...list2(pi.controller).flatMap((c) => list2(c.attach_resource_path))
    ],
    dir
  );
  const sources = measureSources(files, { ...options, resourceDirs: declared });
  if (!sources.pipelineFiles.length && !interfacePath) {
    throw new Error(
      "No Pipeline files or interface found. Check the project root, tracked files or --interface / --pipeline-root."
    );
  }
  let layers = options.pipelineRoots?.map((path) => relative(".", path)) ?? pipelineDirs([...list2(resource.path), ...list2(controller.attach_resource_path)], dir);
  if (!layers.length) {
    const discovered = [
      ...new Set(sources.pipelineFiles.map((p) => p.match(/^(.*?\bpipeline)\//i)?.[1] ?? import_node_path.posix.dirname(p)))
    ];
    layers = discovered.slice(0, 1);
    if (discovered.length > 1)
      warnings.push("没有资源加载顺序，仅分析首个目录。可按顺序指定 --pipeline-root。");
  }
  const { nodes, definitions, loadedFiles } = loadNodes(sources.pipelineFiles, layers, read);
  const entries = [];
  const seenTasks = /* @__PURE__ */ new Set();
  const fragments = interfacePath ? [interfacePath, ...list2(pi.import).map((p) => relative(dir, p))] : [];
  let totalTasks = 0;
  for (const path of fragments) {
    const fragment = path === interfacePath ? pi : read(path);
    for (const task of list2(fragment.task)) {
      if (!isObject(task) || typeof task.entry !== "string" || !task.entry)
        throw new Error("Invalid task entry in " + path);
      totalTasks++;
      if (!permits(task.resource, resource.name) || !permits(task.controller, controller.name)) continue;
      const name = String(task.name || task.entry);
      if (seenTasks.has(name)) throw new Error("Duplicate task name: " + name);
      seenTasks.add(name);
      entries.push({ name, entry: task.entry, override: task.pipeline_override, path });
    }
  }
  const graph = analyzeGraph(nodes, entries);
  const kinds = { builtin: 0, mixed: 0, delegated: 0, unknown: 0 };
  for (const [index, task] of graph.tasks.entries()) {
    kinds[task.kind]++;
    task.builtinShare = task.kind === "unknown" ? null : task.builtin / (task.builtin + task.custom);
    const entry = entries[index];
    task.file = entry.path;
    const locations = (name) => name ? [
      ...definitions.get(name) || [],
      ...Object.hasOwn(entry.override ?? {}, name) ? [entry.path] : []
    ] : [];
    task.builtinFiles = locations(task.builtinExample);
    task.customFiles = locations(task.customExample);
  }
  const assessed = graph.tasks.length - kinds.unknown;
  const builtinShare = assessed ? graph.tasks.reduce((sum, task) => sum + (task.builtinShare ?? 0), 0) / assessed : null;
  if (!loadedFiles) warnings.push("选定资源未找到 Pipeline 文件，请检查构建步骤、资源目录与排除规则。");
  if (!entries.length) warnings.push("未找到可用任务入口，无法评估可达节点。");
  if (kinds.unknown) warnings.push(kinds.unknown + " 个任务证据不足或引用不完整，参见任务明细。");
  if (!sources.agentFiles.length && (list2(pi.agent).length || graph.customNodeCount > 0)) {
    sources.pipelineShare = null;
    warnings.push(
      "检测到 Agent 声明或外部调用，但未定位到 Agent 源码。请检查 --agent-root，源码占比暂不显示。"
    );
  }
  return {
    schemaVersion: 1,
    project: String(pi.name || (0, import_node_path.basename)(root)),
    profile: {
      interface: interfacePath ?? null,
      resource: resource.name ?? null,
      controller: controller.name ?? null,
      layers,
      loadedFiles,
      totalTasks,
      inventory: tracked ? "git" : "directory"
    },
    sources,
    graph,
    kinds,
    assessed,
    builtinShare,
    warnings
  };
}

// src/output.js
var import_node_fs2 = require("node:fs");
var import_node_path2 = require("node:path");

// src/render.js
var categories = {
  builtin: ["仅内置", "#087e72"],
  mixed: ["混合", "#4774c6"],
  delegated: ["仅外部", "#bd611e"],
  unknown: ["待确认", "#94a3b8"]
};
var percent = (value) => value == null ? "—" : (value * 100).toFixed(1) + "%";
var clean = (value) => String(value).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, " ");
var xml = (value) => clean(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
var md = (value) => xml(value).replace(/[\\|*_~@!\x60[\]()#]/g, (c) => "&#" + c.charCodeAt(0) + ";");
var qty = (n) => n.toLocaleString("en-US");
var profile = (r) => [r.profile.resource, r.profile.controller].filter(Boolean).join(" / ") || "默认目录";
var coverage = (r) => r.assessed + "/" + r.graph.tasks.length;
function textReport(r) {
  const { graph: g, sources: s } = r;
  return [
    clean(r.project) + "  ·  " + clean(profile(r)),
    "任务平均内置占比  " + percent(r.builtinShare) + "  ·  可判定 " + coverage(r),
    Object.entries(categories).map(([k, [label]]) => label + " " + r.kinds[k]).join("  ·  "),
    "可达节点  " + qty(g.reachableNodeCount) + "/" + qty(g.nodeCount) + "  ·  内置 " + qty(g.reachableBuiltinCount) + "  ·  外部 " + qty(g.reachableCustomCount) + "  ·  两者兼有 " + qty(g.reachableBothCount),
    "Pipeline 源码占比  " + percent(s.pipelineShare) + "  ·  Pipeline " + qty(s.pipelineBytes) + " B  ·  Agent " + qty(s.agentBytes) + " B",
    ...r.warnings.map((w) => "提示  " + clean(w))
  ].join("\n") + "\n";
}
function markdownReport(r) {
  const { sources: s, graph: g } = r;
  const lines2 = [
    "## " + md(r.project) + " · MaaPipelineStats",
    "",
    "**任务平均内置占比 " + percent(r.builtinShare) + "**　可判定 " + coverage(r) + "　|　**Pipeline 源码占比 " + percent(s.pipelineShare) + "**",
    "",
    "当前组合为 " + md(profile(r)) + "，共选入 " + g.tasks.length + " / " + r.profile.totalTasks + " 个任务。静态分析读取了 " + r.profile.loadedFiles + " 份 Pipeline。源码体积统计覆盖所有纳入目录。",
    "",
    "| 仅内置 | 混合 | 仅外部 | 待确认 |",
    "| ---: | ---: | ---: | ---: |",
    "| " + Object.keys(categories).map((k) => r.kinds[k]).join(" | ") + " |",
    "",
    "每个可判定任务按内置节点数 ÷（内置节点数 + 外部节点数）计算，再对任务取等权平均。纯跳转不计，同一节点可各计一次。待确认任务不进入平均值。",
    "",
    "跨任务按名称去重后，" + qty(g.nodeCount) + " 个节点中有 " + qty(g.reachableNodeCount) + " 个静态可达。内置 " + qty(g.reachableBuiltinCount) + " 个，外部 " + qty(g.reachableCustomCount) + " 个，其中 " + qty(g.reachableBothCount) + " 个兼有两者。",
    "",
    ...r.warnings.map((w) => "> " + md(w) + "\n"),
    "### 任务明细",
    "",
    "| 任务 | 判定 | 内置占比 | 内置 | 外部 | 分支节点 | 可达 |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: |",
    ...g.tasks.map(
      (t) => "| " + [
        md(t.name),
        categories[t.kind][0],
        percent(t.builtinShare),
        t.builtin,
        t.custom,
        t.branches,
        t.reachable
      ].join(" | ") + " |"
    ),
    "",
    "### 源码构成",
    "",
    "| 类别 | 字节数 |",
    "| --- | ---: |",
    "| Pipeline | " + qty(s.pipelineBytes) + " |",
    ...Object.entries(s.languages).sort((a, b) => b[1] - a[1]).map(([name, n]) => "| " + md(name) + " | " + qty(n) + " |"),
    "",
    "共 " + s.pipelineFiles.length + " 份 Pipeline 和 " + s.agentFiles.length + " 份 Agent 源文件。包含生成文件、注释与空白。",
    "",
    "<details><summary>查看入口、证据样例和未解析引用</summary>",
    ""
  ];
  for (const task of g.tasks) {
    lines2.push("- **" + md(task.name) + "** → " + md(task.entry) + "（" + md(task.file) + "）");
    for (const [key, label] of [
      ["builtin", "内置"],
      ["custom", "外部"]
    ]) {
      if (task[key + "Example"])
        lines2.push(
          "  - " + label + "　" + md(task[key + "Example"]) + "　" + task[key + "Files"].map(md).join(" → ")
        );
    }
    if (task.missing.length) lines2.push("  - 未解析　" + task.missing.map(md).join("、"));
    else if (task.kind === "unknown") lines2.push("  - 缺少有效操作或含未知的协议类型。");
  }
  lines2.push(
    "",
    "</details>",
    "",
    "仅反映静态可达关系。未展开选项、运行时改图和外部实现，不能据此推断运行耗时、开发工作量或项目质量。",
    ""
  );
  return lines2.join("\n");
}
function shorten(value, units) {
  let str = "";
  for (const char of clean(value)) {
    units -= char.codePointAt(0) > 127 ? 2 : 1;
    if (units < 0) return str + "…";
    str += char;
  }
  return str;
}
function chart(r) {
  const total = r.graph.tasks.length;
  const title = xml(shorten(r.project, 28));
  let cursor = 32;
  const blocks = Object.entries(categories).map(([key, [label, color]], i) => {
    const width = total ? r.kinds[key] / total * 696 : 0;
    const x = 32 + 176 * i;
    const block = '<rect x="' + cursor + '" y="236" width="' + width + '" height="12" fill="' + color + '"/>';
    cursor += width;
    return block + '<circle cx="' + (x + 5) + '" cy="273" r="5" fill="' + color + '"/><text x="' + (x + 19) + '" y="278" class="label">' + label + "　" + r.kinds[key] + "</text>";
  }).join("\n");
  return '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="335" viewBox="0 0 760 335" role="img" aria-labelledby="title desc">\n<title id="title">' + title + ' · MaaPipelineStats</title><desc id="desc">' + xml(textReport(r)) + '</desc>\n<style>text{font-family:Inter,"Segoe UI","Microsoft YaHei","Noto Sans CJK SC",sans-serif;fill:#142d41}.label{font-size:15px;font-weight:600}.small{font-size:13px;fill:#52687b}.value{font-size:43px;font-weight:700;letter-spacing:-1px}</style>\n<rect x=".5" y=".5" width="759" height="334" rx="16" fill="#fff" stroke="#d3dfe7"/>\n<path d="M33 34H48L56 26M48 34L56 42" fill="none" stroke="#087e72" stroke-width="3"/><g fill="#087e72"><circle cx="33" cy="34" r="4"/><circle cx="56" cy="26" r="4"/><circle cx="56" cy="42" r="4"/></g><text x="73" y="41" font-size="21" font-weight="700">' + title + '</text>\n<text x="728" y="39" text-anchor="end" class="small">' + xml(shorten(profile(r), 38)) + '</text>\n<path d="M32 62H728M380 83V184" stroke="#e1e8ed"/><text x="32" y="97" class="label">任务平均内置占比</text><text x="32" y="146" class="value" style="fill:#087e72">' + percent(r.builtinShare) + '</text>\n<text x="32" y="174" class="small">可判定 ' + coverage(r) + ' 个任务 · 逐任务等权</text><text x="410" y="97" class="label">Pipeline 源码占比</text><text x="410" y="146" class="value">' + percent(r.sources.pipelineShare) + '</text>\n<text x="410" y="174" class="small">' + qty(r.sources.pipelineFiles.length) + " 份 Pipeline · " + qty(r.sources.agentFiles.length) + ' 份 Agent 源文件</text><text x="32" y="220" class="label">任务构成</text><text x="728" y="220" class="small" text-anchor="end">静态可达 ' + qty(r.graph.reachableNodeCount) + " / " + qty(r.graph.nodeCount) + ' 个节点</text><rect x="32" y="236" width="696" height="12" fill="#e1e8ed"/>\n' + blocks + '\n<text x="32" y="314" class="small">MaaPipelineStats</text><text x="728" y="314" class="small" text-anchor="end">静态分析 · 未展开运行时逻辑</text>\n</svg>\n';
}
function badge(r) {
  const value = percent(r.builtinShare) + " · " + coverage(r);
  const width = 20 + value.length * 7;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (width + 113) + '" height="22" role="img" aria-label="任务平均内置占比与可判定任务数 ' + value + '"><title>任务平均内置占比与可判定任务数 ' + value + '</title><rect width="115" height="22" fill="#243e50"/><rect x="113" width="' + width + '" height="22" fill="' + (r.assessed ? "#087e72" : "#64748b") + '"/><g fill="white" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle"><text x="56.5" y="15">Pipeline built-ins</text><text x="' + (113 + width / 2) + '" y="15">' + value + "</text></g></svg>\n";
}

// src/output.js
function writeReports(dir, report) {
  const target = (0, import_node_path2.resolve)(dir);
  let base = (0, import_node_path2.parse)(target).root;
  for (const segment of target.slice(base.length).split(import_node_path2.sep).filter(Boolean)) {
    base = (0, import_node_path2.join)(base, segment);
    const stat = (0, import_node_fs2.lstatSync)(base, { throwIfNoEntry: false });
    if (stat && !stat.isDirectory()) throw new Error("Output path includes a symlink or file: " + base);
  }
  const items = {
    "report.json": JSON.stringify(report, null, 2) + "\n",
    "report.md": markdownReport(report),
    "summary.svg": chart(report),
    "badge.svg": badge(report)
  };
  (0, import_node_fs2.mkdirSync)(target, { recursive: true });
  for (const name of Object.keys(items)) {
    const stat = (0, import_node_fs2.lstatSync)((0, import_node_path2.join)(target, name), { throwIfNoEntry: false });
    if (stat && (!stat.isFile() || stat.nlink !== 1))
      throw new Error("Refusing to overwrite linked output: " + name);
  }
  for (const [name, data] of Object.entries(items)) (0, import_node_fs2.writeFileSync)((0, import_node_path2.join)(target, name), data);
}

// src/action.js
var input = (key) => process.env["INPUT_" + key.toUpperCase()]?.trim() || void 0;
var lines = (key) => input(key)?.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
var ratio = (value) => value == null ? "" : (value * 100).toFixed(2);
function inWorkspace(workspace, value) {
  const path = (0, import_node_path3.relative)(workspace, value);
  if (path === ".." || path.startsWith(".." + import_node_path3.sep) || (0, import_node_path3.isAbsolute)(path))
    throw new Error("Path leaves the workspace");
  return value;
}
try {
  const workspace = (0, import_node_fs3.realpathSync)(process.env.GITHUB_WORKSPACE || ".");
  const root = inWorkspace(workspace, (0, import_node_fs3.realpathSync)((0, import_node_path3.resolve)(workspace, input("project") || ".")));
  const out = inWorkspace(workspace, (0, import_node_path3.resolve)(workspace, input("report-dir") || "maa-stats"));
  const report = inspectProject(root, {
    interface: input("interface"),
    resource: input("resource"),
    controller: input("controller"),
    agentRoots: lines("agent-roots"),
    pipelineRoots: lines("pipeline-roots"),
    exclude: lines("exclude")
  });
  writeReports(out, report);
  for (const line of textReport(report).trimEnd().split("\n")) console.log("  | " + line);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const md2 = markdownReport(report);
    (0, import_node_fs3.appendFileSync)(
      process.env.GITHUB_STEP_SUMMARY,
      Buffer.byteLength(md2) < 1e6 ? md2 : md2.split("### 任务明细")[0] + "\n完整结果请查看 report.md。\n"
    );
  }
  if (process.env.GITHUB_OUTPUT) {
    const outputs = {
      "builtin-percent": ratio(report.builtinShare),
      "pipeline-percent": ratio(report.sources.pipelineShare),
      "task-count": report.graph.tasks.length,
      "assessed-count": report.assessed,
      "delegated-count": report.kinds.delegated
    };
    for (const [name, value] of Object.entries(outputs))
      (0, import_node_fs3.appendFileSync)(process.env.GITHUB_OUTPUT, name + "=" + value + "\n");
  }
} catch (err) {
  console.error("MaaPipelineStats: " + err.message.replace(/[\r\n]/g, " "));
  process.exitCode = 1;
}
