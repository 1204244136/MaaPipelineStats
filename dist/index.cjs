// Bundled dependencies and licenses are listed in NOTICES.txt.
const bundleUrl=require('node:url').pathToFileURL(__filename).href;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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

// src/action.js
var import_node_fs4 = require("node:fs");
var import_node_path5 = require("node:path");

// src/project.js
var import_node_child_process = require("node:child_process");
var import_node_fs2 = require("node:fs");
var import_node_path3 = require("node:path");

// node_modules/jsonc-parser/lib/esm/impl/scanner.js
function createScanner(text, ignoreTrivia = false) {
  const len = text.length;
  let pos = 0, value = "", tokenOffset = 0, token = 16, lineNumber = 0, lineStartOffset = 0, tokenLineStartOffset = 0, prevTokenLineStartOffset = 0, scanError = 0;
  function scanHexDigits(count, exact) {
    let digits = 0;
    let value2 = 0;
    while (digits < count || !exact) {
      let ch = text.charCodeAt(pos);
      if (ch >= 48 && ch <= 57) {
        value2 = value2 * 16 + ch - 48;
      } else if (ch >= 65 && ch <= 70) {
        value2 = value2 * 16 + ch - 65 + 10;
      } else if (ch >= 97 && ch <= 102) {
        value2 = value2 * 16 + ch - 97 + 10;
      } else {
        break;
      }
      pos++;
      digits++;
    }
    if (digits < count) {
      value2 = -1;
    }
    return value2;
  }
  function setPosition(newPosition) {
    pos = newPosition;
    value = "";
    tokenOffset = 0;
    token = 16;
    scanError = 0;
  }
  function scanNumber() {
    let start2 = pos;
    if (text.charCodeAt(pos) === 48) {
      pos++;
    } else {
      pos++;
      while (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
      }
    }
    if (pos < text.length && text.charCodeAt(pos) === 46) {
      pos++;
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
      } else {
        scanError = 3;
        return text.substring(start2, pos);
      }
    }
    let end = pos;
    if (pos < text.length && (text.charCodeAt(pos) === 69 || text.charCodeAt(pos) === 101)) {
      pos++;
      if (pos < text.length && text.charCodeAt(pos) === 43 || text.charCodeAt(pos) === 45) {
        pos++;
      }
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
        end = pos;
      } else {
        scanError = 3;
      }
    }
    return text.substring(start2, end);
  }
  function scanString() {
    let result = "", start2 = pos;
    while (true) {
      if (pos >= len) {
        result += text.substring(start2, pos);
        scanError = 2;
        break;
      }
      const ch = text.charCodeAt(pos);
      if (ch === 34) {
        result += text.substring(start2, pos);
        pos++;
        break;
      }
      if (ch === 92) {
        result += text.substring(start2, pos);
        pos++;
        if (pos >= len) {
          scanError = 2;
          break;
        }
        const ch2 = text.charCodeAt(pos++);
        switch (ch2) {
          case 34:
            result += '"';
            break;
          case 92:
            result += "\\";
            break;
          case 47:
            result += "/";
            break;
          case 98:
            result += "\b";
            break;
          case 102:
            result += "\f";
            break;
          case 110:
            result += "\n";
            break;
          case 114:
            result += "\r";
            break;
          case 116:
            result += "	";
            break;
          case 117:
            const ch3 = scanHexDigits(4, true);
            if (ch3 >= 0) {
              result += String.fromCharCode(ch3);
            } else {
              scanError = 4;
            }
            break;
          default:
            scanError = 5;
        }
        start2 = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31) {
        if (isLineBreak(ch)) {
          result += text.substring(start2, pos);
          scanError = 2;
          break;
        } else {
          scanError = 6;
        }
      }
      pos++;
    }
    return result;
  }
  function scanNext() {
    value = "";
    scanError = 0;
    tokenOffset = pos;
    lineStartOffset = lineNumber;
    prevTokenLineStartOffset = tokenLineStartOffset;
    if (pos >= len) {
      tokenOffset = len;
      return token = 17;
    }
    let code = text.charCodeAt(pos);
    if (isWhiteSpace(code)) {
      do {
        pos++;
        value += String.fromCharCode(code);
        code = text.charCodeAt(pos);
      } while (isWhiteSpace(code));
      return token = 15;
    }
    if (isLineBreak(code)) {
      pos++;
      value += String.fromCharCode(code);
      if (code === 13 && text.charCodeAt(pos) === 10) {
        pos++;
        value += "\n";
      }
      lineNumber++;
      tokenLineStartOffset = pos;
      return token = 14;
    }
    switch (code) {
      // tokens: []{}:,
      case 123:
        pos++;
        return token = 1;
      case 125:
        pos++;
        return token = 2;
      case 91:
        pos++;
        return token = 3;
      case 93:
        pos++;
        return token = 4;
      case 58:
        pos++;
        return token = 6;
      case 44:
        pos++;
        return token = 5;
      // strings
      case 34:
        pos++;
        value = scanString();
        return token = 10;
      // comments
      case 47:
        const start2 = pos - 1;
        if (text.charCodeAt(pos + 1) === 47) {
          pos += 2;
          while (pos < len) {
            if (isLineBreak(text.charCodeAt(pos))) {
              break;
            }
            pos++;
          }
          value = text.substring(start2, pos);
          return token = 12;
        }
        if (text.charCodeAt(pos + 1) === 42) {
          pos += 2;
          const safeLength = len - 1;
          let commentClosed = false;
          while (pos < safeLength) {
            const ch = text.charCodeAt(pos);
            if (ch === 42 && text.charCodeAt(pos + 1) === 47) {
              pos += 2;
              commentClosed = true;
              break;
            }
            pos++;
            if (isLineBreak(ch)) {
              if (ch === 13 && text.charCodeAt(pos) === 10) {
                pos++;
              }
              lineNumber++;
              tokenLineStartOffset = pos;
            }
          }
          if (!commentClosed) {
            pos++;
            scanError = 1;
          }
          value = text.substring(start2, pos);
          return token = 13;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
      // numbers
      case 45:
        value += String.fromCharCode(code);
        pos++;
        if (pos === len || !isDigit(text.charCodeAt(pos))) {
          return token = 16;
        }
      // found a minus, followed by a number so
      // we fall through to proceed with scanning
      // numbers
      case 48:
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        value += scanNumber();
        return token = 11;
      // literals and unknown symbols
      default:
        while (pos < len && isUnknownContentCharacter(code)) {
          pos++;
          code = text.charCodeAt(pos);
        }
        if (tokenOffset !== pos) {
          value = text.substring(tokenOffset, pos);
          switch (value) {
            case "true":
              return token = 8;
            case "false":
              return token = 9;
            case "null":
              return token = 7;
          }
          return token = 16;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
    }
  }
  function isUnknownContentCharacter(code) {
    if (isWhiteSpace(code) || isLineBreak(code)) {
      return false;
    }
    switch (code) {
      case 125:
      case 93:
      case 123:
      case 91:
      case 34:
      case 58:
      case 44:
      case 47:
        return false;
    }
    return true;
  }
  function scanNextNonTrivia() {
    let result;
    do {
      result = scanNext();
    } while (result >= 12 && result <= 15);
    return result;
  }
  return {
    setPosition,
    getPosition: () => pos,
    scan: ignoreTrivia ? scanNextNonTrivia : scanNext,
    getToken: () => token,
    getTokenValue: () => value,
    getTokenOffset: () => tokenOffset,
    getTokenLength: () => pos - tokenOffset,
    getTokenStartLine: () => lineStartOffset,
    getTokenStartCharacter: () => tokenOffset - prevTokenLineStartOffset,
    getTokenError: () => scanError
  };
}
function isWhiteSpace(ch) {
  return ch === 32 || ch === 9;
}
function isLineBreak(ch) {
  return ch === 10 || ch === 13;
}
function isDigit(ch) {
  return ch >= 48 && ch <= 57;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2["lineFeed"] = 10] = "lineFeed";
  CharacterCodes2[CharacterCodes2["carriageReturn"] = 13] = "carriageReturn";
  CharacterCodes2[CharacterCodes2["space"] = 32] = "space";
  CharacterCodes2[CharacterCodes2["_0"] = 48] = "_0";
  CharacterCodes2[CharacterCodes2["_1"] = 49] = "_1";
  CharacterCodes2[CharacterCodes2["_2"] = 50] = "_2";
  CharacterCodes2[CharacterCodes2["_3"] = 51] = "_3";
  CharacterCodes2[CharacterCodes2["_4"] = 52] = "_4";
  CharacterCodes2[CharacterCodes2["_5"] = 53] = "_5";
  CharacterCodes2[CharacterCodes2["_6"] = 54] = "_6";
  CharacterCodes2[CharacterCodes2["_7"] = 55] = "_7";
  CharacterCodes2[CharacterCodes2["_8"] = 56] = "_8";
  CharacterCodes2[CharacterCodes2["_9"] = 57] = "_9";
  CharacterCodes2[CharacterCodes2["a"] = 97] = "a";
  CharacterCodes2[CharacterCodes2["b"] = 98] = "b";
  CharacterCodes2[CharacterCodes2["c"] = 99] = "c";
  CharacterCodes2[CharacterCodes2["d"] = 100] = "d";
  CharacterCodes2[CharacterCodes2["e"] = 101] = "e";
  CharacterCodes2[CharacterCodes2["f"] = 102] = "f";
  CharacterCodes2[CharacterCodes2["g"] = 103] = "g";
  CharacterCodes2[CharacterCodes2["h"] = 104] = "h";
  CharacterCodes2[CharacterCodes2["i"] = 105] = "i";
  CharacterCodes2[CharacterCodes2["j"] = 106] = "j";
  CharacterCodes2[CharacterCodes2["k"] = 107] = "k";
  CharacterCodes2[CharacterCodes2["l"] = 108] = "l";
  CharacterCodes2[CharacterCodes2["m"] = 109] = "m";
  CharacterCodes2[CharacterCodes2["n"] = 110] = "n";
  CharacterCodes2[CharacterCodes2["o"] = 111] = "o";
  CharacterCodes2[CharacterCodes2["p"] = 112] = "p";
  CharacterCodes2[CharacterCodes2["q"] = 113] = "q";
  CharacterCodes2[CharacterCodes2["r"] = 114] = "r";
  CharacterCodes2[CharacterCodes2["s"] = 115] = "s";
  CharacterCodes2[CharacterCodes2["t"] = 116] = "t";
  CharacterCodes2[CharacterCodes2["u"] = 117] = "u";
  CharacterCodes2[CharacterCodes2["v"] = 118] = "v";
  CharacterCodes2[CharacterCodes2["w"] = 119] = "w";
  CharacterCodes2[CharacterCodes2["x"] = 120] = "x";
  CharacterCodes2[CharacterCodes2["y"] = 121] = "y";
  CharacterCodes2[CharacterCodes2["z"] = 122] = "z";
  CharacterCodes2[CharacterCodes2["A"] = 65] = "A";
  CharacterCodes2[CharacterCodes2["B"] = 66] = "B";
  CharacterCodes2[CharacterCodes2["C"] = 67] = "C";
  CharacterCodes2[CharacterCodes2["D"] = 68] = "D";
  CharacterCodes2[CharacterCodes2["E"] = 69] = "E";
  CharacterCodes2[CharacterCodes2["F"] = 70] = "F";
  CharacterCodes2[CharacterCodes2["G"] = 71] = "G";
  CharacterCodes2[CharacterCodes2["H"] = 72] = "H";
  CharacterCodes2[CharacterCodes2["I"] = 73] = "I";
  CharacterCodes2[CharacterCodes2["J"] = 74] = "J";
  CharacterCodes2[CharacterCodes2["K"] = 75] = "K";
  CharacterCodes2[CharacterCodes2["L"] = 76] = "L";
  CharacterCodes2[CharacterCodes2["M"] = 77] = "M";
  CharacterCodes2[CharacterCodes2["N"] = 78] = "N";
  CharacterCodes2[CharacterCodes2["O"] = 79] = "O";
  CharacterCodes2[CharacterCodes2["P"] = 80] = "P";
  CharacterCodes2[CharacterCodes2["Q"] = 81] = "Q";
  CharacterCodes2[CharacterCodes2["R"] = 82] = "R";
  CharacterCodes2[CharacterCodes2["S"] = 83] = "S";
  CharacterCodes2[CharacterCodes2["T"] = 84] = "T";
  CharacterCodes2[CharacterCodes2["U"] = 85] = "U";
  CharacterCodes2[CharacterCodes2["V"] = 86] = "V";
  CharacterCodes2[CharacterCodes2["W"] = 87] = "W";
  CharacterCodes2[CharacterCodes2["X"] = 88] = "X";
  CharacterCodes2[CharacterCodes2["Y"] = 89] = "Y";
  CharacterCodes2[CharacterCodes2["Z"] = 90] = "Z";
  CharacterCodes2[CharacterCodes2["asterisk"] = 42] = "asterisk";
  CharacterCodes2[CharacterCodes2["backslash"] = 92] = "backslash";
  CharacterCodes2[CharacterCodes2["closeBrace"] = 125] = "closeBrace";
  CharacterCodes2[CharacterCodes2["closeBracket"] = 93] = "closeBracket";
  CharacterCodes2[CharacterCodes2["colon"] = 58] = "colon";
  CharacterCodes2[CharacterCodes2["comma"] = 44] = "comma";
  CharacterCodes2[CharacterCodes2["dot"] = 46] = "dot";
  CharacterCodes2[CharacterCodes2["doubleQuote"] = 34] = "doubleQuote";
  CharacterCodes2[CharacterCodes2["minus"] = 45] = "minus";
  CharacterCodes2[CharacterCodes2["openBrace"] = 123] = "openBrace";
  CharacterCodes2[CharacterCodes2["openBracket"] = 91] = "openBracket";
  CharacterCodes2[CharacterCodes2["plus"] = 43] = "plus";
  CharacterCodes2[CharacterCodes2["slash"] = 47] = "slash";
  CharacterCodes2[CharacterCodes2["formFeed"] = 12] = "formFeed";
  CharacterCodes2[CharacterCodes2["tab"] = 9] = "tab";
})(CharacterCodes || (CharacterCodes = {}));

// node_modules/jsonc-parser/lib/esm/impl/string-intern.js
var cachedSpaces = new Array(20).fill(0).map((_, index) => {
  return " ".repeat(index);
});
var maxCachedValues = 200;
var cachedBreakLinesWithSpaces = {
  " ": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + " ".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + " ".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + " ".repeat(index);
    })
  },
  "	": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + "	".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + "	".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + "	".repeat(index);
    })
  }
};

// node_modules/jsonc-parser/lib/esm/impl/parser.js
var ParseOptions;
(function(ParseOptions2) {
  ParseOptions2.DEFAULT = {
    allowTrailingComma: false
  };
})(ParseOptions || (ParseOptions = {}));
function parse(text, errors = [], options = ParseOptions.DEFAULT) {
  let currentProperty = null;
  let currentParent = [];
  const previousParents = [];
  function onValue(value) {
    if (Array.isArray(currentParent)) {
      currentParent.push(value);
    } else if (currentProperty !== null) {
      currentParent[currentProperty] = value;
    }
  }
  const visitor = {
    onObjectBegin: () => {
      const object4 = {};
      onValue(object4);
      previousParents.push(currentParent);
      currentParent = object4;
      currentProperty = null;
    },
    onObjectProperty: (name2) => {
      currentProperty = name2;
    },
    onObjectEnd: () => {
      currentParent = previousParents.pop();
    },
    onArrayBegin: () => {
      const array = [];
      onValue(array);
      previousParents.push(currentParent);
      currentParent = array;
      currentProperty = null;
    },
    onArrayEnd: () => {
      currentParent = previousParents.pop();
    },
    onLiteralValue: onValue,
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text, visitor, options);
  return currentParent[0];
}
function visit(text, visitor, options = ParseOptions.DEFAULT) {
  const _scanner = createScanner(text, false);
  const _jsonPath = [];
  let suppressedCallbacks = 0;
  function toNoArgVisit(visitFunction) {
    return visitFunction ? () => suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisit(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisitWithPath(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) : () => true;
  }
  function toBeginVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks++;
      } else {
        let cbReturn = visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice());
        if (cbReturn === false) {
          suppressedCallbacks = 1;
        }
      }
    } : () => true;
  }
  function toEndVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks--;
      }
      if (suppressedCallbacks === 0) {
        visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter());
      }
    } : () => true;
  }
  const onObjectBegin = toBeginVisit(visitor.onObjectBegin), onObjectProperty = toOneArgVisitWithPath(visitor.onObjectProperty), onObjectEnd = toEndVisit(visitor.onObjectEnd), onArrayBegin = toBeginVisit(visitor.onArrayBegin), onArrayEnd = toEndVisit(visitor.onArrayEnd), onLiteralValue = toOneArgVisitWithPath(visitor.onLiteralValue), onSeparator = toOneArgVisit(visitor.onSeparator), onComment = toNoArgVisit(visitor.onComment), onError = toOneArgVisit(visitor.onError);
  const disallowComments = options && options.disallowComments;
  const allowTrailingComma = options && options.allowTrailingComma;
  function scanNext() {
    while (true) {
      const token = _scanner.scan();
      switch (_scanner.getTokenError()) {
        case 4:
          handleError(
            14
            /* ParseErrorCode.InvalidUnicode */
          );
          break;
        case 5:
          handleError(
            15
            /* ParseErrorCode.InvalidEscapeCharacter */
          );
          break;
        case 3:
          handleError(
            13
            /* ParseErrorCode.UnexpectedEndOfNumber */
          );
          break;
        case 1:
          if (!disallowComments) {
            handleError(
              11
              /* ParseErrorCode.UnexpectedEndOfComment */
            );
          }
          break;
        case 2:
          handleError(
            12
            /* ParseErrorCode.UnexpectedEndOfString */
          );
          break;
        case 6:
          handleError(
            16
            /* ParseErrorCode.InvalidCharacter */
          );
          break;
      }
      switch (token) {
        case 12:
        case 13:
          if (disallowComments) {
            handleError(
              10
              /* ParseErrorCode.InvalidCommentToken */
            );
          } else {
            onComment();
          }
          break;
        case 16:
          handleError(
            1
            /* ParseErrorCode.InvalidSymbol */
          );
          break;
        case 15:
        case 14:
          break;
        default:
          return token;
      }
    }
  }
  function handleError(error, skipUntilAfter = [], skipUntil = []) {
    onError(error);
    if (skipUntilAfter.length + skipUntil.length > 0) {
      let token = _scanner.getToken();
      while (token !== 17) {
        if (skipUntilAfter.indexOf(token) !== -1) {
          scanNext();
          break;
        } else if (skipUntil.indexOf(token) !== -1) {
          break;
        }
        token = scanNext();
      }
    }
  }
  function parseString(isValue) {
    const value = _scanner.getTokenValue();
    if (isValue) {
      onLiteralValue(value);
    } else {
      onObjectProperty(value);
      _jsonPath.push(value);
    }
    scanNext();
    return true;
  }
  function parseLiteral() {
    switch (_scanner.getToken()) {
      case 11:
        const tokenValue = _scanner.getTokenValue();
        let value = Number(tokenValue);
        if (isNaN(value)) {
          handleError(
            2
            /* ParseErrorCode.InvalidNumberFormat */
          );
          value = 0;
        }
        onLiteralValue(value);
        break;
      case 7:
        onLiteralValue(null);
        break;
      case 8:
        onLiteralValue(true);
        break;
      case 9:
        onLiteralValue(false);
        break;
      default:
        return false;
    }
    scanNext();
    return true;
  }
  function parseProperty() {
    if (_scanner.getToken() !== 10) {
      handleError(3, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
      return false;
    }
    parseString(false);
    if (_scanner.getToken() === 6) {
      onSeparator(":");
      scanNext();
      if (!parseValue()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
    } else {
      handleError(5, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
    }
    _jsonPath.pop();
    return true;
  }
  function parseObject() {
    onObjectBegin();
    scanNext();
    let needsComma = false;
    while (_scanner.getToken() !== 2 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 2 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (!parseProperty()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onObjectEnd();
    if (_scanner.getToken() !== 2) {
      handleError(7, [
        2
        /* SyntaxKind.CloseBraceToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseArray() {
    onArrayBegin();
    scanNext();
    let isFirstElement = true;
    let needsComma = false;
    while (_scanner.getToken() !== 4 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 4 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (isFirstElement) {
        _jsonPath.push(0);
        isFirstElement = false;
      } else {
        _jsonPath[_jsonPath.length - 1]++;
      }
      if (!parseValue()) {
        handleError(4, [], [
          4,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onArrayEnd();
    if (!isFirstElement) {
      _jsonPath.pop();
    }
    if (_scanner.getToken() !== 4) {
      handleError(8, [
        4
        /* SyntaxKind.CloseBracketToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseValue() {
    switch (_scanner.getToken()) {
      case 3:
        return parseArray();
      case 1:
        return parseObject();
      case 10:
        return parseString(true);
      default:
        return parseLiteral();
    }
  }
  scanNext();
  if (_scanner.getToken() === 17) {
    if (options.allowEmptyContent) {
      return true;
    }
    handleError(4, [], []);
    return false;
  }
  if (!parseValue()) {
    handleError(4, [], []);
    return false;
  }
  if (_scanner.getToken() !== 17) {
    handleError(9, [], []);
  }
  return true;
}

// node_modules/jsonc-parser/lib/esm/main.js
var ScanError;
(function(ScanError2) {
  ScanError2[ScanError2["None"] = 0] = "None";
  ScanError2[ScanError2["UnexpectedEndOfComment"] = 1] = "UnexpectedEndOfComment";
  ScanError2[ScanError2["UnexpectedEndOfString"] = 2] = "UnexpectedEndOfString";
  ScanError2[ScanError2["UnexpectedEndOfNumber"] = 3] = "UnexpectedEndOfNumber";
  ScanError2[ScanError2["InvalidUnicode"] = 4] = "InvalidUnicode";
  ScanError2[ScanError2["InvalidEscapeCharacter"] = 5] = "InvalidEscapeCharacter";
  ScanError2[ScanError2["InvalidCharacter"] = 6] = "InvalidCharacter";
})(ScanError || (ScanError = {}));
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
})(SyntaxKind || (SyntaxKind = {}));
var parse2 = parse;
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
})(ParseErrorCode || (ParseErrorCode = {}));
function printParseErrorCode(code) {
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
function typeOf(field4) {
  const type = object(field4) ? field4.type : field4;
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
    const field4 = part.recognition;
    const type = typeOf(field4);
    if (type === "and" || type === "or") {
      const params2 = object(field4) ? field4.param ?? field4 : part;
      const children2 = params2[type === "and" ? "all_of" : "any_of"];
      if (!Array.isArray(children2) || !children2.length) result.unknown = true;
      else for (const child of children2) pending.push(child);
    } else if (type === "custom") result.custom = true;
    else if (recognizers.has(type)) result.builtin = true;
    else if (type !== "directhit" && type !== "default") result.unknown = true;
  }
  return result;
}
function readEdge(value) {
  if (object(value))
    return { name: value.name, anchor: value.anchor === true, jumpBack: value.jump_back === true };
  if (typeof value !== "string") return {};
  let anchor = false;
  const name2 = value.replace(/^(?:\[(?:JumpBack|Anchor)\])+/, (prefix) => {
    anchor = prefix.includes("[Anchor]");
    return "";
  });
  return { name: name2, anchor, jumpBack: value.slice(0, value.length - name2.length).includes("[JumpBack]") };
}
function alwaysHits(node) {
  const type = typeOf(node.recognition);
  if (type !== "default" && type !== "directhit") return false;
  if (node.inverse || node.max_hit !== void 0 && node.max_hit !== 4294967295) return false;
  const params2 = node.recognition?.param ?? node.recognition;
  const empty2 = (value) => value == null || Array.isArray(value) && value.length === 0;
  return [node.roi, node.roi_offset, params2?.roi, params2?.roi_offset].every(empty2);
}
function describe(name2, node) {
  const reco = recognition(node);
  const action = typeOf(node.action);
  const assignments = object(node.anchor) ? Object.entries(node.anchor) : list(node.anchor).map((key) => [key, name2]);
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
    const field4 = patch[key];
    const old = base[key];
    const prevType = typeOf(old);
    const newType = typeOf(field4);
    if (newType !== "default" && newType !== prevType) continue;
    if (object(field4)) {
      const oldParams2 = object(old) ? old.param ?? old : {};
      const param = { ...oldParams2, ...field4.param ?? field4 };
      const type = object(old) ? old.type : old;
      merged[key] = { type, param };
    } else if (newType === "default") merged[key] = old;
    if (key !== "recognition" || !["and", "or"].includes(prevType)) continue;
    const operand = prevType === "and" ? "all_of" : "any_of";
    const oldParams = object(old) ? old.param ?? old : base;
    const newParams = object(field4) ? field4.param ?? field4 : patch;
    const children2 = newParams[operand] ?? oldParams[operand];
    if (object(merged[key])) {
      const current = merged[key];
      merged[key] = { ...current, param: { ...current.param ?? current, [operand]: children2 } };
    } else merged[operand] = children2;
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
        edge = { ...edge, name: binding[1], anchor: false };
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
function includeEvidence(union, seen) {
  for (const group of ["reached", "builtin", "custom"]) {
    for (const id of seen[group]) union[group].add(id);
  }
}
function trace(task2, lookup, union, aggregate) {
  const seen = evidence();
  const executed = /* @__PURE__ */ new Map();
  const missing = /* @__PURE__ */ new Set();
  const bindings = /* @__PURE__ */ new Map();
  const requested = /* @__PURE__ */ new Set();
  const pending = [[task2.entry, false]];
  let unknown3 = false;
  while (pending.length) {
    const [id, recognitionOnly] = pending.pop();
    if (recognitionOnly ? seen.reached.has(id) : executed.has(id)) continue;
    const node = lookup(id);
    if (!node) {
      if (typeof id === "string" && id) missing.add(id);
      else unknown3 = true;
      continue;
    }
    if (!recognitionOnly && !node.enabled) continue;
    if (!seen.reached.has(id)) {
      seen.reached.add(id);
      if (node.reco.builtin) seen.builtin.add(id);
      if (node.reco.custom) seen.custom.add(id);
      if (node.reco.unknown) unknown3 = true;
      for (const ref of node.reco.refs) pending.push([ref, true]);
    }
    if (recognitionOnly) continue;
    const edges = candidates(node, lookup);
    executed.set(id, edges);
    if (node.actionBuiltin) seen.builtin.add(id);
    if (node.actionCustom) seen.custom.add(id);
    if (node.actionUnknown) unknown3 = true;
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
  for (const [source, edges] of executed) {
    const targets = /* @__PURE__ */ new Set();
    for (const edge of edges) {
      const names = edge.anchor ? bindings.get(edge.name) ?? [] : [edge.name];
      for (const target of names) {
        if (executed.has(target)) targets.add(target);
      }
      if (targets.size > 1) {
        branches++;
        aggregate?.branches.add(source);
        break;
      }
    }
  }
  includeEvidence(union, seen);
  const result = taskSummary(task2, seen, branches, missing, unknown3);
  if (aggregate) {
    includeEvidence(aggregate.seen, seen);
    for (const id of missing) aggregate.missing.add(id);
    if (result.kind === "unknown") aggregate.unknown = true;
  }
  return result;
}
function taskSummary({ name: name2, entry }, seen, branches, missing, unknown3) {
  const builtin = seen.builtin.size;
  const custom = seen.custom.size;
  let kind = "unknown";
  if (!unknown3 && !missing.size) {
    if (builtin) kind = custom ? "mixed" : "builtin";
    else if (custom) kind = "delegated";
  }
  return {
    name: name2,
    entry,
    kind,
    reachableNames: [...seen.reached],
    reachable: seen.reached.size,
    builtin,
    custom,
    branches,
    missing: [...missing].sort(),
    builtinExample: seen.builtin.values().next().value ?? null,
    customExample: seen.custom.values().next().value ?? null
  };
}
function createGraphAggregate() {
  const names = /* @__PURE__ */ new Set();
  const external = /* @__PURE__ */ new Set();
  const tasks = /* @__PURE__ */ new Map();
  return {
    addNodes(all, custom) {
      for (const id of all) names.add(id);
      for (const id of custom) external.add(id);
    },
    task({ taskId, name: name2, entry }) {
      if (!Number.isInteger(taskId)) throw new Error("Missing PI task ID for " + name2);
      if (!tasks.has(taskId)) {
        tasks.set(taskId, {
          name: name2,
          entry,
          seen: evidence(),
          branches: /* @__PURE__ */ new Set(),
          missing: /* @__PURE__ */ new Set(),
          unknown: false
        });
      }
      return tasks.get(taskId);
    },
    finish() {
      const union = evidence();
      const rows = [...tasks.keys()].sort((a, b) => a - b).map((id) => {
        const t = tasks.get(id);
        includeEvidence(union, t.seen);
        return taskSummary(t, t.seen, t.branches.size, t.missing, t.unknown);
      });
      return graphSummary(names, external, union, rows);
    }
  };
}
function analyzeGraph(nodes, entries, aggregate) {
  const graph = /* @__PURE__ */ new Map();
  const names = /* @__PURE__ */ new Set();
  const external = /* @__PURE__ */ new Set();
  const union = evidence();
  function register(map, name2, data) {
    if (!object(data) || name2.startsWith("$")) return;
    const node = describe(name2, data);
    names.add(name2);
    if (node.reco.custom || node.actionCustom) external.add(name2);
    map.set(name2, node);
  }
  for (const [name2, data] of Object.entries(nodes)) register(graph, name2, data);
  const tasks = entries.map((task2) => {
    const overrides = /* @__PURE__ */ new Map();
    for (const [name2, patch] of Object.entries(task2.override ?? {})) {
      if (!object(patch)) continue;
      const base = Object.hasOwn(nodes, name2) ? nodes[name2] : void 0;
      register(overrides, name2, applyOverride(base, patch));
    }
    return trace(task2, (id) => overrides.get(id) ?? graph.get(id), union, aggregate?.task(task2));
  });
  aggregate?.addNodes(names, external);
  return graphSummary(names, external, union, tasks);
}
function graphSummary(names, external, union, tasks) {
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

// src/profiles.js
var list2 = (v) => Array.isArray(v) ? v : v == null ? [] : [v];
var object2 = (v) => v != null && typeof v === "object" && !Array.isArray(v);
var fields = ["recognition", "action"];
var operation = (value) => object2(value) ? value.type : value;
var params = (value) => value?.param ?? value;
function mergeNode(previous = {}, patch) {
  const merged = { ...previous, ...patch };
  if (Object.hasOwn(patch, "enabled") && !Object.hasOwn(patch, "enable")) delete merged.enable;
  if (object2(patch.attach)) merged.attach = { ...previous.attach, ...patch.attach };
  for (const key of fields) {
    const before = previous[key];
    const after = patch[key];
    if (after == null) continue;
    const type = operation(after);
    if (type && type !== "Default" && operation(before) && type !== operation(before)) continue;
    if (object2(before) || object2(after)) {
      const inherited = object2(before) ? params(before) : {};
      merged[key] = {
        type: type && type !== "Default" ? type : operation(before),
        param: { ...inherited, ...object2(after) ? params(after) : {} }
      };
    } else if (type === "Default" && before) merged[key] = before;
  }
  return merged;
}
function mergeDefaults(previous = {}, incoming = {}) {
  const defaults = { ...previous };
  for (const [key, patch] of Object.entries(incoming)) {
    if (!object2(patch) || key.startsWith("$")) continue;
    const before = Object.hasOwn(previous, key) ? previous[key] : {};
    Object.defineProperty(defaults, key, {
      value: mergeNode(before, patch),
      enumerable: true,
      configurable: true,
      writable: true
    });
  }
  return defaults;
}
function applyDefaults(node, defaults = {}) {
  const base = defaults.Default ?? {};
  const result = mergeNode(base, node);
  for (const key of fields) {
    const type = operation(result[key]);
    if (!type || !Object.hasOwn(defaults, type)) continue;
    const specific = defaults[type];
    const { recognition: recognition2, action, ...flat } = specific;
    const component = key === "recognition" ? recognition2 : action;
    const extra = object2(component) ? params(component) : flat;
    if (object2(result[key])) {
      const supplied = object2(node[key]) ? params(node[key]) : {};
      result[key] = { type, param: { ...params(result[key]), ...extra, ...supplied } };
    } else {
      for (const [name2, value] of Object.entries(extra)) {
        if (!Object.hasOwn(node, name2) && name2 !== "__proto__") result[name2] = value;
      }
    }
  }
  return result;
}
function inputValue(field4) {
  if (field4.password || field4.default == null) return void 0;
  const value = String(field4.default);
  switch (field4.pipeline_type ?? "string") {
    case "string":
      return value;
    case "int":
      return /^[+-]?\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : void 0;
    case "bool":
      if (/^(?:1|true)$/i.test(value)) return true;
      if (/^(?:0|false)$/i.test(value)) return false;
      return void 0;
    default:
      return void 0;
  }
}
function hotkeyCode(key, controller) {
  if (!key || !(controller.use_win32_vk_code || ["Win32", "Browser", "Win32ChildSession"].includes(controller.type)))
    return void 0;
  if (/^[A-Z0-9]$/.test(key)) return key.charCodeAt(0);
  if (/^F(?:[1-9]|1\d|2[0-4])$/.test(key)) return 111 + Number(key.slice(1));
  return { CTRL: 17, SHIFT: 16, ALT: 18, SPACE: 32, ENTER: 13, TAB: 9, ESC: 27, ESCAPE: 27 }[key];
}
function renderInput(option, controller, issue) {
  const values2 = /* @__PURE__ */ new Map();
  for (const field4 of list2(option.inputs)) values2.set(field4.name, inputValue(field4));
  for (const field4 of list2(option.hotkeys)) {
    const keys = String(field4.default ?? "").toUpperCase().split("+").map((v) => v.trim());
    const primary = hotkeyCode(keys.pop(), controller);
    values2.set(field4.name, primary);
    values2.set(field4.name + ".primary", primary);
    for (const i2 of [0, 1]) values2.set(field4.name + ".modifier" + (i2 + 1), hotkeyCode(keys[i2], controller));
  }
  function substitute(v) {
    if (Array.isArray(v)) {
      const items = v.map(substitute);
      return items.includes(void 0) ? void 0 : items;
    }
    if (object2(v))
      return Object.fromEntries(
        Object.entries(v).map(([k, value]) => [k, substitute(value)]).filter(([, value]) => value !== void 0)
      );
    if (typeof v !== "string") return v;
    let missing = false;
    let exact;
    const text = v.replace(/\{([^{}]+)\}(\.(?:primary|modifier[12]))?/g, (match, name2, suffix) => {
      const key = name2 + (suffix ?? "");
      if (!values2.has(key)) return match;
      const value = values2.get(key);
      if (value === void 0) {
        issue("无法静态确定输入或按键 " + key);
        missing = true;
      } else if (match === v) exact = value;
      return String(value);
    });
    return missing ? void 0 : exact ?? text;
  }
  return substitute(option.pipeline_override);
}
function permitted(filter, name2) {
  return !name2 || filter == null || list2(filter).includes(name2);
}
function commonPatch(items) {
  if (!items.length || !items.every(object2)) return {};
  const shared = [];
  for (const [key, value] of Object.entries(items[0])) {
    if (!items.every((x) => Object.hasOwn(x, key))) continue;
    const values2 = items.map((x) => x[key]);
    if (values2.every((v) => JSON.stringify(v) === JSON.stringify(value))) shared.push([key, value]);
    else if (values2.every(object2) && !["custom_action_param", "custom_recognition_param"].includes(key)) {
      const child = commonPatch(values2);
      if (Object.keys(child).length) shared.push([key, child]);
    }
  }
  return Object.fromEntries(shared);
}
function selectedCases(option, issue) {
  const type = option.type ?? "select";
  const checkbox = type === "checkbox";
  if (!["switch", "select", "checkbox"].includes(type)) {
    issue("未知选项类型 " + type);
    return [];
  }
  if (option.default_case == null && !checkbox) {
    issue("未声明 default_case，仅合并所有候选共有的字段");
    return list2(option.cases).length > 1 ? [{ pipeline_override: commonPatch(list2(option.cases).map((item) => item.pipeline_override ?? {})) }] : [];
  }
  if (option.default_case != null && Array.isArray(option.default_case) !== checkbox) {
    issue("default_case 类型无效");
    return [];
  }
  const wanted = new Set(list2(option.default_case));
  if (checkbox && (wanted.size < (option.min_count ?? 0) || wanted.size > (option.max_count ?? Infinity))) {
    issue("默认勾选数不符合 min_count / max_count");
    return [];
  }
  const selected = list2(option.cases).filter((item) => wanted.has(item.name));
  if (selected.length !== wanted.size) issue("default_case 与 cases 不匹配");
  return selected;
}
function warnProfileIssues(warnings, count) {
  if (count) warnings.push(count + " 个任务存在无法确定的选项默认值或配置问题，详见任务的 profileIssues。");
}
function resolveTasks({ pi, fragments, resource = {}, controller = {}, nodes = {}, warnings }) {
  const records = fragments ?? [{ path: "interface.json", data: pi }];
  const options = /* @__PURE__ */ new Map();
  const global = /* @__PURE__ */ new Set();
  for (const { path, data } of records) {
    for (const key of list2(data.global_option)) global.add(key);
    for (const [key, option] of Object.entries(data.option ?? {})) options.set(key, { path, option });
  }
  const active = (item) => permitted(item.resource, resource.name) && permitted(item.controller, controller.name);
  const entries = [];
  const names = /* @__PURE__ */ new Set();
  let totalTasks = 0;
  for (const { path, data } of records) {
    for (const task2 of list2(data.task)) {
      let apply = function(value, source) {
        for (const [id, patch] of Object.entries(value ?? {})) {
          if (id.startsWith("$")) continue;
          if (!object2(patch)) {
            issues.add(source + " 中的节点覆盖无效：" + id);
            continue;
          }
          const old = override[id] ?? (Object.hasOwn(nodes, id) ? nodes[id] : void 0);
          override[id] = mergeNode(old, patch);
          const paths = overrideSources[id] ??= [];
          if (!paths.includes(source)) paths.push(source);
        }
      };
      if (!object2(task2) || typeof task2.entry !== "string" || !task2.entry)
        throw new Error("Invalid task entry in " + path);
      const taskId = totalTasks++;
      if (!active(task2)) continue;
      const name2 = String(task2.name || task2.entry);
      if (names.has(name2)) throw new Error("Duplicate task name: " + name2);
      names.add(name2);
      const issues = /* @__PURE__ */ new Set();
      const override = /* @__PURE__ */ Object.create(null);
      const overrideSources = /* @__PURE__ */ Object.create(null);
      const processing = /* @__PURE__ */ new Set();
      const processOption = (key) => {
        if (typeof key !== "string" || !key) return;
        if (processing.has(key)) {
          issues.add("循环引用选项 " + key);
          return;
        }
        const record2 = options.get(key);
        if (!record2 || !object2(record2.option)) {
          issues.add("未找到选项 " + key);
          return;
        }
        const { option, path: source } = record2;
        if (!active(option)) return;
        processing.add(key);
        const issue = (message) => issues.add(key + "：" + message);
        if (option.type === "input" || option.type === "hotkey") {
          apply(renderInput(option, controller, issue), source);
        } else {
          for (const item of selectedCases(option, issue)) {
            apply(item.pipeline_override, source);
            for (const child of list2(item.option)) processOption(child);
          }
        }
        processing.delete(key);
      };
      for (const key of global) processOption(key);
      for (const key of list2(resource.option)) processOption(key);
      for (const key of list2(controller.option)) processOption(key);
      for (const key of list2(task2.option)) processOption(key);
      apply(task2.pipeline_override, path);
      entries.push({
        taskId,
        name: name2,
        entry: task2.entry,
        path,
        override,
        overrideSources,
        profileIssues: [...issues]
      });
    }
  }
  if (warnings) warnProfileIssues(warnings, entries.filter((item) => item.profileIssues.length).length);
  return { entries, totalTasks };
}

// src/sources.js
var languagesByExtension = /* @__PURE__ */ new Map();
for (const [name2, extensions] of Object.entries({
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
  for (const extension of extensions.split(" ")) languagesByExtension.set(extension, name2);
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
  const languages2 = {};
  const pipelineFiles = [];
  const agentFiles = [];
  const seen = /* @__PURE__ */ new Set();
  let pipelineBytes = 0;
  let agentBytes = 0;
  for (const { path, bytes: bytes2 } of files) {
    if (seen.has(path) || excluded(path)) continue;
    seen.add(path);
    const extension = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
    if ((extension === "json" || extension === "jsonc") && isPipeline(path)) {
      pipelineFiles.push(path);
      pipelineBytes += bytes2;
    } else {
      const language = languagesByExtension.get(extension);
      if (!language || ignoredSource.test(path) || !isAgent(path)) continue;
      agentFiles.push(path);
      agentBytes += bytes2;
      languages2[language] = (languages2[language] ?? 0) + bytes2;
    }
  }
  const total = pipelineBytes + agentBytes;
  return {
    pipelineBytes,
    agentBytes,
    pipelineShare: total === 0 ? null : pipelineBytes / total,
    languages: languages2,
    pipelineFiles: pipelineFiles.sort(),
    agentFiles: agentFiles.sort()
  };
}

// node_modules/web-tree-sitter/tree-sitter.js
var __defProp2 = Object.defineProperty;
var __name = (target, value) => __defProp2(target, "name", { value, configurable: true });
var SIZE_OF_SHORT = 2;
var SIZE_OF_INT = 4;
var SIZE_OF_CURSOR = 4 * SIZE_OF_INT;
var SIZE_OF_NODE = 5 * SIZE_OF_INT;
var SIZE_OF_POINT = 2 * SIZE_OF_INT;
var SIZE_OF_RANGE = 2 * SIZE_OF_INT + 2 * SIZE_OF_POINT;
var ZERO_POINT = { row: 0, column: 0 };
var INTERNAL = /* @__PURE__ */ Symbol("INTERNAL");
function assertInternal(x) {
  if (x !== INTERNAL) throw new Error("Illegal constructor");
}
__name(assertInternal, "assertInternal");
function isPoint(point) {
  return !!point && typeof point.row === "number" && typeof point.column === "number";
}
__name(isPoint, "isPoint");
function setModule(module2) {
  C = module2;
}
__name(setModule, "setModule");
var C;
var LookaheadIterator = class {
  static {
    __name(this, "LookaheadIterator");
  }
  /** @internal */
  [0] = 0;
  // Internal handle for WASM
  /** @internal */
  language;
  /** @internal */
  constructor(internal, address, language) {
    assertInternal(internal);
    this[0] = address;
    this.language = language;
  }
  /** Get the current symbol of the lookahead iterator. */
  get currentTypeId() {
    return C._ts_lookahead_iterator_current_symbol(this[0]);
  }
  /** Get the current symbol name of the lookahead iterator. */
  get currentType() {
    return this.language.types[this.currentTypeId] || "ERROR";
  }
  /** Delete the lookahead iterator, freeing its resources. */
  delete() {
    C._ts_lookahead_iterator_delete(this[0]);
    this[0] = 0;
  }
  /**
   * Reset the lookahead iterator.
   *
   * This returns `true` if the language was set successfully and `false`
   * otherwise.
   */
  reset(language, stateId) {
    if (C._ts_lookahead_iterator_reset(this[0], language[0], stateId)) {
      this.language = language;
      return true;
    }
    return false;
  }
  /**
   * Reset the lookahead iterator to another state.
   *
   * This returns `true` if the iterator was reset to the given state and
   * `false` otherwise.
   */
  resetState(stateId) {
    return Boolean(C._ts_lookahead_iterator_reset_state(this[0], stateId));
  }
  /**
   * Returns an iterator that iterates over the symbols of the lookahead iterator.
   *
   * The iterator will yield the current symbol name as a string for each step
   * until there are no more symbols to iterate over.
   */
  [Symbol.iterator]() {
    return {
      next: /* @__PURE__ */ __name(() => {
        if (C._ts_lookahead_iterator_next(this[0])) {
          return { done: false, value: this.currentType };
        }
        return { done: true, value: "" };
      }, "next")
    };
  }
};
function getText(tree, startIndex, endIndex, startPosition) {
  const length = endIndex - startIndex;
  let result = tree.textCallback(startIndex, startPosition);
  if (result) {
    startIndex += result.length;
    while (startIndex < endIndex) {
      const string = tree.textCallback(startIndex, startPosition);
      if (string && string.length > 0) {
        startIndex += string.length;
        result += string;
      } else {
        break;
      }
    }
    if (startIndex > endIndex) {
      result = result.slice(0, length);
    }
  }
  return result ?? "";
}
__name(getText, "getText");
var Tree = class _Tree {
  static {
    __name(this, "Tree");
  }
  /** @internal */
  [0] = 0;
  // Internal handle for WASM
  /** @internal */
  textCallback;
  /** The language that was used to parse the syntax tree. */
  language;
  /** @internal */
  constructor(internal, address, language, textCallback) {
    assertInternal(internal);
    this[0] = address;
    this.language = language;
    this.textCallback = textCallback;
  }
  /** Create a shallow copy of the syntax tree. This is very fast. */
  copy() {
    const address = C._ts_tree_copy(this[0]);
    return new _Tree(INTERNAL, address, this.language, this.textCallback);
  }
  /** Delete the syntax tree, freeing its resources. */
  delete() {
    C._ts_tree_delete(this[0]);
    this[0] = 0;
  }
  /** Get the root node of the syntax tree. */
  get rootNode() {
    C._ts_tree_root_node_wasm(this[0]);
    return unmarshalNode(this);
  }
  /**
   * Get the root node of the syntax tree, but with its position shifted
   * forward by the given offset.
   */
  rootNodeWithOffset(offsetBytes, offsetExtent) {
    const address = TRANSFER_BUFFER + SIZE_OF_NODE;
    C.setValue(address, offsetBytes, "i32");
    marshalPoint(address + SIZE_OF_INT, offsetExtent);
    C._ts_tree_root_node_with_offset_wasm(this[0]);
    return unmarshalNode(this);
  }
  /**
   * Edit the syntax tree to keep it in sync with source code that has been
   * edited.
   *
   * You must describe the edit both in terms of byte offsets and in terms of
   * row/column coordinates.
   */
  edit(edit) {
    marshalEdit(edit);
    C._ts_tree_edit_wasm(this[0]);
  }
  /** Create a new {@link TreeCursor} starting from the root of the tree. */
  walk() {
    return this.rootNode.walk();
  }
  /**
   * Compare this old edited syntax tree to a new syntax tree representing
   * the same document, returning a sequence of ranges whose syntactic
   * structure has changed.
   *
   * For this to work correctly, this syntax tree must have been edited such
   * that its ranges match up to the new tree. Generally, you'll want to
   * call this method right after calling one of the [`Parser::parse`]
   * functions. Call it on the old tree that was passed to parse, and
   * pass the new tree that was returned from `parse`.
   */
  getChangedRanges(other) {
    if (!(other instanceof _Tree)) {
      throw new TypeError("Argument must be a Tree");
    }
    C._ts_tree_get_changed_ranges_wasm(this[0], other[0]);
    const count = C.getValue(TRANSFER_BUFFER, "i32");
    const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const result = new Array(count);
    if (count > 0) {
      let address = buffer;
      for (let i2 = 0; i2 < count; i2++) {
        result[i2] = unmarshalRange(address);
        address += SIZE_OF_RANGE;
      }
      C._free(buffer);
    }
    return result;
  }
  /** Get the included ranges that were used to parse the syntax tree. */
  getIncludedRanges() {
    C._ts_tree_included_ranges_wasm(this[0]);
    const count = C.getValue(TRANSFER_BUFFER, "i32");
    const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const result = new Array(count);
    if (count > 0) {
      let address = buffer;
      for (let i2 = 0; i2 < count; i2++) {
        result[i2] = unmarshalRange(address);
        address += SIZE_OF_RANGE;
      }
      C._free(buffer);
    }
    return result;
  }
};
var TreeCursor = class _TreeCursor {
  static {
    __name(this, "TreeCursor");
  }
  /** @internal */
  // @ts-expect-error: never read
  [0] = 0;
  // Internal handle for Wasm
  /** @internal */
  // @ts-expect-error: never read
  [1] = 0;
  // Internal handle for Wasm
  /** @internal */
  // @ts-expect-error: never read
  [2] = 0;
  // Internal handle for Wasm
  /** @internal */
  // @ts-expect-error: never read
  [3] = 0;
  // Internal handle for Wasm
  /** @internal */
  tree;
  /** @internal */
  constructor(internal, tree) {
    assertInternal(internal);
    this.tree = tree;
    unmarshalTreeCursor(this);
  }
  /** Creates a deep copy of the tree cursor. This allocates new memory. */
  copy() {
    const copy = new _TreeCursor(INTERNAL, this.tree);
    C._ts_tree_cursor_copy_wasm(this.tree[0]);
    unmarshalTreeCursor(copy);
    return copy;
  }
  /** Delete the tree cursor, freeing its resources. */
  delete() {
    marshalTreeCursor(this);
    C._ts_tree_cursor_delete_wasm(this.tree[0]);
    this[0] = this[1] = this[2] = 0;
  }
  /** Get the tree cursor's current {@link Node}. */
  get currentNode() {
    marshalTreeCursor(this);
    C._ts_tree_cursor_current_node_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /**
   * Get the numerical field id of this tree cursor's current node.
   *
   * See also {@link TreeCursor#currentFieldName}.
   */
  get currentFieldId() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_field_id_wasm(this.tree[0]);
  }
  /** Get the field name of this tree cursor's current node. */
  get currentFieldName() {
    return this.tree.language.fields[this.currentFieldId];
  }
  /**
   * Get the depth of the cursor's current node relative to the original
   * node that the cursor was constructed with.
   */
  get currentDepth() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_depth_wasm(this.tree[0]);
  }
  /**
   * Get the index of the cursor's current node out of all of the
   * descendants of the original node that the cursor was constructed with.
   */
  get currentDescendantIndex() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_descendant_index_wasm(this.tree[0]);
  }
  /** Get the type of the cursor's current node. */
  get nodeType() {
    return this.tree.language.types[this.nodeTypeId] || "ERROR";
  }
  /** Get the type id of the cursor's current node. */
  get nodeTypeId() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_node_type_id_wasm(this.tree[0]);
  }
  /** Get the state id of the cursor's current node. */
  get nodeStateId() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_node_state_id_wasm(this.tree[0]);
  }
  /** Get the id of the cursor's current node. */
  get nodeId() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_node_id_wasm(this.tree[0]);
  }
  /**
   * Check if the cursor's current node is *named*.
   *
   * Named nodes correspond to named rules in the grammar, whereas
   * *anonymous* nodes correspond to string literals in the grammar.
   */
  get nodeIsNamed() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_node_is_named_wasm(this.tree[0]) === 1;
  }
  /**
   * Check if the cursor's current node is *missing*.
   *
   * Missing nodes are inserted by the parser in order to recover from
   * certain kinds of syntax errors.
   */
  get nodeIsMissing() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_current_node_is_missing_wasm(this.tree[0]) === 1;
  }
  /** Get the string content of the cursor's current node. */
  get nodeText() {
    marshalTreeCursor(this);
    const startIndex = C._ts_tree_cursor_start_index_wasm(this.tree[0]);
    const endIndex = C._ts_tree_cursor_end_index_wasm(this.tree[0]);
    C._ts_tree_cursor_start_position_wasm(this.tree[0]);
    const startPosition = unmarshalPoint(TRANSFER_BUFFER);
    return getText(this.tree, startIndex, endIndex, startPosition);
  }
  /** Get the start position of the cursor's current node. */
  get startPosition() {
    marshalTreeCursor(this);
    C._ts_tree_cursor_start_position_wasm(this.tree[0]);
    return unmarshalPoint(TRANSFER_BUFFER);
  }
  /** Get the end position of the cursor's current node. */
  get endPosition() {
    marshalTreeCursor(this);
    C._ts_tree_cursor_end_position_wasm(this.tree[0]);
    return unmarshalPoint(TRANSFER_BUFFER);
  }
  /** Get the start index of the cursor's current node. */
  get startIndex() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_start_index_wasm(this.tree[0]);
  }
  /** Get the end index of the cursor's current node. */
  get endIndex() {
    marshalTreeCursor(this);
    return C._ts_tree_cursor_end_index_wasm(this.tree[0]);
  }
  /**
   * Move this cursor to the first child of its current node.
   *
   * This returns `true` if the cursor successfully moved, and returns
   * `false` if there were no children.
   */
  gotoFirstChild() {
    marshalTreeCursor(this);
    const result = C._ts_tree_cursor_goto_first_child_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
    return result === 1;
  }
  /**
   * Move this cursor to the last child of its current node.
   *
   * This returns `true` if the cursor successfully moved, and returns
   * `false` if there were no children.
   *
   * Note that this function may be slower than
   * {@link TreeCursor#gotoFirstChild} because it needs to
   * iterate through all the children to compute the child's position.
   */
  gotoLastChild() {
    marshalTreeCursor(this);
    const result = C._ts_tree_cursor_goto_last_child_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
    return result === 1;
  }
  /**
   * Move this cursor to the parent of its current node.
   *
   * This returns `true` if the cursor successfully moved, and returns
   * `false` if there was no parent node (the cursor was already on the
   * root node).
   *
   * Note that the node the cursor was constructed with is considered the root
   * of the cursor, and the cursor cannot walk outside this node.
   */
  gotoParent() {
    marshalTreeCursor(this);
    const result = C._ts_tree_cursor_goto_parent_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
    return result === 1;
  }
  /**
   * Move this cursor to the next sibling of its current node.
   *
   * This returns `true` if the cursor successfully moved, and returns
   * `false` if there was no next sibling node.
   *
   * Note that the node the cursor was constructed with is considered the root
   * of the cursor, and the cursor cannot walk outside this node.
   */
  gotoNextSibling() {
    marshalTreeCursor(this);
    const result = C._ts_tree_cursor_goto_next_sibling_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
    return result === 1;
  }
  /**
   * Move this cursor to the previous sibling of its current node.
   *
   * This returns `true` if the cursor successfully moved, and returns
   * `false` if there was no previous sibling node.
   *
   * Note that this function may be slower than
   * {@link TreeCursor#gotoNextSibling} due to how node
   * positions are stored. In the worst case, this will need to iterate
   * through all the children up to the previous sibling node to recalculate
   * its position. Also note that the node the cursor was constructed with is
   * considered the root of the cursor, and the cursor cannot walk outside this node.
   */
  gotoPreviousSibling() {
    marshalTreeCursor(this);
    const result = C._ts_tree_cursor_goto_previous_sibling_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
    return result === 1;
  }
  /**
   * Move the cursor to the node that is the nth descendant of
   * the original node that the cursor was constructed with, where
   * zero represents the original node itself.
   */
  gotoDescendant(goalDescendantIndex) {
    marshalTreeCursor(this);
    C._ts_tree_cursor_goto_descendant_wasm(this.tree[0], goalDescendantIndex);
    unmarshalTreeCursor(this);
  }
  /**
   * Move this cursor to the first child of its current node that contains or
   * starts after the given byte offset.
   *
   * This returns `true` if the cursor successfully moved to a child node, and returns
   * `false` if no such child was found.
   */
  gotoFirstChildForIndex(goalIndex) {
    marshalTreeCursor(this);
    C.setValue(TRANSFER_BUFFER + SIZE_OF_CURSOR, goalIndex, "i32");
    const result = C._ts_tree_cursor_goto_first_child_for_index_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
    return result === 1;
  }
  /**
   * Move this cursor to the first child of its current node that contains or
   * starts after the given byte offset.
   *
   * This returns the index of the child node if one was found, and returns
   * `null` if no such child was found.
   */
  gotoFirstChildForPosition(goalPosition) {
    marshalTreeCursor(this);
    marshalPoint(TRANSFER_BUFFER + SIZE_OF_CURSOR, goalPosition);
    const result = C._ts_tree_cursor_goto_first_child_for_position_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
    return result === 1;
  }
  /**
   * Re-initialize this tree cursor to start at the original node that the
   * cursor was constructed with.
   */
  reset(node) {
    marshalNode(node);
    marshalTreeCursor(this, TRANSFER_BUFFER + SIZE_OF_NODE);
    C._ts_tree_cursor_reset_wasm(this.tree[0]);
    unmarshalTreeCursor(this);
  }
  /**
   * Re-initialize a tree cursor to the same position as another cursor.
   *
   * Unlike {@link TreeCursor#reset}, this will not lose parent
   * information and allows reusing already created cursors.
   */
  resetTo(cursor) {
    marshalTreeCursor(this, TRANSFER_BUFFER);
    marshalTreeCursor(cursor, TRANSFER_BUFFER + SIZE_OF_CURSOR);
    C._ts_tree_cursor_reset_to_wasm(this.tree[0], cursor.tree[0]);
    unmarshalTreeCursor(this);
  }
};
var Node = class {
  static {
    __name(this, "Node");
  }
  /** @internal */
  // @ts-expect-error: never read
  [0] = 0;
  // Internal handle for Wasm
  /** @internal */
  _children;
  /** @internal */
  _namedChildren;
  /** @internal */
  constructor(internal, {
    id,
    tree,
    startIndex,
    startPosition,
    other
  }) {
    assertInternal(internal);
    this[0] = other;
    this.id = id;
    this.tree = tree;
    this.startIndex = startIndex;
    this.startPosition = startPosition;
  }
  /**
   * The numeric id for this node that is unique.
   *
   * Within a given syntax tree, no two nodes have the same id. However:
   *
   * * If a new tree is created based on an older tree, and a node from the old tree is reused in
   *   the process, then that node will have the same id in both trees.
   *
   * * A node not marked as having changes does not guarantee it was reused.
   *
   * * If a node is marked as having changed in the old tree, it will not be reused.
   */
  id;
  /** The byte index where this node starts. */
  startIndex;
  /** The position where this node starts. */
  startPosition;
  /** The tree that this node belongs to. */
  tree;
  /** Get this node's type as a numerical id. */
  get typeId() {
    marshalNode(this);
    return C._ts_node_symbol_wasm(this.tree[0]);
  }
  /**
   * Get the node's type as a numerical id as it appears in the grammar,
   * ignoring aliases.
   */
  get grammarId() {
    marshalNode(this);
    return C._ts_node_grammar_symbol_wasm(this.tree[0]);
  }
  /** Get this node's type as a string. */
  get type() {
    return this.tree.language.types[this.typeId] || "ERROR";
  }
  /**
   * Get this node's symbol name as it appears in the grammar, ignoring
   * aliases as a string.
   */
  get grammarType() {
    return this.tree.language.types[this.grammarId] || "ERROR";
  }
  /**
   * Check if this node is *named*.
   *
   * Named nodes correspond to named rules in the grammar, whereas
   * *anonymous* nodes correspond to string literals in the grammar.
   */
  get isNamed() {
    marshalNode(this);
    return C._ts_node_is_named_wasm(this.tree[0]) === 1;
  }
  /**
   * Check if this node is *extra*.
   *
   * Extra nodes represent things like comments, which are not required
   * by the grammar, but can appear anywhere.
   */
  get isExtra() {
    marshalNode(this);
    return C._ts_node_is_extra_wasm(this.tree[0]) === 1;
  }
  /**
   * Check if this node represents a syntax error.
   *
   * Syntax errors represent parts of the code that could not be incorporated
   * into a valid syntax tree.
   */
  get isError() {
    marshalNode(this);
    return C._ts_node_is_error_wasm(this.tree[0]) === 1;
  }
  /**
   * Check if this node is *missing*.
   *
   * Missing nodes are inserted by the parser in order to recover from
   * certain kinds of syntax errors.
   */
  get isMissing() {
    marshalNode(this);
    return C._ts_node_is_missing_wasm(this.tree[0]) === 1;
  }
  /** Check if this node has been edited. */
  get hasChanges() {
    marshalNode(this);
    return C._ts_node_has_changes_wasm(this.tree[0]) === 1;
  }
  /**
   * Check if this node represents a syntax error or contains any syntax
   * errors anywhere within it.
   */
  get hasError() {
    marshalNode(this);
    return C._ts_node_has_error_wasm(this.tree[0]) === 1;
  }
  /** Get the byte index where this node ends. */
  get endIndex() {
    marshalNode(this);
    return C._ts_node_end_index_wasm(this.tree[0]);
  }
  /** Get the position where this node ends. */
  get endPosition() {
    marshalNode(this);
    C._ts_node_end_point_wasm(this.tree[0]);
    return unmarshalPoint(TRANSFER_BUFFER);
  }
  /** Get the string content of this node. */
  get text() {
    return getText(this.tree, this.startIndex, this.endIndex, this.startPosition);
  }
  /** Get this node's parse state. */
  get parseState() {
    marshalNode(this);
    return C._ts_node_parse_state_wasm(this.tree[0]);
  }
  /** Get the parse state after this node. */
  get nextParseState() {
    marshalNode(this);
    return C._ts_node_next_parse_state_wasm(this.tree[0]);
  }
  /** Check if this node is equal to another node. */
  equals(other) {
    return this.tree === other.tree && this.id === other.id;
  }
  /**
   * Get the node's child at the given index, where zero represents the first child.
   *
   * This method is fairly fast, but its cost is technically log(n), so if
   * you might be iterating over a long list of children, you should use
   * {@link Node#children} instead.
   */
  child(index) {
    marshalNode(this);
    C._ts_node_child_wasm(this.tree[0], index);
    return unmarshalNode(this.tree);
  }
  /**
   * Get this node's *named* child at the given index.
   *
   * See also {@link Node#isNamed}.
   * This method is fairly fast, but its cost is technically log(n), so if
   * you might be iterating over a long list of children, you should use
   * {@link Node#namedChildren} instead.
   */
  namedChild(index) {
    marshalNode(this);
    C._ts_node_named_child_wasm(this.tree[0], index);
    return unmarshalNode(this.tree);
  }
  /**
   * Get this node's child with the given numerical field id.
   *
   * See also {@link Node#childForFieldName}. You can
   * convert a field name to an id using {@link Language#fieldIdForName}.
   */
  childForFieldId(fieldId) {
    marshalNode(this);
    C._ts_node_child_by_field_id_wasm(this.tree[0], fieldId);
    return unmarshalNode(this.tree);
  }
  /**
   * Get the first child with the given field name.
   *
   * If multiple children may have the same field name, access them using
   * {@link Node#childrenForFieldName}.
   */
  childForFieldName(fieldName) {
    const fieldId = this.tree.language.fields.indexOf(fieldName);
    if (fieldId !== -1) return this.childForFieldId(fieldId);
    return null;
  }
  /** Get the field name of this node's child at the given index. */
  fieldNameForChild(index) {
    marshalNode(this);
    const address = C._ts_node_field_name_for_child_wasm(this.tree[0], index);
    if (!address) return null;
    return C.AsciiToString(address);
  }
  /** Get the field name of this node's named child at the given index. */
  fieldNameForNamedChild(index) {
    marshalNode(this);
    const address = C._ts_node_field_name_for_named_child_wasm(this.tree[0], index);
    if (!address) return null;
    return C.AsciiToString(address);
  }
  /**
   * Get an array of this node's children with a given field name.
   *
   * See also {@link Node#children}.
   */
  childrenForFieldName(fieldName) {
    const fieldId = this.tree.language.fields.indexOf(fieldName);
    if (fieldId !== -1 && fieldId !== 0) return this.childrenForFieldId(fieldId);
    return [];
  }
  /**
    * Get an array of this node's children with a given field id.
    *
    * See also {@link Node#childrenForFieldName}.
    */
  childrenForFieldId(fieldId) {
    marshalNode(this);
    C._ts_node_children_by_field_id_wasm(this.tree[0], fieldId);
    const count = C.getValue(TRANSFER_BUFFER, "i32");
    const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const result = new Array(count);
    if (count > 0) {
      let address = buffer;
      for (let i2 = 0; i2 < count; i2++) {
        result[i2] = unmarshalNode(this.tree, address);
        address += SIZE_OF_NODE;
      }
      C._free(buffer);
    }
    return result;
  }
  /** Get the node's first child that contains or starts after the given byte offset. */
  firstChildForIndex(index) {
    marshalNode(this);
    const address = TRANSFER_BUFFER + SIZE_OF_NODE;
    C.setValue(address, index, "i32");
    C._ts_node_first_child_for_byte_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get the node's first named child that contains or starts after the given byte offset. */
  firstNamedChildForIndex(index) {
    marshalNode(this);
    const address = TRANSFER_BUFFER + SIZE_OF_NODE;
    C.setValue(address, index, "i32");
    C._ts_node_first_named_child_for_byte_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get this node's number of children. */
  get childCount() {
    marshalNode(this);
    return C._ts_node_child_count_wasm(this.tree[0]);
  }
  /**
   * Get this node's number of *named* children.
   *
   * See also {@link Node#isNamed}.
   */
  get namedChildCount() {
    marshalNode(this);
    return C._ts_node_named_child_count_wasm(this.tree[0]);
  }
  /** Get this node's first child. */
  get firstChild() {
    return this.child(0);
  }
  /**
   * Get this node's first named child.
   *
   * See also {@link Node#isNamed}.
   */
  get firstNamedChild() {
    return this.namedChild(0);
  }
  /** Get this node's last child. */
  get lastChild() {
    return this.child(this.childCount - 1);
  }
  /**
   * Get this node's last named child.
   *
   * See also {@link Node#isNamed}.
   */
  get lastNamedChild() {
    return this.namedChild(this.namedChildCount - 1);
  }
  /**
   * Iterate over this node's children.
   *
   * If you're walking the tree recursively, you may want to use the
   * {@link TreeCursor} APIs directly instead.
   */
  get children() {
    if (!this._children) {
      marshalNode(this);
      C._ts_node_children_wasm(this.tree[0]);
      const count = C.getValue(TRANSFER_BUFFER, "i32");
      const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
      this._children = new Array(count);
      if (count > 0) {
        let address = buffer;
        for (let i2 = 0; i2 < count; i2++) {
          this._children[i2] = unmarshalNode(this.tree, address);
          address += SIZE_OF_NODE;
        }
        C._free(buffer);
      }
    }
    return this._children;
  }
  /**
   * Iterate over this node's named children.
   *
   * See also {@link Node#children}.
   */
  get namedChildren() {
    if (!this._namedChildren) {
      marshalNode(this);
      C._ts_node_named_children_wasm(this.tree[0]);
      const count = C.getValue(TRANSFER_BUFFER, "i32");
      const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
      this._namedChildren = new Array(count);
      if (count > 0) {
        let address = buffer;
        for (let i2 = 0; i2 < count; i2++) {
          this._namedChildren[i2] = unmarshalNode(this.tree, address);
          address += SIZE_OF_NODE;
        }
        C._free(buffer);
      }
    }
    return this._namedChildren;
  }
  /**
   * Get the descendants of this node that are the given type, or in the given types array.
   *
   * The types array should contain node type strings, which can be retrieved from {@link Language#types}.
   *
   * Additionally, a `startPosition` and `endPosition` can be passed in to restrict the search to a byte range.
   */
  descendantsOfType(types, startPosition = ZERO_POINT, endPosition = ZERO_POINT) {
    if (!Array.isArray(types)) types = [types];
    const symbols = [];
    const typesBySymbol = this.tree.language.types;
    for (const node_type of types) {
      if (node_type == "ERROR") {
        symbols.push(65535);
      }
    }
    for (let i2 = 0, n = typesBySymbol.length; i2 < n; i2++) {
      if (types.includes(typesBySymbol[i2])) {
        symbols.push(i2);
      }
    }
    const symbolsAddress = C._malloc(SIZE_OF_INT * symbols.length);
    for (let i2 = 0, n = symbols.length; i2 < n; i2++) {
      C.setValue(symbolsAddress + i2 * SIZE_OF_INT, symbols[i2], "i32");
    }
    marshalNode(this);
    C._ts_node_descendants_of_type_wasm(
      this.tree[0],
      symbolsAddress,
      symbols.length,
      startPosition.row,
      startPosition.column,
      endPosition.row,
      endPosition.column
    );
    const descendantCount = C.getValue(TRANSFER_BUFFER, "i32");
    const descendantAddress = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const result = new Array(descendantCount);
    if (descendantCount > 0) {
      let address = descendantAddress;
      for (let i2 = 0; i2 < descendantCount; i2++) {
        result[i2] = unmarshalNode(this.tree, address);
        address += SIZE_OF_NODE;
      }
    }
    C._free(descendantAddress);
    C._free(symbolsAddress);
    return result;
  }
  /** Get this node's next sibling. */
  get nextSibling() {
    marshalNode(this);
    C._ts_node_next_sibling_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get this node's previous sibling. */
  get previousSibling() {
    marshalNode(this);
    C._ts_node_prev_sibling_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /**
   * Get this node's next *named* sibling.
   *
   * See also {@link Node#isNamed}.
   */
  get nextNamedSibling() {
    marshalNode(this);
    C._ts_node_next_named_sibling_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /**
   * Get this node's previous *named* sibling.
   *
   * See also {@link Node#isNamed}.
   */
  get previousNamedSibling() {
    marshalNode(this);
    C._ts_node_prev_named_sibling_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get the node's number of descendants, including one for the node itself. */
  get descendantCount() {
    marshalNode(this);
    return C._ts_node_descendant_count_wasm(this.tree[0]);
  }
  /**
   * Get this node's immediate parent.
   * Prefer {@link Node#childWithDescendant} for iterating over this node's ancestors.
   */
  get parent() {
    marshalNode(this);
    C._ts_node_parent_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /**
   * Get the node that contains `descendant`.
   *
   * Note that this can return `descendant` itself.
   */
  childWithDescendant(descendant) {
    marshalNode(this);
    marshalNode(descendant, 1);
    C._ts_node_child_with_descendant_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get the smallest node within this node that spans the given byte range. */
  descendantForIndex(start2, end = start2) {
    if (typeof start2 !== "number" || typeof end !== "number") {
      throw new Error("Arguments must be numbers");
    }
    marshalNode(this);
    const address = TRANSFER_BUFFER + SIZE_OF_NODE;
    C.setValue(address, start2, "i32");
    C.setValue(address + SIZE_OF_INT, end, "i32");
    C._ts_node_descendant_for_index_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get the smallest named node within this node that spans the given byte range. */
  namedDescendantForIndex(start2, end = start2) {
    if (typeof start2 !== "number" || typeof end !== "number") {
      throw new Error("Arguments must be numbers");
    }
    marshalNode(this);
    const address = TRANSFER_BUFFER + SIZE_OF_NODE;
    C.setValue(address, start2, "i32");
    C.setValue(address + SIZE_OF_INT, end, "i32");
    C._ts_node_named_descendant_for_index_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get the smallest node within this node that spans the given point range. */
  descendantForPosition(start2, end = start2) {
    if (!isPoint(start2) || !isPoint(end)) {
      throw new Error("Arguments must be {row, column} objects");
    }
    marshalNode(this);
    const address = TRANSFER_BUFFER + SIZE_OF_NODE;
    marshalPoint(address, start2);
    marshalPoint(address + SIZE_OF_POINT, end);
    C._ts_node_descendant_for_position_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /** Get the smallest named node within this node that spans the given point range. */
  namedDescendantForPosition(start2, end = start2) {
    if (!isPoint(start2) || !isPoint(end)) {
      throw new Error("Arguments must be {row, column} objects");
    }
    marshalNode(this);
    const address = TRANSFER_BUFFER + SIZE_OF_NODE;
    marshalPoint(address, start2);
    marshalPoint(address + SIZE_OF_POINT, end);
    C._ts_node_named_descendant_for_position_wasm(this.tree[0]);
    return unmarshalNode(this.tree);
  }
  /**
   * Create a new {@link TreeCursor} starting from this node.
   *
   * Note that the given node is considered the root of the cursor,
   * and the cursor cannot walk outside this node.
   */
  walk() {
    marshalNode(this);
    C._ts_tree_cursor_new_wasm(this.tree[0]);
    return new TreeCursor(INTERNAL, this.tree);
  }
  /**
   * Edit this node to keep it in-sync with source code that has been edited.
   *
   * This function is only rarely needed. When you edit a syntax tree with
   * the {@link Tree#edit} method, all of the nodes that you retrieve from
   * the tree afterward will already reflect the edit. You only need to
   * use {@link Node#edit} when you have a specific {@link Node} instance that
   * you want to keep and continue to use after an edit.
   */
  edit(edit) {
    if (this.startIndex >= edit.oldEndIndex) {
      this.startIndex = edit.newEndIndex + (this.startIndex - edit.oldEndIndex);
      let subbedPointRow;
      let subbedPointColumn;
      if (this.startPosition.row > edit.oldEndPosition.row) {
        subbedPointRow = this.startPosition.row - edit.oldEndPosition.row;
        subbedPointColumn = this.startPosition.column;
      } else {
        subbedPointRow = 0;
        subbedPointColumn = this.startPosition.column;
        if (this.startPosition.column >= edit.oldEndPosition.column) {
          subbedPointColumn = this.startPosition.column - edit.oldEndPosition.column;
        }
      }
      if (subbedPointRow > 0) {
        this.startPosition.row += subbedPointRow;
        this.startPosition.column = subbedPointColumn;
      } else {
        this.startPosition.column += subbedPointColumn;
      }
    } else if (this.startIndex > edit.startIndex) {
      this.startIndex = edit.newEndIndex;
      this.startPosition.row = edit.newEndPosition.row;
      this.startPosition.column = edit.newEndPosition.column;
    }
  }
  /** Get the S-expression representation of this node. */
  toString() {
    marshalNode(this);
    const address = C._ts_node_to_string_wasm(this.tree[0]);
    const result = C.AsciiToString(address);
    C._free(address);
    return result;
  }
};
function unmarshalCaptures(query, tree, address, patternIndex, result) {
  for (let i2 = 0, n = result.length; i2 < n; i2++) {
    const captureIndex = C.getValue(address, "i32");
    address += SIZE_OF_INT;
    const node = unmarshalNode(tree, address);
    address += SIZE_OF_NODE;
    result[i2] = { patternIndex, name: query.captureNames[captureIndex], node };
  }
  return address;
}
__name(unmarshalCaptures, "unmarshalCaptures");
function marshalNode(node, index = 0) {
  let address = TRANSFER_BUFFER + index * SIZE_OF_NODE;
  C.setValue(address, node.id, "i32");
  address += SIZE_OF_INT;
  C.setValue(address, node.startIndex, "i32");
  address += SIZE_OF_INT;
  C.setValue(address, node.startPosition.row, "i32");
  address += SIZE_OF_INT;
  C.setValue(address, node.startPosition.column, "i32");
  address += SIZE_OF_INT;
  C.setValue(address, node[0], "i32");
}
__name(marshalNode, "marshalNode");
function unmarshalNode(tree, address = TRANSFER_BUFFER) {
  const id = C.getValue(address, "i32");
  address += SIZE_OF_INT;
  if (id === 0) return null;
  const index = C.getValue(address, "i32");
  address += SIZE_OF_INT;
  const row3 = C.getValue(address, "i32");
  address += SIZE_OF_INT;
  const column = C.getValue(address, "i32");
  address += SIZE_OF_INT;
  const other = C.getValue(address, "i32");
  const result = new Node(INTERNAL, {
    id,
    tree,
    startIndex: index,
    startPosition: { row: row3, column },
    other
  });
  return result;
}
__name(unmarshalNode, "unmarshalNode");
function marshalTreeCursor(cursor, address = TRANSFER_BUFFER) {
  C.setValue(address + 0 * SIZE_OF_INT, cursor[0], "i32");
  C.setValue(address + 1 * SIZE_OF_INT, cursor[1], "i32");
  C.setValue(address + 2 * SIZE_OF_INT, cursor[2], "i32");
  C.setValue(address + 3 * SIZE_OF_INT, cursor[3], "i32");
}
__name(marshalTreeCursor, "marshalTreeCursor");
function unmarshalTreeCursor(cursor) {
  cursor[0] = C.getValue(TRANSFER_BUFFER + 0 * SIZE_OF_INT, "i32");
  cursor[1] = C.getValue(TRANSFER_BUFFER + 1 * SIZE_OF_INT, "i32");
  cursor[2] = C.getValue(TRANSFER_BUFFER + 2 * SIZE_OF_INT, "i32");
  cursor[3] = C.getValue(TRANSFER_BUFFER + 3 * SIZE_OF_INT, "i32");
}
__name(unmarshalTreeCursor, "unmarshalTreeCursor");
function marshalPoint(address, point) {
  C.setValue(address, point.row, "i32");
  C.setValue(address + SIZE_OF_INT, point.column, "i32");
}
__name(marshalPoint, "marshalPoint");
function unmarshalPoint(address) {
  const result = {
    row: C.getValue(address, "i32") >>> 0,
    column: C.getValue(address + SIZE_OF_INT, "i32") >>> 0
  };
  return result;
}
__name(unmarshalPoint, "unmarshalPoint");
function marshalRange(address, range) {
  marshalPoint(address, range.startPosition);
  address += SIZE_OF_POINT;
  marshalPoint(address, range.endPosition);
  address += SIZE_OF_POINT;
  C.setValue(address, range.startIndex, "i32");
  address += SIZE_OF_INT;
  C.setValue(address, range.endIndex, "i32");
  address += SIZE_OF_INT;
}
__name(marshalRange, "marshalRange");
function unmarshalRange(address) {
  const result = {};
  result.startPosition = unmarshalPoint(address);
  address += SIZE_OF_POINT;
  result.endPosition = unmarshalPoint(address);
  address += SIZE_OF_POINT;
  result.startIndex = C.getValue(address, "i32") >>> 0;
  address += SIZE_OF_INT;
  result.endIndex = C.getValue(address, "i32") >>> 0;
  return result;
}
__name(unmarshalRange, "unmarshalRange");
function marshalEdit(edit, address = TRANSFER_BUFFER) {
  marshalPoint(address, edit.startPosition);
  address += SIZE_OF_POINT;
  marshalPoint(address, edit.oldEndPosition);
  address += SIZE_OF_POINT;
  marshalPoint(address, edit.newEndPosition);
  address += SIZE_OF_POINT;
  C.setValue(address, edit.startIndex, "i32");
  address += SIZE_OF_INT;
  C.setValue(address, edit.oldEndIndex, "i32");
  address += SIZE_OF_INT;
  C.setValue(address, edit.newEndIndex, "i32");
  address += SIZE_OF_INT;
}
__name(marshalEdit, "marshalEdit");
function unmarshalLanguageMetadata(address) {
  const major_version = C.getValue(address, "i32");
  const minor_version = C.getValue(address += SIZE_OF_INT, "i32");
  const patch_version = C.getValue(address += SIZE_OF_INT, "i32");
  return { major_version, minor_version, patch_version };
}
__name(unmarshalLanguageMetadata, "unmarshalLanguageMetadata");
var PREDICATE_STEP_TYPE_CAPTURE = 1;
var PREDICATE_STEP_TYPE_STRING = 2;
var QUERY_WORD_REGEX = /[\w-]+/g;
var CaptureQuantifier = {
  Zero: 0,
  ZeroOrOne: 1,
  ZeroOrMore: 2,
  One: 3,
  OneOrMore: 4
};
var isCaptureStep = /* @__PURE__ */ __name((step) => step.type === "capture", "isCaptureStep");
var isStringStep = /* @__PURE__ */ __name((step) => step.type === "string", "isStringStep");
var QueryErrorKind = {
  Syntax: 1,
  NodeName: 2,
  FieldName: 3,
  CaptureName: 4,
  PatternStructure: 5
};
var QueryError = class _QueryError extends Error {
  constructor(kind, info2, index, length) {
    super(_QueryError.formatMessage(kind, info2));
    this.kind = kind;
    this.info = info2;
    this.index = index;
    this.length = length;
    this.name = "QueryError";
  }
  static {
    __name(this, "QueryError");
  }
  /** Formats an error message based on the error kind and info */
  static formatMessage(kind, info2) {
    switch (kind) {
      case QueryErrorKind.NodeName:
        return `Bad node name '${info2.word}'`;
      case QueryErrorKind.FieldName:
        return `Bad field name '${info2.word}'`;
      case QueryErrorKind.CaptureName:
        return `Bad capture name @${info2.word}`;
      case QueryErrorKind.PatternStructure:
        return `Bad pattern structure at offset ${info2.suffix}`;
      case QueryErrorKind.Syntax:
        return `Bad syntax at offset ${info2.suffix}`;
    }
  }
};
function parseAnyPredicate(steps, index, operator, textPredicates) {
  if (steps.length !== 3) {
    throw new Error(
      `Wrong number of arguments to \`#${operator}\` predicate. Expected 2, got ${steps.length - 1}`
    );
  }
  if (!isCaptureStep(steps[1])) {
    throw new Error(
      `First argument of \`#${operator}\` predicate must be a capture. Got "${steps[1].value}"`
    );
  }
  const isPositive = operator === "eq?" || operator === "any-eq?";
  const matchAll = !operator.startsWith("any-");
  if (isCaptureStep(steps[2])) {
    const captureName1 = steps[1].name;
    const captureName2 = steps[2].name;
    textPredicates[index].push((captures) => {
      const nodes1 = [];
      const nodes2 = [];
      for (const c of captures) {
        if (c.name === captureName1) nodes1.push(c.node);
        if (c.name === captureName2) nodes2.push(c.node);
      }
      const compare = /* @__PURE__ */ __name((n1, n2, positive) => {
        return positive ? n1.text === n2.text : n1.text !== n2.text;
      }, "compare");
      return matchAll ? nodes1.every((n1) => nodes2.some((n2) => compare(n1, n2, isPositive))) : nodes1.some((n1) => nodes2.some((n2) => compare(n1, n2, isPositive)));
    });
  } else {
    const captureName = steps[1].name;
    const stringValue = steps[2].value;
    const matches = /* @__PURE__ */ __name((n) => n.text === stringValue, "matches");
    const doesNotMatch = /* @__PURE__ */ __name((n) => n.text !== stringValue, "doesNotMatch");
    textPredicates[index].push((captures) => {
      const nodes = [];
      for (const c of captures) {
        if (c.name === captureName) nodes.push(c.node);
      }
      const test = isPositive ? matches : doesNotMatch;
      return matchAll ? nodes.every(test) : nodes.some(test);
    });
  }
}
__name(parseAnyPredicate, "parseAnyPredicate");
function parseMatchPredicate(steps, index, operator, textPredicates) {
  if (steps.length !== 3) {
    throw new Error(
      `Wrong number of arguments to \`#${operator}\` predicate. Expected 2, got ${steps.length - 1}.`
    );
  }
  if (steps[1].type !== "capture") {
    throw new Error(
      `First argument of \`#${operator}\` predicate must be a capture. Got "${steps[1].value}".`
    );
  }
  if (steps[2].type !== "string") {
    throw new Error(
      `Second argument of \`#${operator}\` predicate must be a string. Got @${steps[2].name}.`
    );
  }
  const isPositive = operator === "match?" || operator === "any-match?";
  const matchAll = !operator.startsWith("any-");
  const captureName = steps[1].name;
  const regex = new RegExp(steps[2].value);
  textPredicates[index].push((captures) => {
    const nodes = [];
    for (const c of captures) {
      if (c.name === captureName) nodes.push(c.node.text);
    }
    const test = /* @__PURE__ */ __name((text, positive) => {
      return positive ? regex.test(text) : !regex.test(text);
    }, "test");
    if (nodes.length === 0) return !isPositive;
    return matchAll ? nodes.every((text) => test(text, isPositive)) : nodes.some((text) => test(text, isPositive));
  });
}
__name(parseMatchPredicate, "parseMatchPredicate");
function parseAnyOfPredicate(steps, index, operator, textPredicates) {
  if (steps.length < 2) {
    throw new Error(
      `Wrong number of arguments to \`#${operator}\` predicate. Expected at least 1. Got ${steps.length - 1}.`
    );
  }
  if (steps[1].type !== "capture") {
    throw new Error(
      `First argument of \`#${operator}\` predicate must be a capture. Got "${steps[1].value}".`
    );
  }
  const isPositive = operator === "any-of?";
  const captureName = steps[1].name;
  const stringSteps = steps.slice(2);
  if (!stringSteps.every(isStringStep)) {
    throw new Error(
      `Arguments to \`#${operator}\` predicate must be strings.".`
    );
  }
  const values2 = stringSteps.map((s) => s.value);
  textPredicates[index].push((captures) => {
    const nodes = [];
    for (const c of captures) {
      if (c.name === captureName) nodes.push(c.node.text);
    }
    if (nodes.length === 0) return !isPositive;
    return nodes.every((text) => values2.includes(text)) === isPositive;
  });
}
__name(parseAnyOfPredicate, "parseAnyOfPredicate");
function parseIsPredicate(steps, index, operator, assertedProperties, refutedProperties) {
  if (steps.length < 2 || steps.length > 3) {
    throw new Error(
      `Wrong number of arguments to \`#${operator}\` predicate. Expected 1 or 2. Got ${steps.length - 1}.`
    );
  }
  if (!steps.every(isStringStep)) {
    throw new Error(
      `Arguments to \`#${operator}\` predicate must be strings.".`
    );
  }
  const properties = operator === "is?" ? assertedProperties : refutedProperties;
  if (!properties[index]) properties[index] = {};
  properties[index][steps[1].value] = steps[2]?.value ?? null;
}
__name(parseIsPredicate, "parseIsPredicate");
function parseSetDirective(steps, index, setProperties) {
  if (steps.length < 2 || steps.length > 3) {
    throw new Error(`Wrong number of arguments to \`#set!\` predicate. Expected 1 or 2. Got ${steps.length - 1}.`);
  }
  if (!steps.every(isStringStep)) {
    throw new Error(`Arguments to \`#set!\` predicate must be strings.".`);
  }
  if (!setProperties[index]) setProperties[index] = {};
  setProperties[index][steps[1].value] = steps[2]?.value ?? null;
}
__name(parseSetDirective, "parseSetDirective");
function parsePattern(index, stepType, stepValueId, captureNames, stringValues, steps, textPredicates, predicates, setProperties, assertedProperties, refutedProperties) {
  if (stepType === PREDICATE_STEP_TYPE_CAPTURE) {
    const name2 = captureNames[stepValueId];
    steps.push({ type: "capture", name: name2 });
  } else if (stepType === PREDICATE_STEP_TYPE_STRING) {
    steps.push({ type: "string", value: stringValues[stepValueId] });
  } else if (steps.length > 0) {
    if (steps[0].type !== "string") {
      throw new Error("Predicates must begin with a literal value");
    }
    const operator = steps[0].value;
    switch (operator) {
      case "any-not-eq?":
      case "not-eq?":
      case "any-eq?":
      case "eq?":
        parseAnyPredicate(steps, index, operator, textPredicates);
        break;
      case "any-not-match?":
      case "not-match?":
      case "any-match?":
      case "match?":
        parseMatchPredicate(steps, index, operator, textPredicates);
        break;
      case "not-any-of?":
      case "any-of?":
        parseAnyOfPredicate(steps, index, operator, textPredicates);
        break;
      case "is?":
      case "is-not?":
        parseIsPredicate(steps, index, operator, assertedProperties, refutedProperties);
        break;
      case "set!":
        parseSetDirective(steps, index, setProperties);
        break;
      default:
        predicates[index].push({ operator, operands: steps.slice(1) });
    }
    steps.length = 0;
  }
}
__name(parsePattern, "parsePattern");
var Query = class {
  static {
    __name(this, "Query");
  }
  /** @internal */
  [0] = 0;
  // Internal handle for WASM
  /** @internal */
  exceededMatchLimit;
  /** @internal */
  textPredicates;
  /** The names of the captures used in the query. */
  captureNames;
  /** The quantifiers of the captures used in the query. */
  captureQuantifiers;
  /**
   * The other user-defined predicates associated with the given index.
   *
   * This includes predicates with operators other than:
   * - `match?`
   * - `eq?` and `not-eq?`
   * - `any-of?` and `not-any-of?`
   * - `is?` and `is-not?`
   * - `set!`
   */
  predicates;
  /** The properties for predicates with the operator `set!`. */
  setProperties;
  /** The properties for predicates with the operator `is?`. */
  assertedProperties;
  /** The properties for predicates with the operator `is-not?`. */
  refutedProperties;
  /** The maximum number of in-progress matches for this cursor. */
  matchLimit;
  /**
   * Create a new query from a string containing one or more S-expression
   * patterns.
   *
   * The query is associated with a particular language, and can only be run
   * on syntax nodes parsed with that language. References to Queries can be
   * shared between multiple threads.
   *
   * @link {@see https://tree-sitter.github.io/tree-sitter/using-parsers/queries}
   */
  constructor(language, source) {
    const sourceLength = C.lengthBytesUTF8(source);
    const sourceAddress = C._malloc(sourceLength + 1);
    C.stringToUTF8(source, sourceAddress, sourceLength + 1);
    const address = C._ts_query_new(
      language[0],
      sourceAddress,
      sourceLength,
      TRANSFER_BUFFER,
      TRANSFER_BUFFER + SIZE_OF_INT
    );
    if (!address) {
      const errorId = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
      const errorByte = C.getValue(TRANSFER_BUFFER, "i32");
      const errorIndex = C.UTF8ToString(sourceAddress, errorByte).length;
      const suffix = source.slice(errorIndex, errorIndex + 100).split("\n")[0];
      const word = suffix.match(QUERY_WORD_REGEX)?.[0] ?? "";
      C._free(sourceAddress);
      switch (errorId) {
        case QueryErrorKind.Syntax:
          throw new QueryError(QueryErrorKind.Syntax, { suffix: `${errorIndex}: '${suffix}'...` }, errorIndex, 0);
        case QueryErrorKind.NodeName:
          throw new QueryError(errorId, { word }, errorIndex, word.length);
        case QueryErrorKind.FieldName:
          throw new QueryError(errorId, { word }, errorIndex, word.length);
        case QueryErrorKind.CaptureName:
          throw new QueryError(errorId, { word }, errorIndex, word.length);
        case QueryErrorKind.PatternStructure:
          throw new QueryError(errorId, { suffix: `${errorIndex}: '${suffix}'...` }, errorIndex, 0);
      }
    }
    const stringCount = C._ts_query_string_count(address);
    const captureCount = C._ts_query_capture_count(address);
    const patternCount = C._ts_query_pattern_count(address);
    const captureNames = new Array(captureCount);
    const captureQuantifiers = new Array(patternCount);
    const stringValues = new Array(stringCount);
    for (let i2 = 0; i2 < captureCount; i2++) {
      const nameAddress = C._ts_query_capture_name_for_id(
        address,
        i2,
        TRANSFER_BUFFER
      );
      const nameLength = C.getValue(TRANSFER_BUFFER, "i32");
      captureNames[i2] = C.UTF8ToString(nameAddress, nameLength);
    }
    for (let i2 = 0; i2 < patternCount; i2++) {
      const captureQuantifiersArray = new Array(captureCount);
      for (let j = 0; j < captureCount; j++) {
        const quantifier = C._ts_query_capture_quantifier_for_id(address, i2, j);
        captureQuantifiersArray[j] = quantifier;
      }
      captureQuantifiers[i2] = captureQuantifiersArray;
    }
    for (let i2 = 0; i2 < stringCount; i2++) {
      const valueAddress = C._ts_query_string_value_for_id(
        address,
        i2,
        TRANSFER_BUFFER
      );
      const nameLength = C.getValue(TRANSFER_BUFFER, "i32");
      stringValues[i2] = C.UTF8ToString(valueAddress, nameLength);
    }
    const setProperties = new Array(patternCount);
    const assertedProperties = new Array(patternCount);
    const refutedProperties = new Array(patternCount);
    const predicates = new Array(patternCount);
    const textPredicates = new Array(patternCount);
    for (let i2 = 0; i2 < patternCount; i2++) {
      const predicatesAddress = C._ts_query_predicates_for_pattern(address, i2, TRANSFER_BUFFER);
      const stepCount = C.getValue(TRANSFER_BUFFER, "i32");
      predicates[i2] = [];
      textPredicates[i2] = [];
      const steps = new Array();
      let stepAddress = predicatesAddress;
      for (let j = 0; j < stepCount; j++) {
        const stepType = C.getValue(stepAddress, "i32");
        stepAddress += SIZE_OF_INT;
        const stepValueId = C.getValue(stepAddress, "i32");
        stepAddress += SIZE_OF_INT;
        parsePattern(
          i2,
          stepType,
          stepValueId,
          captureNames,
          stringValues,
          steps,
          textPredicates,
          predicates,
          setProperties,
          assertedProperties,
          refutedProperties
        );
      }
      Object.freeze(textPredicates[i2]);
      Object.freeze(predicates[i2]);
      Object.freeze(setProperties[i2]);
      Object.freeze(assertedProperties[i2]);
      Object.freeze(refutedProperties[i2]);
    }
    C._free(sourceAddress);
    this[0] = address;
    this.captureNames = captureNames;
    this.captureQuantifiers = captureQuantifiers;
    this.textPredicates = textPredicates;
    this.predicates = predicates;
    this.setProperties = setProperties;
    this.assertedProperties = assertedProperties;
    this.refutedProperties = refutedProperties;
    this.exceededMatchLimit = false;
  }
  /** Delete the query, freeing its resources. */
  delete() {
    C._ts_query_delete(this[0]);
    this[0] = 0;
  }
  /**
   * Iterate over all of the matches in the order that they were found.
   *
   * Each match contains the index of the pattern that matched, and a list of
   * captures. Because multiple patterns can match the same set of nodes,
   * one match may contain captures that appear *before* some of the
   * captures from a previous match.
   *
   * @param {Node} node - The node to execute the query on.
   *
   * @param {QueryOptions} options - Options for query execution.
   */
  matches(node, options = {}) {
    const startPosition = options.startPosition ?? ZERO_POINT;
    const endPosition = options.endPosition ?? ZERO_POINT;
    const startIndex = options.startIndex ?? 0;
    const endIndex = options.endIndex ?? 0;
    const matchLimit = options.matchLimit ?? 4294967295;
    const maxStartDepth = options.maxStartDepth ?? 4294967295;
    const timeoutMicros = options.timeoutMicros ?? 0;
    const progressCallback = options.progressCallback;
    if (typeof matchLimit !== "number") {
      throw new Error("Arguments must be numbers");
    }
    this.matchLimit = matchLimit;
    if (endIndex !== 0 && startIndex > endIndex) {
      throw new Error("`startIndex` cannot be greater than `endIndex`");
    }
    if (endPosition !== ZERO_POINT && (startPosition.row > endPosition.row || startPosition.row === endPosition.row && startPosition.column > endPosition.column)) {
      throw new Error("`startPosition` cannot be greater than `endPosition`");
    }
    if (progressCallback) {
      C.currentQueryProgressCallback = progressCallback;
    }
    marshalNode(node);
    C._ts_query_matches_wasm(
      this[0],
      node.tree[0],
      startPosition.row,
      startPosition.column,
      endPosition.row,
      endPosition.column,
      startIndex,
      endIndex,
      matchLimit,
      maxStartDepth,
      timeoutMicros
    );
    const rawCount = C.getValue(TRANSFER_BUFFER, "i32");
    const startAddress = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const didExceedMatchLimit = C.getValue(TRANSFER_BUFFER + 2 * SIZE_OF_INT, "i32");
    const result = new Array(rawCount);
    this.exceededMatchLimit = Boolean(didExceedMatchLimit);
    let filteredCount = 0;
    let address = startAddress;
    for (let i2 = 0; i2 < rawCount; i2++) {
      const patternIndex = C.getValue(address, "i32");
      address += SIZE_OF_INT;
      const captureCount = C.getValue(address, "i32");
      address += SIZE_OF_INT;
      const captures = new Array(captureCount);
      address = unmarshalCaptures(this, node.tree, address, patternIndex, captures);
      if (this.textPredicates[patternIndex].every((p) => p(captures))) {
        result[filteredCount] = { pattern: patternIndex, patternIndex, captures };
        const setProperties = this.setProperties[patternIndex];
        result[filteredCount].setProperties = setProperties;
        const assertedProperties = this.assertedProperties[patternIndex];
        result[filteredCount].assertedProperties = assertedProperties;
        const refutedProperties = this.refutedProperties[patternIndex];
        result[filteredCount].refutedProperties = refutedProperties;
        filteredCount++;
      }
    }
    result.length = filteredCount;
    C._free(startAddress);
    C.currentQueryProgressCallback = null;
    return result;
  }
  /**
   * Iterate over all of the individual captures in the order that they
   * appear.
   *
   * This is useful if you don't care about which pattern matched, and just
   * want a single, ordered sequence of captures.
   *
   * @param {Node} node - The node to execute the query on.
   *
   * @param {QueryOptions} options - Options for query execution.
   */
  captures(node, options = {}) {
    const startPosition = options.startPosition ?? ZERO_POINT;
    const endPosition = options.endPosition ?? ZERO_POINT;
    const startIndex = options.startIndex ?? 0;
    const endIndex = options.endIndex ?? 0;
    const matchLimit = options.matchLimit ?? 4294967295;
    const maxStartDepth = options.maxStartDepth ?? 4294967295;
    const timeoutMicros = options.timeoutMicros ?? 0;
    const progressCallback = options.progressCallback;
    if (typeof matchLimit !== "number") {
      throw new Error("Arguments must be numbers");
    }
    this.matchLimit = matchLimit;
    if (endIndex !== 0 && startIndex > endIndex) {
      throw new Error("`startIndex` cannot be greater than `endIndex`");
    }
    if (endPosition !== ZERO_POINT && (startPosition.row > endPosition.row || startPosition.row === endPosition.row && startPosition.column > endPosition.column)) {
      throw new Error("`startPosition` cannot be greater than `endPosition`");
    }
    if (progressCallback) {
      C.currentQueryProgressCallback = progressCallback;
    }
    marshalNode(node);
    C._ts_query_captures_wasm(
      this[0],
      node.tree[0],
      startPosition.row,
      startPosition.column,
      endPosition.row,
      endPosition.column,
      startIndex,
      endIndex,
      matchLimit,
      maxStartDepth,
      timeoutMicros
    );
    const count = C.getValue(TRANSFER_BUFFER, "i32");
    const startAddress = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const didExceedMatchLimit = C.getValue(TRANSFER_BUFFER + 2 * SIZE_OF_INT, "i32");
    const result = new Array();
    this.exceededMatchLimit = Boolean(didExceedMatchLimit);
    const captures = new Array();
    let address = startAddress;
    for (let i2 = 0; i2 < count; i2++) {
      const patternIndex = C.getValue(address, "i32");
      address += SIZE_OF_INT;
      const captureCount = C.getValue(address, "i32");
      address += SIZE_OF_INT;
      const captureIndex = C.getValue(address, "i32");
      address += SIZE_OF_INT;
      captures.length = captureCount;
      address = unmarshalCaptures(this, node.tree, address, patternIndex, captures);
      if (this.textPredicates[patternIndex].every((p) => p(captures))) {
        const capture = captures[captureIndex];
        const setProperties = this.setProperties[patternIndex];
        capture.setProperties = setProperties;
        const assertedProperties = this.assertedProperties[patternIndex];
        capture.assertedProperties = assertedProperties;
        const refutedProperties = this.refutedProperties[patternIndex];
        capture.refutedProperties = refutedProperties;
        result.push(capture);
      }
    }
    C._free(startAddress);
    C.currentQueryProgressCallback = null;
    return result;
  }
  /** Get the predicates for a given pattern. */
  predicatesForPattern(patternIndex) {
    return this.predicates[patternIndex];
  }
  /**
   * Disable a certain capture within a query.
   *
   * This prevents the capture from being returned in matches, and also
   * avoids any resource usage associated with recording the capture.
   */
  disableCapture(captureName) {
    const captureNameLength = C.lengthBytesUTF8(captureName);
    const captureNameAddress = C._malloc(captureNameLength + 1);
    C.stringToUTF8(captureName, captureNameAddress, captureNameLength + 1);
    C._ts_query_disable_capture(this[0], captureNameAddress, captureNameLength);
    C._free(captureNameAddress);
  }
  /**
   * Disable a certain pattern within a query.
   *
   * This prevents the pattern from matching, and also avoids any resource
   * usage associated with the pattern. This throws an error if the pattern
   * index is out of bounds.
   */
  disablePattern(patternIndex) {
    if (patternIndex >= this.predicates.length) {
      throw new Error(
        `Pattern index is ${patternIndex} but the pattern count is ${this.predicates.length}`
      );
    }
    C._ts_query_disable_pattern(this[0], patternIndex);
  }
  /**
   * Check if, on its last execution, this cursor exceeded its maximum number
   * of in-progress matches.
   */
  didExceedMatchLimit() {
    return this.exceededMatchLimit;
  }
  /** Get the byte offset where the given pattern starts in the query's source. */
  startIndexForPattern(patternIndex) {
    if (patternIndex >= this.predicates.length) {
      throw new Error(
        `Pattern index is ${patternIndex} but the pattern count is ${this.predicates.length}`
      );
    }
    return C._ts_query_start_byte_for_pattern(this[0], patternIndex);
  }
  /** Get the byte offset where the given pattern ends in the query's source. */
  endIndexForPattern(patternIndex) {
    if (patternIndex >= this.predicates.length) {
      throw new Error(
        `Pattern index is ${patternIndex} but the pattern count is ${this.predicates.length}`
      );
    }
    return C._ts_query_end_byte_for_pattern(this[0], patternIndex);
  }
  /** Get the number of patterns in the query. */
  patternCount() {
    return C._ts_query_pattern_count(this[0]);
  }
  /** Get the index for a given capture name. */
  captureIndexForName(captureName) {
    return this.captureNames.indexOf(captureName);
  }
  /** Check if a given pattern within a query has a single root node. */
  isPatternRooted(patternIndex) {
    return C._ts_query_is_pattern_rooted(this[0], patternIndex) === 1;
  }
  /** Check if a given pattern within a query has a single root node. */
  isPatternNonLocal(patternIndex) {
    return C._ts_query_is_pattern_non_local(this[0], patternIndex) === 1;
  }
  /**
   * Check if a given step in a query is 'definite'.
   *
   * A query step is 'definite' if its parent pattern will be guaranteed to
   * match successfully once it reaches the step.
   */
  isPatternGuaranteedAtStep(byteIndex) {
    return C._ts_query_is_pattern_guaranteed_at_step(this[0], byteIndex) === 1;
  }
};
var LANGUAGE_FUNCTION_REGEX = /^tree_sitter_\w+$/;
var Language = class _Language {
  static {
    __name(this, "Language");
  }
  /** @internal */
  [0] = 0;
  // Internal handle for WASM
  /**
   * A list of all node types in the language. The index of each type in this
   * array is its node type id.
   */
  types;
  /**
   * A list of all field names in the language. The index of each field name in
   * this array is its field id.
   */
  fields;
  /** @internal */
  constructor(internal, address) {
    assertInternal(internal);
    this[0] = address;
    this.types = new Array(C._ts_language_symbol_count(this[0]));
    for (let i2 = 0, n = this.types.length; i2 < n; i2++) {
      if (C._ts_language_symbol_type(this[0], i2) < 2) {
        this.types[i2] = C.UTF8ToString(C._ts_language_symbol_name(this[0], i2));
      }
    }
    this.fields = new Array(C._ts_language_field_count(this[0]) + 1);
    for (let i2 = 0, n = this.fields.length; i2 < n; i2++) {
      const fieldName = C._ts_language_field_name_for_id(this[0], i2);
      if (fieldName !== 0) {
        this.fields[i2] = C.UTF8ToString(fieldName);
      } else {
        this.fields[i2] = null;
      }
    }
  }
  /**
   * Gets the name of the language.
   */
  get name() {
    const ptr = C._ts_language_name(this[0]);
    if (ptr === 0) return null;
    return C.UTF8ToString(ptr);
  }
  /**
   * @deprecated since version 0.25.0, use {@link Language#abiVersion} instead
   * Gets the version of the language.
   */
  get version() {
    return C._ts_language_version(this[0]);
  }
  /**
   * Gets the ABI version of the language.
   */
  get abiVersion() {
    return C._ts_language_abi_version(this[0]);
  }
  /**
  * Get the metadata for this language. This information is generated by the
  * CLI, and relies on the language author providing the correct metadata in
  * the language's `tree-sitter.json` file.
  */
  get metadata() {
    C._ts_language_metadata(this[0]);
    const length = C.getValue(TRANSFER_BUFFER, "i32");
    const address = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    if (length === 0) return null;
    return unmarshalLanguageMetadata(address);
  }
  /**
   * Gets the number of fields in the language.
   */
  get fieldCount() {
    return this.fields.length - 1;
  }
  /**
   * Gets the number of states in the language.
   */
  get stateCount() {
    return C._ts_language_state_count(this[0]);
  }
  /**
   * Get the field id for a field name.
   */
  fieldIdForName(fieldName) {
    const result = this.fields.indexOf(fieldName);
    return result !== -1 ? result : null;
  }
  /**
   * Get the field name for a field id.
   */
  fieldNameForId(fieldId) {
    return this.fields[fieldId] ?? null;
  }
  /**
   * Get the node type id for a node type name.
   */
  idForNodeType(type, named) {
    const typeLength = C.lengthBytesUTF8(type);
    const typeAddress = C._malloc(typeLength + 1);
    C.stringToUTF8(type, typeAddress, typeLength + 1);
    const result = C._ts_language_symbol_for_name(this[0], typeAddress, typeLength, named ? 1 : 0);
    C._free(typeAddress);
    return result || null;
  }
  /**
   * Gets the number of node types in the language.
   */
  get nodeTypeCount() {
    return C._ts_language_symbol_count(this[0]);
  }
  /**
   * Get the node type name for a node type id.
   */
  nodeTypeForId(typeId) {
    const name2 = C._ts_language_symbol_name(this[0], typeId);
    return name2 ? C.UTF8ToString(name2) : null;
  }
  /**
   * Check if a node type is named.
   *
   * @see {@link https://tree-sitter.github.io/tree-sitter/using-parsers/2-basic-parsing.html#named-vs-anonymous-nodes}
   */
  nodeTypeIsNamed(typeId) {
    return C._ts_language_type_is_named_wasm(this[0], typeId) ? true : false;
  }
  /**
   * Check if a node type is visible.
   */
  nodeTypeIsVisible(typeId) {
    return C._ts_language_type_is_visible_wasm(this[0], typeId) ? true : false;
  }
  /**
   * Get the supertypes ids of this language.
   *
   * @see {@link https://tree-sitter.github.io/tree-sitter/using-parsers/6-static-node-types.html?highlight=supertype#supertype-nodes}
   */
  get supertypes() {
    C._ts_language_supertypes_wasm(this[0]);
    const count = C.getValue(TRANSFER_BUFFER, "i32");
    const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const result = new Array(count);
    if (count > 0) {
      let address = buffer;
      for (let i2 = 0; i2 < count; i2++) {
        result[i2] = C.getValue(address, "i16");
        address += SIZE_OF_SHORT;
      }
    }
    return result;
  }
  /**
   * Get the subtype ids for a given supertype node id.
   */
  subtypes(supertype) {
    C._ts_language_subtypes_wasm(this[0], supertype);
    const count = C.getValue(TRANSFER_BUFFER, "i32");
    const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const result = new Array(count);
    if (count > 0) {
      let address = buffer;
      for (let i2 = 0; i2 < count; i2++) {
        result[i2] = C.getValue(address, "i16");
        address += SIZE_OF_SHORT;
      }
    }
    return result;
  }
  /**
   * Get the next state id for a given state id and node type id.
   */
  nextState(stateId, typeId) {
    return C._ts_language_next_state(this[0], stateId, typeId);
  }
  /**
   * Create a new lookahead iterator for this language and parse state.
   *
   * This returns `null` if state is invalid for this language.
   *
   * Iterating {@link LookaheadIterator} will yield valid symbols in the given
   * parse state. Newly created lookahead iterators will return the `ERROR`
   * symbol from {@link LookaheadIterator#currentType}.
   *
   * Lookahead iterators can be useful for generating suggestions and improving
   * syntax error diagnostics. To get symbols valid in an `ERROR` node, use the
   * lookahead iterator on its first leaf node state. For `MISSING` nodes, a
   * lookahead iterator created on the previous non-extra leaf node may be
   * appropriate.
   */
  lookaheadIterator(stateId) {
    const address = C._ts_lookahead_iterator_new(this[0], stateId);
    if (address) return new LookaheadIterator(INTERNAL, address, this);
    return null;
  }
  /**
   * @deprecated since version 0.25.0, call `new` on a {@link Query} instead
   *
   * Create a new query from a string containing one or more S-expression
   * patterns.
   *
   * The query is associated with a particular language, and can only be run
   * on syntax nodes parsed with that language. References to Queries can be
   * shared between multiple threads.
   *
   * @link {@see https://tree-sitter.github.io/tree-sitter/using-parsers/queries}
   */
  query(source) {
    console.warn("Language.query is deprecated. Use new Query(language, source) instead.");
    return new Query(this, source);
  }
  /**
   * Load a language from a WebAssembly module.
   * The module can be provided as a path to a file or as a buffer.
   */
  static async load(input2) {
    let bytes2;
    if (input2 instanceof Uint8Array) {
      bytes2 = Promise.resolve(input2);
    } else {
      if (globalThis.process?.versions.node) {
        const fs2 = await import("fs/promises");
        bytes2 = fs2.readFile(input2);
      } else {
        bytes2 = fetch(input2).then((response) => response.arrayBuffer().then((buffer) => {
          if (response.ok) {
            return new Uint8Array(buffer);
          } else {
            const body2 = new TextDecoder("utf-8").decode(buffer);
            throw new Error(`Language.load failed with status ${response.status}.

${body2}`);
          }
        }));
      }
    }
    const mod = await C.loadWebAssemblyModule(await bytes2, { loadAsync: true });
    const symbolNames = Object.keys(mod);
    const functionName = symbolNames.find((key) => LANGUAGE_FUNCTION_REGEX.test(key) && !key.includes("external_scanner_"));
    if (!functionName) {
      console.log(`Couldn't find language function in WASM file. Symbols:
${JSON.stringify(symbolNames, null, 2)}`);
      throw new Error("Language.load failed: no language function found in WASM file");
    }
    const languageAddress = mod[functionName]();
    return new _Language(INTERNAL, languageAddress);
  }
};
var Module2 = /* @__PURE__ */ (() => {
  var _scriptName = bundleUrl;
  return async function(moduleArg = {}) {
    var moduleRtn;
    var Module = moduleArg;
    var readyPromiseResolve, readyPromiseReject;
    var readyPromise = new Promise((resolve3, reject) => {
      readyPromiseResolve = resolve3;
      readyPromiseReject = reject;
    });
    var ENVIRONMENT_IS_WEB = typeof window == "object";
    var ENVIRONMENT_IS_WORKER = typeof WorkerGlobalScope != "undefined";
    var ENVIRONMENT_IS_NODE = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string" && process.type != "renderer";
    var ENVIRONMENT_IS_SHELL = !ENVIRONMENT_IS_WEB && !ENVIRONMENT_IS_NODE && !ENVIRONMENT_IS_WORKER;
    if (ENVIRONMENT_IS_NODE) {
      const { createRequire: createRequire2 } = await import("module");
      var require = createRequire2(bundleUrl);
    }
    Module.currentQueryProgressCallback = null;
    Module.currentProgressCallback = null;
    Module.currentLogCallback = null;
    Module.currentParseCallback = null;
    var moduleOverrides = Object.assign({}, Module);
    var arguments_ = [];
    var thisProgram = "./this.program";
    var quit_ = /* @__PURE__ */ __name((status2, toThrow) => {
      throw toThrow;
    }, "quit_");
    var scriptDirectory = "";
    function locateFile(path) {
      if (Module["locateFile"]) {
        return Module["locateFile"](path, scriptDirectory);
      }
      return scriptDirectory + path;
    }
    __name(locateFile, "locateFile");
    var readAsync, readBinary;
    if (ENVIRONMENT_IS_NODE) {
      var fs = require("fs");
      var nodePath = require("path");
      if (!bundleUrl.startsWith("data:")) {
        scriptDirectory = nodePath.dirname(require("url").fileURLToPath(bundleUrl)) + "/";
      }
      readBinary = /* @__PURE__ */ __name((filename) => {
        filename = isFileURI(filename) ? new URL(filename) : filename;
        var ret = fs.readFileSync(filename);
        return ret;
      }, "readBinary");
      readAsync = /* @__PURE__ */ __name(async (filename, binary2 = true) => {
        filename = isFileURI(filename) ? new URL(filename) : filename;
        var ret = fs.readFileSync(filename, binary2 ? void 0 : "utf8");
        return ret;
      }, "readAsync");
      if (!Module["thisProgram"] && process.argv.length > 1) {
        thisProgram = process.argv[1].replace(/\\/g, "/");
      }
      arguments_ = process.argv.slice(2);
      quit_ = /* @__PURE__ */ __name((status2, toThrow) => {
        process.exitCode = status2;
        throw toThrow;
      }, "quit_");
    } else if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
      if (ENVIRONMENT_IS_WORKER) {
        scriptDirectory = self.location.href;
      } else if (typeof document != "undefined" && document.currentScript) {
        scriptDirectory = document.currentScript.src;
      }
      if (_scriptName) {
        scriptDirectory = _scriptName;
      }
      if (scriptDirectory.startsWith("blob:")) {
        scriptDirectory = "";
      } else {
        scriptDirectory = scriptDirectory.slice(0, scriptDirectory.replace(/[?#].*/, "").lastIndexOf("/") + 1);
      }
      {
        if (ENVIRONMENT_IS_WORKER) {
          readBinary = /* @__PURE__ */ __name((url) => {
            var xhr = new XMLHttpRequest();
            xhr.open("GET", url, false);
            xhr.responseType = "arraybuffer";
            xhr.send(null);
            return new Uint8Array(
              /** @type{!ArrayBuffer} */
              xhr.response
            );
          }, "readBinary");
        }
        readAsync = /* @__PURE__ */ __name(async (url) => {
          if (isFileURI(url)) {
            return new Promise((resolve3, reject) => {
              var xhr = new XMLHttpRequest();
              xhr.open("GET", url, true);
              xhr.responseType = "arraybuffer";
              xhr.onload = () => {
                if (xhr.status == 200 || xhr.status == 0 && xhr.response) {
                  resolve3(xhr.response);
                  return;
                }
                reject(xhr.status);
              };
              xhr.onerror = reject;
              xhr.send(null);
            });
          }
          var response = await fetch(url, {
            credentials: "same-origin"
          });
          if (response.ok) {
            return response.arrayBuffer();
          }
          throw new Error(response.status + " : " + response.url);
        }, "readAsync");
      }
    } else {
    }
    var out = Module["print"] || console.log.bind(console);
    var err = Module["printErr"] || console.error.bind(console);
    Object.assign(Module, moduleOverrides);
    moduleOverrides = null;
    if (Module["arguments"]) arguments_ = Module["arguments"];
    if (Module["thisProgram"]) thisProgram = Module["thisProgram"];
    var dynamicLibraries = Module["dynamicLibraries"] || [];
    var wasmBinary = Module["wasmBinary"];
    var wasmMemory;
    var ABORT = false;
    var EXITSTATUS;
    function assert(condition, text) {
      if (!condition) {
        abort(text);
      }
    }
    __name(assert, "assert");
    var HEAP, HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAP64, HEAPU64, HEAPF64;
    var HEAP_DATA_VIEW;
    var runtimeInitialized = false;
    var isFileURI = /* @__PURE__ */ __name((filename) => filename.startsWith("file://"), "isFileURI");
    function updateMemoryViews() {
      var b = wasmMemory.buffer;
      Module["HEAP_DATA_VIEW"] = HEAP_DATA_VIEW = new DataView(b);
      Module["HEAP8"] = HEAP8 = new Int8Array(b);
      Module["HEAP16"] = HEAP16 = new Int16Array(b);
      Module["HEAPU8"] = HEAPU8 = new Uint8Array(b);
      Module["HEAPU16"] = HEAPU16 = new Uint16Array(b);
      Module["HEAP32"] = HEAP32 = new Int32Array(b);
      Module["HEAPU32"] = HEAPU32 = new Uint32Array(b);
      Module["HEAPF32"] = HEAPF32 = new Float32Array(b);
      Module["HEAPF64"] = HEAPF64 = new Float64Array(b);
      Module["HEAP64"] = HEAP64 = new BigInt64Array(b);
      Module["HEAPU64"] = HEAPU64 = new BigUint64Array(b);
    }
    __name(updateMemoryViews, "updateMemoryViews");
    if (Module["wasmMemory"]) {
      wasmMemory = Module["wasmMemory"];
    } else {
      var INITIAL_MEMORY = Module["INITIAL_MEMORY"] || 33554432;
      wasmMemory = new WebAssembly.Memory({
        "initial": INITIAL_MEMORY / 65536,
        // In theory we should not need to emit the maximum if we want "unlimited"
        // or 4GB of memory, but VMs error on that atm, see
        // https://github.com/emscripten-core/emscripten/issues/14130
        // And in the pthreads case we definitely need to emit a maximum. So
        // always emit one.
        "maximum": 32768
      });
    }
    updateMemoryViews();
    var __RELOC_FUNCS__ = [];
    function preRun() {
      if (Module["preRun"]) {
        if (typeof Module["preRun"] == "function") Module["preRun"] = [Module["preRun"]];
        while (Module["preRun"].length) {
          addOnPreRun(Module["preRun"].shift());
        }
      }
      callRuntimeCallbacks(onPreRuns);
    }
    __name(preRun, "preRun");
    function initRuntime() {
      runtimeInitialized = true;
      callRuntimeCallbacks(__RELOC_FUNCS__);
      wasmExports["__wasm_call_ctors"]();
      callRuntimeCallbacks(onPostCtors);
    }
    __name(initRuntime, "initRuntime");
    function preMain() {
    }
    __name(preMain, "preMain");
    function postRun() {
      if (Module["postRun"]) {
        if (typeof Module["postRun"] == "function") Module["postRun"] = [Module["postRun"]];
        while (Module["postRun"].length) {
          addOnPostRun(Module["postRun"].shift());
        }
      }
      callRuntimeCallbacks(onPostRuns);
    }
    __name(postRun, "postRun");
    var runDependencies = 0;
    var dependenciesFulfilled = null;
    function getUniqueRunDependency(id) {
      return id;
    }
    __name(getUniqueRunDependency, "getUniqueRunDependency");
    function addRunDependency(id) {
      runDependencies++;
      Module["monitorRunDependencies"]?.(runDependencies);
    }
    __name(addRunDependency, "addRunDependency");
    function removeRunDependency(id) {
      runDependencies--;
      Module["monitorRunDependencies"]?.(runDependencies);
      if (runDependencies == 0) {
        if (dependenciesFulfilled) {
          var callback = dependenciesFulfilled;
          dependenciesFulfilled = null;
          callback();
        }
      }
    }
    __name(removeRunDependency, "removeRunDependency");
    function abort(what) {
      Module["onAbort"]?.(what);
      what = "Aborted(" + what + ")";
      err(what);
      ABORT = true;
      what += ". Build with -sASSERTIONS for more info.";
      var e = new WebAssembly.RuntimeError(what);
      readyPromiseReject(e);
      throw e;
    }
    __name(abort, "abort");
    var wasmBinaryFile;
    function findWasmBinary() {
      if (Module["locateFile"]) {
        return locateFile("tree-sitter.wasm");
      }
      return new URL("tree-sitter.wasm", bundleUrl).href;
    }
    __name(findWasmBinary, "findWasmBinary");
    function getBinarySync(file) {
      if (file == wasmBinaryFile && wasmBinary) {
        return new Uint8Array(wasmBinary);
      }
      if (readBinary) {
        return readBinary(file);
      }
      throw "both async and sync fetching of the wasm failed";
    }
    __name(getBinarySync, "getBinarySync");
    async function getWasmBinary(binaryFile) {
      if (!wasmBinary) {
        try {
          var response = await readAsync(binaryFile);
          return new Uint8Array(response);
        } catch {
        }
      }
      return getBinarySync(binaryFile);
    }
    __name(getWasmBinary, "getWasmBinary");
    async function instantiateArrayBuffer(binaryFile, imports) {
      try {
        var binary2 = await getWasmBinary(binaryFile);
        var instance2 = await WebAssembly.instantiate(binary2, imports);
        return instance2;
      } catch (reason) {
        err(`failed to asynchronously prepare wasm: ${reason}`);
        abort(reason);
      }
    }
    __name(instantiateArrayBuffer, "instantiateArrayBuffer");
    async function instantiateAsync(binary2, binaryFile, imports) {
      if (!binary2 && typeof WebAssembly.instantiateStreaming == "function" && !isFileURI(binaryFile) && !ENVIRONMENT_IS_NODE) {
        try {
          var response = fetch(binaryFile, {
            credentials: "same-origin"
          });
          var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
          return instantiationResult;
        } catch (reason) {
          err(`wasm streaming compile failed: ${reason}`);
          err("falling back to ArrayBuffer instantiation");
        }
      }
      return instantiateArrayBuffer(binaryFile, imports);
    }
    __name(instantiateAsync, "instantiateAsync");
    function getWasmImports() {
      return {
        "env": wasmImports,
        "wasi_snapshot_preview1": wasmImports,
        "GOT.mem": new Proxy(wasmImports, GOTHandler),
        "GOT.func": new Proxy(wasmImports, GOTHandler)
      };
    }
    __name(getWasmImports, "getWasmImports");
    async function createWasm() {
      function receiveInstance(instance2, module2) {
        wasmExports = instance2.exports;
        wasmExports = relocateExports(wasmExports, 1024);
        var metadata2 = getDylinkMetadata(module2);
        if (metadata2.neededDynlibs) {
          dynamicLibraries = metadata2.neededDynlibs.concat(dynamicLibraries);
        }
        mergeLibSymbols(wasmExports, "main");
        LDSO.init();
        loadDylibs();
        __RELOC_FUNCS__.push(wasmExports["__wasm_apply_data_relocs"]);
        removeRunDependency("wasm-instantiate");
        return wasmExports;
      }
      __name(receiveInstance, "receiveInstance");
      addRunDependency("wasm-instantiate");
      function receiveInstantiationResult(result2) {
        return receiveInstance(result2["instance"], result2["module"]);
      }
      __name(receiveInstantiationResult, "receiveInstantiationResult");
      var info2 = getWasmImports();
      if (Module["instantiateWasm"]) {
        return new Promise((resolve3, reject) => {
          Module["instantiateWasm"](info2, (mod, inst) => {
            receiveInstance(mod, inst);
            resolve3(mod.exports);
          });
        });
      }
      wasmBinaryFile ??= findWasmBinary();
      try {
        var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info2);
        var exports2 = receiveInstantiationResult(result);
        return exports2;
      } catch (e) {
        readyPromiseReject(e);
        return Promise.reject(e);
      }
    }
    __name(createWasm, "createWasm");
    var ASM_CONSTS = {};
    class ExitStatus {
      static {
        __name(this, "ExitStatus");
      }
      name = "ExitStatus";
      constructor(status2) {
        this.message = `Program terminated with exit(${status2})`;
        this.status = status2;
      }
    }
    var GOT = {};
    var currentModuleWeakSymbols = /* @__PURE__ */ new Set([]);
    var GOTHandler = {
      get(obj, symName) {
        var rtn = GOT[symName];
        if (!rtn) {
          rtn = GOT[symName] = new WebAssembly.Global({
            "value": "i32",
            "mutable": true
          });
        }
        if (!currentModuleWeakSymbols.has(symName)) {
          rtn.required = true;
        }
        return rtn;
      }
    };
    var LE_HEAP_LOAD_F32 = /* @__PURE__ */ __name((byteOffset) => HEAP_DATA_VIEW.getFloat32(byteOffset, true), "LE_HEAP_LOAD_F32");
    var LE_HEAP_LOAD_F64 = /* @__PURE__ */ __name((byteOffset) => HEAP_DATA_VIEW.getFloat64(byteOffset, true), "LE_HEAP_LOAD_F64");
    var LE_HEAP_LOAD_I16 = /* @__PURE__ */ __name((byteOffset) => HEAP_DATA_VIEW.getInt16(byteOffset, true), "LE_HEAP_LOAD_I16");
    var LE_HEAP_LOAD_I32 = /* @__PURE__ */ __name((byteOffset) => HEAP_DATA_VIEW.getInt32(byteOffset, true), "LE_HEAP_LOAD_I32");
    var LE_HEAP_LOAD_U16 = /* @__PURE__ */ __name((byteOffset) => HEAP_DATA_VIEW.getUint16(byteOffset, true), "LE_HEAP_LOAD_U16");
    var LE_HEAP_LOAD_U32 = /* @__PURE__ */ __name((byteOffset) => HEAP_DATA_VIEW.getUint32(byteOffset, true), "LE_HEAP_LOAD_U32");
    var LE_HEAP_STORE_F32 = /* @__PURE__ */ __name((byteOffset, value) => HEAP_DATA_VIEW.setFloat32(byteOffset, value, true), "LE_HEAP_STORE_F32");
    var LE_HEAP_STORE_F64 = /* @__PURE__ */ __name((byteOffset, value) => HEAP_DATA_VIEW.setFloat64(byteOffset, value, true), "LE_HEAP_STORE_F64");
    var LE_HEAP_STORE_I16 = /* @__PURE__ */ __name((byteOffset, value) => HEAP_DATA_VIEW.setInt16(byteOffset, value, true), "LE_HEAP_STORE_I16");
    var LE_HEAP_STORE_I32 = /* @__PURE__ */ __name((byteOffset, value) => HEAP_DATA_VIEW.setInt32(byteOffset, value, true), "LE_HEAP_STORE_I32");
    var LE_HEAP_STORE_U16 = /* @__PURE__ */ __name((byteOffset, value) => HEAP_DATA_VIEW.setUint16(byteOffset, value, true), "LE_HEAP_STORE_U16");
    var LE_HEAP_STORE_U32 = /* @__PURE__ */ __name((byteOffset, value) => HEAP_DATA_VIEW.setUint32(byteOffset, value, true), "LE_HEAP_STORE_U32");
    var callRuntimeCallbacks = /* @__PURE__ */ __name((callbacks) => {
      while (callbacks.length > 0) {
        callbacks.shift()(Module);
      }
    }, "callRuntimeCallbacks");
    var onPostRuns = [];
    var addOnPostRun = /* @__PURE__ */ __name((cb) => onPostRuns.unshift(cb), "addOnPostRun");
    var onPreRuns = [];
    var addOnPreRun = /* @__PURE__ */ __name((cb) => onPreRuns.unshift(cb), "addOnPreRun");
    var UTF8Decoder = typeof TextDecoder != "undefined" ? new TextDecoder() : void 0;
    var UTF8ArrayToString = /* @__PURE__ */ __name((heapOrArray, idx = 0, maxBytesToRead = NaN) => {
      var endIdx = idx + maxBytesToRead;
      var endPtr = idx;
      while (heapOrArray[endPtr] && !(endPtr >= endIdx)) ++endPtr;
      if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
        return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
      }
      var str = "";
      while (idx < endPtr) {
        var u0 = heapOrArray[idx++];
        if (!(u0 & 128)) {
          str += String.fromCharCode(u0);
          continue;
        }
        var u1 = heapOrArray[idx++] & 63;
        if ((u0 & 224) == 192) {
          str += String.fromCharCode((u0 & 31) << 6 | u1);
          continue;
        }
        var u2 = heapOrArray[idx++] & 63;
        if ((u0 & 240) == 224) {
          u0 = (u0 & 15) << 12 | u1 << 6 | u2;
        } else {
          u0 = (u0 & 7) << 18 | u1 << 12 | u2 << 6 | heapOrArray[idx++] & 63;
        }
        if (u0 < 65536) {
          str += String.fromCharCode(u0);
        } else {
          var ch = u0 - 65536;
          str += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
        }
      }
      return str;
    }, "UTF8ArrayToString");
    var getDylinkMetadata = /* @__PURE__ */ __name((binary2) => {
      var offset = 0;
      var end = 0;
      function getU8() {
        return binary2[offset++];
      }
      __name(getU8, "getU8");
      function getLEB() {
        var ret = 0;
        var mul = 1;
        while (1) {
          var byte = binary2[offset++];
          ret += (byte & 127) * mul;
          mul *= 128;
          if (!(byte & 128)) break;
        }
        return ret;
      }
      __name(getLEB, "getLEB");
      function getString() {
        var len = getLEB();
        offset += len;
        return UTF8ArrayToString(binary2, offset - len, len);
      }
      __name(getString, "getString");
      function failIf(condition, message) {
        if (condition) throw new Error(message);
      }
      __name(failIf, "failIf");
      var name2 = "dylink.0";
      if (binary2 instanceof WebAssembly.Module) {
        var dylinkSection = WebAssembly.Module.customSections(binary2, name2);
        if (dylinkSection.length === 0) {
          name2 = "dylink";
          dylinkSection = WebAssembly.Module.customSections(binary2, name2);
        }
        failIf(dylinkSection.length === 0, "need dylink section");
        binary2 = new Uint8Array(dylinkSection[0]);
        end = binary2.length;
      } else {
        var int32View = new Uint32Array(new Uint8Array(binary2.subarray(0, 24)).buffer);
        var magicNumberFound = int32View[0] == 1836278016 || int32View[0] == 6386541;
        failIf(!magicNumberFound, "need to see wasm magic number");
        failIf(binary2[8] !== 0, "need the dylink section to be first");
        offset = 9;
        var section_size = getLEB();
        end = offset + section_size;
        name2 = getString();
      }
      var customSection = {
        neededDynlibs: [],
        tlsExports: /* @__PURE__ */ new Set(),
        weakImports: /* @__PURE__ */ new Set()
      };
      if (name2 == "dylink") {
        customSection.memorySize = getLEB();
        customSection.memoryAlign = getLEB();
        customSection.tableSize = getLEB();
        customSection.tableAlign = getLEB();
        var neededDynlibsCount = getLEB();
        for (var i2 = 0; i2 < neededDynlibsCount; ++i2) {
          var libname = getString();
          customSection.neededDynlibs.push(libname);
        }
      } else {
        failIf(name2 !== "dylink.0");
        var WASM_DYLINK_MEM_INFO = 1;
        var WASM_DYLINK_NEEDED = 2;
        var WASM_DYLINK_EXPORT_INFO = 3;
        var WASM_DYLINK_IMPORT_INFO = 4;
        var WASM_SYMBOL_TLS = 256;
        var WASM_SYMBOL_BINDING_MASK = 3;
        var WASM_SYMBOL_BINDING_WEAK = 1;
        while (offset < end) {
          var subsectionType = getU8();
          var subsectionSize = getLEB();
          if (subsectionType === WASM_DYLINK_MEM_INFO) {
            customSection.memorySize = getLEB();
            customSection.memoryAlign = getLEB();
            customSection.tableSize = getLEB();
            customSection.tableAlign = getLEB();
          } else if (subsectionType === WASM_DYLINK_NEEDED) {
            var neededDynlibsCount = getLEB();
            for (var i2 = 0; i2 < neededDynlibsCount; ++i2) {
              libname = getString();
              customSection.neededDynlibs.push(libname);
            }
          } else if (subsectionType === WASM_DYLINK_EXPORT_INFO) {
            var count = getLEB();
            while (count--) {
              var symname = getString();
              var flags2 = getLEB();
              if (flags2 & WASM_SYMBOL_TLS) {
                customSection.tlsExports.add(symname);
              }
            }
          } else if (subsectionType === WASM_DYLINK_IMPORT_INFO) {
            var count = getLEB();
            while (count--) {
              var modname = getString();
              var symname = getString();
              var flags2 = getLEB();
              if ((flags2 & WASM_SYMBOL_BINDING_MASK) == WASM_SYMBOL_BINDING_WEAK) {
                customSection.weakImports.add(symname);
              }
            }
          } else {
            offset += subsectionSize;
          }
        }
      }
      return customSection;
    }, "getDylinkMetadata");
    function getValue(ptr, type = "i8") {
      if (type.endsWith("*")) type = "*";
      switch (type) {
        case "i1":
          return HEAP8[ptr];
        case "i8":
          return HEAP8[ptr];
        case "i16":
          return LE_HEAP_LOAD_I16((ptr >> 1) * 2);
        case "i32":
          return LE_HEAP_LOAD_I32((ptr >> 2) * 4);
        case "i64":
          return HEAP64[ptr >> 3];
        case "float":
          return LE_HEAP_LOAD_F32((ptr >> 2) * 4);
        case "double":
          return LE_HEAP_LOAD_F64((ptr >> 3) * 8);
        case "*":
          return LE_HEAP_LOAD_U32((ptr >> 2) * 4);
        default:
          abort(`invalid type for getValue: ${type}`);
      }
    }
    __name(getValue, "getValue");
    var newDSO = /* @__PURE__ */ __name((name2, handle2, syms) => {
      var dso = {
        refcount: Infinity,
        name: name2,
        exports: syms,
        global: true
      };
      LDSO.loadedLibsByName[name2] = dso;
      if (handle2 != void 0) {
        LDSO.loadedLibsByHandle[handle2] = dso;
      }
      return dso;
    }, "newDSO");
    var LDSO = {
      loadedLibsByName: {},
      loadedLibsByHandle: {},
      init() {
        newDSO("__main__", 0, wasmImports);
      }
    };
    var ___heap_base = 78224;
    var alignMemory = /* @__PURE__ */ __name((size, alignment) => Math.ceil(size / alignment) * alignment, "alignMemory");
    var getMemory = /* @__PURE__ */ __name((size) => {
      if (runtimeInitialized) {
        return _calloc(size, 1);
      }
      var ret = ___heap_base;
      var end = ret + alignMemory(size, 16);
      ___heap_base = end;
      GOT["__heap_base"].value = end;
      return ret;
    }, "getMemory");
    var isInternalSym = /* @__PURE__ */ __name((symName) => ["__cpp_exception", "__c_longjmp", "__wasm_apply_data_relocs", "__dso_handle", "__tls_size", "__tls_align", "__set_stack_limits", "_emscripten_tls_init", "__wasm_init_tls", "__wasm_call_ctors", "__start_em_asm", "__stop_em_asm", "__start_em_js", "__stop_em_js"].includes(symName) || symName.startsWith("__em_js__"), "isInternalSym");
    var uleb128Encode = /* @__PURE__ */ __name((n, target) => {
      if (n < 128) {
        target.push(n);
      } else {
        target.push(n % 128 | 128, n >> 7);
      }
    }, "uleb128Encode");
    var sigToWasmTypes = /* @__PURE__ */ __name((sig) => {
      var typeNames = {
        "i": "i32",
        "j": "i64",
        "f": "f32",
        "d": "f64",
        "e": "externref",
        "p": "i32"
      };
      var type = {
        parameters: [],
        results: sig[0] == "v" ? [] : [typeNames[sig[0]]]
      };
      for (var i2 = 1; i2 < sig.length; ++i2) {
        type.parameters.push(typeNames[sig[i2]]);
      }
      return type;
    }, "sigToWasmTypes");
    var generateFuncType = /* @__PURE__ */ __name((sig, target) => {
      var sigRet = sig.slice(0, 1);
      var sigParam = sig.slice(1);
      var typeCodes = {
        "i": 127,
        // i32
        "p": 127,
        // i32
        "j": 126,
        // i64
        "f": 125,
        // f32
        "d": 124,
        // f64
        "e": 111
      };
      target.push(96);
      uleb128Encode(sigParam.length, target);
      for (var i2 = 0; i2 < sigParam.length; ++i2) {
        target.push(typeCodes[sigParam[i2]]);
      }
      if (sigRet == "v") {
        target.push(0);
      } else {
        target.push(1, typeCodes[sigRet]);
      }
    }, "generateFuncType");
    var convertJsFunctionToWasm = /* @__PURE__ */ __name((func2, sig) => {
      if (typeof WebAssembly.Function == "function") {
        return new WebAssembly.Function(sigToWasmTypes(sig), func2);
      }
      var typeSectionBody = [1];
      generateFuncType(sig, typeSectionBody);
      var bytes2 = [
        0,
        97,
        115,
        109,
        // magic ("\0asm")
        1,
        0,
        0,
        0,
        // version: 1
        1
      ];
      uleb128Encode(typeSectionBody.length, bytes2);
      bytes2.push(...typeSectionBody);
      bytes2.push(
        2,
        7,
        // import section
        // (import "e" "f" (func 0 (type 0)))
        1,
        1,
        101,
        1,
        102,
        0,
        0,
        7,
        5,
        // export section
        // (export "f" (func 0 (type 0)))
        1,
        1,
        102,
        0,
        0
      );
      var module2 = new WebAssembly.Module(new Uint8Array(bytes2));
      var instance2 = new WebAssembly.Instance(module2, {
        "e": {
          "f": func2
        }
      });
      var wrappedFunc = instance2.exports["f"];
      return wrappedFunc;
    }, "convertJsFunctionToWasm");
    var wasmTableMirror = [];
    var wasmTable = new WebAssembly.Table({
      "initial": 31,
      "element": "anyfunc"
    });
    var getWasmTableEntry = /* @__PURE__ */ __name((funcPtr) => {
      var func2 = wasmTableMirror[funcPtr];
      if (!func2) {
        if (funcPtr >= wasmTableMirror.length) wasmTableMirror.length = funcPtr + 1;
        wasmTableMirror[funcPtr] = func2 = wasmTable.get(funcPtr);
      }
      return func2;
    }, "getWasmTableEntry");
    var updateTableMap = /* @__PURE__ */ __name((offset, count) => {
      if (functionsInTableMap) {
        for (var i2 = offset; i2 < offset + count; i2++) {
          var item = getWasmTableEntry(i2);
          if (item) {
            functionsInTableMap.set(item, i2);
          }
        }
      }
    }, "updateTableMap");
    var functionsInTableMap;
    var getFunctionAddress = /* @__PURE__ */ __name((func2) => {
      if (!functionsInTableMap) {
        functionsInTableMap = /* @__PURE__ */ new WeakMap();
        updateTableMap(0, wasmTable.length);
      }
      return functionsInTableMap.get(func2) || 0;
    }, "getFunctionAddress");
    var freeTableIndexes = [];
    var getEmptyTableSlot = /* @__PURE__ */ __name(() => {
      if (freeTableIndexes.length) {
        return freeTableIndexes.pop();
      }
      try {
        wasmTable.grow(1);
      } catch (err2) {
        if (!(err2 instanceof RangeError)) {
          throw err2;
        }
        throw "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH.";
      }
      return wasmTable.length - 1;
    }, "getEmptyTableSlot");
    var setWasmTableEntry = /* @__PURE__ */ __name((idx, func2) => {
      wasmTable.set(idx, func2);
      wasmTableMirror[idx] = wasmTable.get(idx);
    }, "setWasmTableEntry");
    var addFunction = /* @__PURE__ */ __name((func2, sig) => {
      var rtn = getFunctionAddress(func2);
      if (rtn) {
        return rtn;
      }
      var ret = getEmptyTableSlot();
      try {
        setWasmTableEntry(ret, func2);
      } catch (err2) {
        if (!(err2 instanceof TypeError)) {
          throw err2;
        }
        var wrapped = convertJsFunctionToWasm(func2, sig);
        setWasmTableEntry(ret, wrapped);
      }
      functionsInTableMap.set(func2, ret);
      return ret;
    }, "addFunction");
    var updateGOT = /* @__PURE__ */ __name((exports2, replace) => {
      for (var symName in exports2) {
        if (isInternalSym(symName)) {
          continue;
        }
        var value = exports2[symName];
        GOT[symName] ||= new WebAssembly.Global({
          "value": "i32",
          "mutable": true
        });
        if (replace || GOT[symName].value == 0) {
          if (typeof value == "function") {
            GOT[symName].value = addFunction(value);
          } else if (typeof value == "number") {
            GOT[symName].value = value;
          } else {
            err(`unhandled export type for '${symName}': ${typeof value}`);
          }
        }
      }
    }, "updateGOT");
    var relocateExports = /* @__PURE__ */ __name((exports2, memoryBase2, replace) => {
      var relocated = {};
      for (var e in exports2) {
        var value = exports2[e];
        if (typeof value == "object") {
          value = value.value;
        }
        if (typeof value == "number") {
          value += memoryBase2;
        }
        relocated[e] = value;
      }
      updateGOT(relocated, replace);
      return relocated;
    }, "relocateExports");
    var isSymbolDefined = /* @__PURE__ */ __name((symName) => {
      var existing = wasmImports[symName];
      if (!existing || existing.stub) {
        return false;
      }
      return true;
    }, "isSymbolDefined");
    var dynCall = /* @__PURE__ */ __name((sig, ptr, args22 = []) => {
      var rtn = getWasmTableEntry(ptr)(...args22);
      return rtn;
    }, "dynCall");
    var stackSave = /* @__PURE__ */ __name(() => _emscripten_stack_get_current(), "stackSave");
    var stackRestore = /* @__PURE__ */ __name((val2) => __emscripten_stack_restore(val2), "stackRestore");
    var createInvokeFunction = /* @__PURE__ */ __name((sig) => (ptr, ...args22) => {
      var sp = stackSave();
      try {
        return dynCall(sig, ptr, args22);
      } catch (e) {
        stackRestore(sp);
        if (e !== e + 0) throw e;
        _setThrew(1, 0);
        if (sig[0] == "j") return 0n;
      }
    }, "createInvokeFunction");
    var resolveGlobalSymbol = /* @__PURE__ */ __name((symName, direct = false) => {
      var sym;
      if (isSymbolDefined(symName)) {
        sym = wasmImports[symName];
      } else if (symName.startsWith("invoke_")) {
        sym = wasmImports[symName] = createInvokeFunction(symName.split("_")[1]);
      }
      return {
        sym,
        name: symName
      };
    }, "resolveGlobalSymbol");
    var onPostCtors = [];
    var addOnPostCtor = /* @__PURE__ */ __name((cb) => onPostCtors.unshift(cb), "addOnPostCtor");
    var UTF8ToString = /* @__PURE__ */ __name((ptr, maxBytesToRead) => ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead) : "", "UTF8ToString");
    var loadWebAssemblyModule = /* @__PURE__ */ __name((binary, flags, libName, localScope, handle) => {
      var metadata = getDylinkMetadata(binary);
      currentModuleWeakSymbols = metadata.weakImports;
      function loadModule() {
        var memAlign = Math.pow(2, metadata.memoryAlign);
        var memoryBase = metadata.memorySize ? alignMemory(getMemory(metadata.memorySize + memAlign), memAlign) : 0;
        var tableBase = metadata.tableSize ? wasmTable.length : 0;
        if (handle) {
          HEAP8[handle + 8] = 1;
          LE_HEAP_STORE_U32((handle + 12 >> 2) * 4, memoryBase);
          LE_HEAP_STORE_I32((handle + 16 >> 2) * 4, metadata.memorySize);
          LE_HEAP_STORE_U32((handle + 20 >> 2) * 4, tableBase);
          LE_HEAP_STORE_I32((handle + 24 >> 2) * 4, metadata.tableSize);
        }
        if (metadata.tableSize) {
          wasmTable.grow(metadata.tableSize);
        }
        var moduleExports;
        function resolveSymbol(sym) {
          var resolved2 = resolveGlobalSymbol(sym).sym;
          if (!resolved2 && localScope) {
            resolved2 = localScope[sym];
          }
          if (!resolved2) {
            resolved2 = moduleExports[sym];
          }
          return resolved2;
        }
        __name(resolveSymbol, "resolveSymbol");
        var proxyHandler = {
          get(stubs, prop) {
            switch (prop) {
              case "__memory_base":
                return memoryBase;
              case "__table_base":
                return tableBase;
            }
            if (prop in wasmImports && !wasmImports[prop].stub) {
              var res = wasmImports[prop];
              return res;
            }
            if (!(prop in stubs)) {
              var resolved2;
              stubs[prop] = (...args22) => {
                resolved2 ||= resolveSymbol(prop);
                return resolved2(...args22);
              };
            }
            return stubs[prop];
          }
        };
        var proxy = new Proxy({}, proxyHandler);
        var info = {
          "GOT.mem": new Proxy({}, GOTHandler),
          "GOT.func": new Proxy({}, GOTHandler),
          "env": proxy,
          "wasi_snapshot_preview1": proxy
        };
        function postInstantiation(module, instance) {
          updateTableMap(tableBase, metadata.tableSize);
          moduleExports = relocateExports(instance.exports, memoryBase);
          if (!flags.allowUndefined) {
            reportUndefinedSymbols();
          }
          function addEmAsm(addr, body) {
            var args = [];
            var arity = 0;
            for (; arity < 16; arity++) {
              if (body.indexOf("$" + arity) != -1) {
                args.push("$" + arity);
              } else {
                break;
              }
            }
            args = args.join(",");
            var func = `(${args}) => { ${body} };`;
            ASM_CONSTS[start] = eval(func);
          }
          __name(addEmAsm, "addEmAsm");
          if ("__start_em_asm" in moduleExports) {
            var start = moduleExports["__start_em_asm"];
            var stop = moduleExports["__stop_em_asm"];
            while (start < stop) {
              var jsString = UTF8ToString(start);
              addEmAsm(start, jsString);
              start = HEAPU8.indexOf(0, start) + 1;
            }
          }
          function addEmJs(name, cSig, body) {
            var jsArgs = [];
            cSig = cSig.slice(1, -1);
            if (cSig != "void") {
              cSig = cSig.split(",");
              for (var i in cSig) {
                var jsArg = cSig[i].split(" ").pop();
                jsArgs.push(jsArg.replace("*", ""));
              }
            }
            var func = `(${jsArgs}) => ${body};`;
            moduleExports[name] = eval(func);
          }
          __name(addEmJs, "addEmJs");
          for (var name in moduleExports) {
            if (name.startsWith("__em_js__")) {
              var start = moduleExports[name];
              var jsString = UTF8ToString(start);
              var parts = jsString.split("<::>");
              addEmJs(name.replace("__em_js__", ""), parts[0], parts[1]);
              delete moduleExports[name];
            }
          }
          var applyRelocs = moduleExports["__wasm_apply_data_relocs"];
          if (applyRelocs) {
            if (runtimeInitialized) {
              applyRelocs();
            } else {
              __RELOC_FUNCS__.push(applyRelocs);
            }
          }
          var init = moduleExports["__wasm_call_ctors"];
          if (init) {
            if (runtimeInitialized) {
              init();
            } else {
              addOnPostCtor(init);
            }
          }
          return moduleExports;
        }
        __name(postInstantiation, "postInstantiation");
        if (flags.loadAsync) {
          if (binary instanceof WebAssembly.Module) {
            var instance = new WebAssembly.Instance(binary, info);
            return Promise.resolve(postInstantiation(binary, instance));
          }
          return WebAssembly.instantiate(binary, info).then((result) => postInstantiation(result.module, result.instance));
        }
        var module = binary instanceof WebAssembly.Module ? binary : new WebAssembly.Module(binary);
        var instance = new WebAssembly.Instance(module, info);
        return postInstantiation(module, instance);
      }
      __name(loadModule, "loadModule");
      if (flags.loadAsync) {
        return metadata.neededDynlibs.reduce((chain, dynNeeded) => chain.then(() => loadDynamicLibrary(dynNeeded, flags, localScope)), Promise.resolve()).then(loadModule);
      }
      metadata.neededDynlibs.forEach((needed) => loadDynamicLibrary(needed, flags, localScope));
      return loadModule();
    }, "loadWebAssemblyModule");
    var mergeLibSymbols = /* @__PURE__ */ __name((exports2, libName2) => {
      for (var [sym, exp] of Object.entries(exports2)) {
        const setImport = /* @__PURE__ */ __name((target) => {
          if (!isSymbolDefined(target)) {
            wasmImports[target] = exp;
          }
        }, "setImport");
        setImport(sym);
        const main_alias = "__main_argc_argv";
        if (sym == "main") {
          setImport(main_alias);
        }
        if (sym == main_alias) {
          setImport("main");
        }
      }
    }, "mergeLibSymbols");
    var asyncLoad = /* @__PURE__ */ __name(async (url) => {
      var arrayBuffer = await readAsync(url);
      return new Uint8Array(arrayBuffer);
    }, "asyncLoad");
    function loadDynamicLibrary(libName2, flags2 = {
      global: true,
      nodelete: true
    }, localScope2, handle2) {
      var dso = LDSO.loadedLibsByName[libName2];
      if (dso) {
        if (!flags2.global) {
          if (localScope2) {
            Object.assign(localScope2, dso.exports);
          }
        } else if (!dso.global) {
          dso.global = true;
          mergeLibSymbols(dso.exports, libName2);
        }
        if (flags2.nodelete && dso.refcount !== Infinity) {
          dso.refcount = Infinity;
        }
        dso.refcount++;
        if (handle2) {
          LDSO.loadedLibsByHandle[handle2] = dso;
        }
        return flags2.loadAsync ? Promise.resolve(true) : true;
      }
      dso = newDSO(libName2, handle2, "loading");
      dso.refcount = flags2.nodelete ? Infinity : 1;
      dso.global = flags2.global;
      function loadLibData() {
        if (handle2) {
          var data = LE_HEAP_LOAD_U32((handle2 + 28 >> 2) * 4);
          var dataSize = LE_HEAP_LOAD_U32((handle2 + 32 >> 2) * 4);
          if (data && dataSize) {
            var libData = HEAP8.slice(data, data + dataSize);
            return flags2.loadAsync ? Promise.resolve(libData) : libData;
          }
        }
        var libFile = locateFile(libName2);
        if (flags2.loadAsync) {
          return asyncLoad(libFile);
        }
        if (!readBinary) {
          throw new Error(`${libFile}: file not found, and synchronous loading of external files is not available`);
        }
        return readBinary(libFile);
      }
      __name(loadLibData, "loadLibData");
      function getExports() {
        if (flags2.loadAsync) {
          return loadLibData().then((libData) => loadWebAssemblyModule(libData, flags2, libName2, localScope2, handle2));
        }
        return loadWebAssemblyModule(loadLibData(), flags2, libName2, localScope2, handle2);
      }
      __name(getExports, "getExports");
      function moduleLoaded(exports2) {
        if (dso.global) {
          mergeLibSymbols(exports2, libName2);
        } else if (localScope2) {
          Object.assign(localScope2, exports2);
        }
        dso.exports = exports2;
      }
      __name(moduleLoaded, "moduleLoaded");
      if (flags2.loadAsync) {
        return getExports().then((exports2) => {
          moduleLoaded(exports2);
          return true;
        });
      }
      moduleLoaded(getExports());
      return true;
    }
    __name(loadDynamicLibrary, "loadDynamicLibrary");
    var reportUndefinedSymbols = /* @__PURE__ */ __name(() => {
      for (var [symName, entry] of Object.entries(GOT)) {
        if (entry.value == 0) {
          var value = resolveGlobalSymbol(symName, true).sym;
          if (!value && !entry.required) {
            continue;
          }
          if (typeof value == "function") {
            entry.value = addFunction(value, value.sig);
          } else if (typeof value == "number") {
            entry.value = value;
          } else {
            throw new Error(`bad export type for '${symName}': ${typeof value}`);
          }
        }
      }
    }, "reportUndefinedSymbols");
    var loadDylibs = /* @__PURE__ */ __name(() => {
      if (!dynamicLibraries.length) {
        reportUndefinedSymbols();
        return;
      }
      addRunDependency("loadDylibs");
      dynamicLibraries.reduce((chain, lib) => chain.then(() => loadDynamicLibrary(lib, {
        loadAsync: true,
        global: true,
        nodelete: true,
        allowUndefined: true
      })), Promise.resolve()).then(() => {
        reportUndefinedSymbols();
        removeRunDependency("loadDylibs");
      });
    }, "loadDylibs");
    var noExitRuntime = Module["noExitRuntime"] || true;
    function setValue(ptr, value, type = "i8") {
      if (type.endsWith("*")) type = "*";
      switch (type) {
        case "i1":
          HEAP8[ptr] = value;
          break;
        case "i8":
          HEAP8[ptr] = value;
          break;
        case "i16":
          LE_HEAP_STORE_I16((ptr >> 1) * 2, value);
          break;
        case "i32":
          LE_HEAP_STORE_I32((ptr >> 2) * 4, value);
          break;
        case "i64":
          HEAP64[ptr >> 3] = BigInt(value);
          break;
        case "float":
          LE_HEAP_STORE_F32((ptr >> 2) * 4, value);
          break;
        case "double":
          LE_HEAP_STORE_F64((ptr >> 3) * 8, value);
          break;
        case "*":
          LE_HEAP_STORE_U32((ptr >> 2) * 4, value);
          break;
        default:
          abort(`invalid type for setValue: ${type}`);
      }
    }
    __name(setValue, "setValue");
    var ___memory_base = new WebAssembly.Global({
      "value": "i32",
      "mutable": false
    }, 1024);
    var ___stack_pointer = new WebAssembly.Global({
      "value": "i32",
      "mutable": true
    }, 78224);
    var ___table_base = new WebAssembly.Global({
      "value": "i32",
      "mutable": false
    }, 1);
    var __abort_js = /* @__PURE__ */ __name(() => abort(""), "__abort_js");
    __abort_js.sig = "v";
    var _emscripten_get_now = /* @__PURE__ */ __name(() => performance.now(), "_emscripten_get_now");
    _emscripten_get_now.sig = "d";
    var _emscripten_date_now = /* @__PURE__ */ __name(() => Date.now(), "_emscripten_date_now");
    _emscripten_date_now.sig = "d";
    var nowIsMonotonic = 1;
    var checkWasiClock = /* @__PURE__ */ __name((clock_id) => clock_id >= 0 && clock_id <= 3, "checkWasiClock");
    var INT53_MAX = 9007199254740992;
    var INT53_MIN = -9007199254740992;
    var bigintToI53Checked = /* @__PURE__ */ __name((num) => num < INT53_MIN || num > INT53_MAX ? NaN : Number(num), "bigintToI53Checked");
    function _clock_time_get(clk_id, ignored_precision, ptime) {
      ignored_precision = bigintToI53Checked(ignored_precision);
      if (!checkWasiClock(clk_id)) {
        return 28;
      }
      var now;
      if (clk_id === 0) {
        now = _emscripten_date_now();
      } else if (nowIsMonotonic) {
        now = _emscripten_get_now();
      } else {
        return 52;
      }
      var nsec = Math.round(now * 1e3 * 1e3);
      HEAP64[ptime >> 3] = BigInt(nsec);
      return 0;
    }
    __name(_clock_time_get, "_clock_time_get");
    _clock_time_get.sig = "iijp";
    var getHeapMax = /* @__PURE__ */ __name(() => (
      // Stay one Wasm page short of 4GB: while e.g. Chrome is able to allocate
      // full 4GB Wasm memories, the size will wrap back to 0 bytes in Wasm side
      // for any code that deals with heap sizes, which would require special
      // casing all heap size related code to treat 0 specially.
      2147483648
    ), "getHeapMax");
    var growMemory = /* @__PURE__ */ __name((size) => {
      var b = wasmMemory.buffer;
      var pages = (size - b.byteLength + 65535) / 65536 | 0;
      try {
        wasmMemory.grow(pages);
        updateMemoryViews();
        return 1;
      } catch (e) {
      }
    }, "growMemory");
    var _emscripten_resize_heap = /* @__PURE__ */ __name((requestedSize) => {
      var oldSize = HEAPU8.length;
      requestedSize >>>= 0;
      var maxHeapSize = getHeapMax();
      if (requestedSize > maxHeapSize) {
        return false;
      }
      for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
        var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
        overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
        var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
        var replacement = growMemory(newSize);
        if (replacement) {
          return true;
        }
      }
      return false;
    }, "_emscripten_resize_heap");
    _emscripten_resize_heap.sig = "ip";
    var _fd_close = /* @__PURE__ */ __name((fd) => 52, "_fd_close");
    _fd_close.sig = "ii";
    function _fd_seek(fd, offset, whence, newOffset) {
      offset = bigintToI53Checked(offset);
      return 70;
    }
    __name(_fd_seek, "_fd_seek");
    _fd_seek.sig = "iijip";
    var printCharBuffers = [null, [], []];
    var printChar = /* @__PURE__ */ __name((stream, curr) => {
      var buffer = printCharBuffers[stream];
      if (curr === 0 || curr === 10) {
        (stream === 1 ? out : err)(UTF8ArrayToString(buffer));
        buffer.length = 0;
      } else {
        buffer.push(curr);
      }
    }, "printChar");
    var flush_NO_FILESYSTEM = /* @__PURE__ */ __name(() => {
      if (printCharBuffers[1].length) printChar(1, 10);
      if (printCharBuffers[2].length) printChar(2, 10);
    }, "flush_NO_FILESYSTEM");
    var SYSCALLS = {
      varargs: void 0,
      getStr(ptr) {
        var ret = UTF8ToString(ptr);
        return ret;
      }
    };
    var _fd_write = /* @__PURE__ */ __name((fd, iov, iovcnt, pnum) => {
      var num = 0;
      for (var i2 = 0; i2 < iovcnt; i2++) {
        var ptr = LE_HEAP_LOAD_U32((iov >> 2) * 4);
        var len = LE_HEAP_LOAD_U32((iov + 4 >> 2) * 4);
        iov += 8;
        for (var j = 0; j < len; j++) {
          printChar(fd, HEAPU8[ptr + j]);
        }
        num += len;
      }
      LE_HEAP_STORE_U32((pnum >> 2) * 4, num);
      return 0;
    }, "_fd_write");
    _fd_write.sig = "iippp";
    function _tree_sitter_log_callback(isLexMessage, messageAddress) {
      if (Module.currentLogCallback) {
        const message = UTF8ToString(messageAddress);
        Module.currentLogCallback(message, isLexMessage !== 0);
      }
    }
    __name(_tree_sitter_log_callback, "_tree_sitter_log_callback");
    function _tree_sitter_parse_callback(inputBufferAddress, index, row3, column, lengthAddress) {
      const INPUT_BUFFER_SIZE = 10 * 1024;
      const string = Module.currentParseCallback(index, {
        row: row3,
        column
      });
      if (typeof string === "string") {
        setValue(lengthAddress, string.length, "i32");
        stringToUTF16(string, inputBufferAddress, INPUT_BUFFER_SIZE);
      } else {
        setValue(lengthAddress, 0, "i32");
      }
    }
    __name(_tree_sitter_parse_callback, "_tree_sitter_parse_callback");
    function _tree_sitter_progress_callback(currentOffset, hasError) {
      if (Module.currentProgressCallback) {
        return Module.currentProgressCallback({
          currentOffset,
          hasError
        });
      }
      return false;
    }
    __name(_tree_sitter_progress_callback, "_tree_sitter_progress_callback");
    function _tree_sitter_query_progress_callback(currentOffset) {
      if (Module.currentQueryProgressCallback) {
        return Module.currentQueryProgressCallback({
          currentOffset
        });
      }
      return false;
    }
    __name(_tree_sitter_query_progress_callback, "_tree_sitter_query_progress_callback");
    var runtimeKeepaliveCounter = 0;
    var keepRuntimeAlive = /* @__PURE__ */ __name(() => noExitRuntime || runtimeKeepaliveCounter > 0, "keepRuntimeAlive");
    var _proc_exit = /* @__PURE__ */ __name((code) => {
      EXITSTATUS = code;
      if (!keepRuntimeAlive()) {
        Module["onExit"]?.(code);
        ABORT = true;
      }
      quit_(code, new ExitStatus(code));
    }, "_proc_exit");
    _proc_exit.sig = "vi";
    var exitJS = /* @__PURE__ */ __name((status2, implicit) => {
      EXITSTATUS = status2;
      _proc_exit(status2);
    }, "exitJS");
    var handleException = /* @__PURE__ */ __name((e) => {
      if (e instanceof ExitStatus || e == "unwind") {
        return EXITSTATUS;
      }
      quit_(1, e);
    }, "handleException");
    var lengthBytesUTF8 = /* @__PURE__ */ __name((str) => {
      var len = 0;
      for (var i2 = 0; i2 < str.length; ++i2) {
        var c = str.charCodeAt(i2);
        if (c <= 127) {
          len++;
        } else if (c <= 2047) {
          len += 2;
        } else if (c >= 55296 && c <= 57343) {
          len += 4;
          ++i2;
        } else {
          len += 3;
        }
      }
      return len;
    }, "lengthBytesUTF8");
    var stringToUTF8Array = /* @__PURE__ */ __name((str, heap, outIdx, maxBytesToWrite) => {
      if (!(maxBytesToWrite > 0)) return 0;
      var startIdx = outIdx;
      var endIdx = outIdx + maxBytesToWrite - 1;
      for (var i2 = 0; i2 < str.length; ++i2) {
        var u = str.charCodeAt(i2);
        if (u >= 55296 && u <= 57343) {
          var u1 = str.charCodeAt(++i2);
          u = 65536 + ((u & 1023) << 10) | u1 & 1023;
        }
        if (u <= 127) {
          if (outIdx >= endIdx) break;
          heap[outIdx++] = u;
        } else if (u <= 2047) {
          if (outIdx + 1 >= endIdx) break;
          heap[outIdx++] = 192 | u >> 6;
          heap[outIdx++] = 128 | u & 63;
        } else if (u <= 65535) {
          if (outIdx + 2 >= endIdx) break;
          heap[outIdx++] = 224 | u >> 12;
          heap[outIdx++] = 128 | u >> 6 & 63;
          heap[outIdx++] = 128 | u & 63;
        } else {
          if (outIdx + 3 >= endIdx) break;
          heap[outIdx++] = 240 | u >> 18;
          heap[outIdx++] = 128 | u >> 12 & 63;
          heap[outIdx++] = 128 | u >> 6 & 63;
          heap[outIdx++] = 128 | u & 63;
        }
      }
      heap[outIdx] = 0;
      return outIdx - startIdx;
    }, "stringToUTF8Array");
    var stringToUTF8 = /* @__PURE__ */ __name((str, outPtr, maxBytesToWrite) => stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite), "stringToUTF8");
    var stackAlloc = /* @__PURE__ */ __name((sz) => __emscripten_stack_alloc(sz), "stackAlloc");
    var stringToUTF8OnStack = /* @__PURE__ */ __name((str) => {
      var size = lengthBytesUTF8(str) + 1;
      var ret = stackAlloc(size);
      stringToUTF8(str, ret, size);
      return ret;
    }, "stringToUTF8OnStack");
    var AsciiToString = /* @__PURE__ */ __name((ptr) => {
      var str = "";
      while (1) {
        var ch = HEAPU8[ptr++];
        if (!ch) return str;
        str += String.fromCharCode(ch);
      }
    }, "AsciiToString");
    var stringToUTF16 = /* @__PURE__ */ __name((str, outPtr, maxBytesToWrite) => {
      maxBytesToWrite ??= 2147483647;
      if (maxBytesToWrite < 2) return 0;
      maxBytesToWrite -= 2;
      var startPtr = outPtr;
      var numCharsToWrite = maxBytesToWrite < str.length * 2 ? maxBytesToWrite / 2 : str.length;
      for (var i2 = 0; i2 < numCharsToWrite; ++i2) {
        var codeUnit = str.charCodeAt(i2);
        LE_HEAP_STORE_I16((outPtr >> 1) * 2, codeUnit);
        outPtr += 2;
      }
      LE_HEAP_STORE_I16((outPtr >> 1) * 2, 0);
      return outPtr - startPtr;
    }, "stringToUTF16");
    var wasmImports = {
      /** @export */
      __heap_base: ___heap_base,
      /** @export */
      __indirect_function_table: wasmTable,
      /** @export */
      __memory_base: ___memory_base,
      /** @export */
      __stack_pointer: ___stack_pointer,
      /** @export */
      __table_base: ___table_base,
      /** @export */
      _abort_js: __abort_js,
      /** @export */
      clock_time_get: _clock_time_get,
      /** @export */
      emscripten_resize_heap: _emscripten_resize_heap,
      /** @export */
      fd_close: _fd_close,
      /** @export */
      fd_seek: _fd_seek,
      /** @export */
      fd_write: _fd_write,
      /** @export */
      memory: wasmMemory,
      /** @export */
      tree_sitter_log_callback: _tree_sitter_log_callback,
      /** @export */
      tree_sitter_parse_callback: _tree_sitter_parse_callback,
      /** @export */
      tree_sitter_progress_callback: _tree_sitter_progress_callback,
      /** @export */
      tree_sitter_query_progress_callback: _tree_sitter_query_progress_callback
    };
    var wasmExports = await createWasm();
    var ___wasm_call_ctors = wasmExports["__wasm_call_ctors"];
    var _malloc = Module["_malloc"] = wasmExports["malloc"];
    var _calloc = Module["_calloc"] = wasmExports["calloc"];
    var _realloc = Module["_realloc"] = wasmExports["realloc"];
    var _free = Module["_free"] = wasmExports["free"];
    var _memcmp = Module["_memcmp"] = wasmExports["memcmp"];
    var _ts_language_symbol_count = Module["_ts_language_symbol_count"] = wasmExports["ts_language_symbol_count"];
    var _ts_language_state_count = Module["_ts_language_state_count"] = wasmExports["ts_language_state_count"];
    var _ts_language_version = Module["_ts_language_version"] = wasmExports["ts_language_version"];
    var _ts_language_abi_version = Module["_ts_language_abi_version"] = wasmExports["ts_language_abi_version"];
    var _ts_language_metadata = Module["_ts_language_metadata"] = wasmExports["ts_language_metadata"];
    var _ts_language_name = Module["_ts_language_name"] = wasmExports["ts_language_name"];
    var _ts_language_field_count = Module["_ts_language_field_count"] = wasmExports["ts_language_field_count"];
    var _ts_language_next_state = Module["_ts_language_next_state"] = wasmExports["ts_language_next_state"];
    var _ts_language_symbol_name = Module["_ts_language_symbol_name"] = wasmExports["ts_language_symbol_name"];
    var _ts_language_symbol_for_name = Module["_ts_language_symbol_for_name"] = wasmExports["ts_language_symbol_for_name"];
    var _strncmp = Module["_strncmp"] = wasmExports["strncmp"];
    var _ts_language_symbol_type = Module["_ts_language_symbol_type"] = wasmExports["ts_language_symbol_type"];
    var _ts_language_field_name_for_id = Module["_ts_language_field_name_for_id"] = wasmExports["ts_language_field_name_for_id"];
    var _ts_lookahead_iterator_new = Module["_ts_lookahead_iterator_new"] = wasmExports["ts_lookahead_iterator_new"];
    var _ts_lookahead_iterator_delete = Module["_ts_lookahead_iterator_delete"] = wasmExports["ts_lookahead_iterator_delete"];
    var _ts_lookahead_iterator_reset_state = Module["_ts_lookahead_iterator_reset_state"] = wasmExports["ts_lookahead_iterator_reset_state"];
    var _ts_lookahead_iterator_reset = Module["_ts_lookahead_iterator_reset"] = wasmExports["ts_lookahead_iterator_reset"];
    var _ts_lookahead_iterator_next = Module["_ts_lookahead_iterator_next"] = wasmExports["ts_lookahead_iterator_next"];
    var _ts_lookahead_iterator_current_symbol = Module["_ts_lookahead_iterator_current_symbol"] = wasmExports["ts_lookahead_iterator_current_symbol"];
    var _ts_parser_delete = Module["_ts_parser_delete"] = wasmExports["ts_parser_delete"];
    var _ts_parser_reset = Module["_ts_parser_reset"] = wasmExports["ts_parser_reset"];
    var _ts_parser_set_language = Module["_ts_parser_set_language"] = wasmExports["ts_parser_set_language"];
    var _ts_parser_timeout_micros = Module["_ts_parser_timeout_micros"] = wasmExports["ts_parser_timeout_micros"];
    var _ts_parser_set_timeout_micros = Module["_ts_parser_set_timeout_micros"] = wasmExports["ts_parser_set_timeout_micros"];
    var _ts_parser_set_included_ranges = Module["_ts_parser_set_included_ranges"] = wasmExports["ts_parser_set_included_ranges"];
    var _ts_query_new = Module["_ts_query_new"] = wasmExports["ts_query_new"];
    var _ts_query_delete = Module["_ts_query_delete"] = wasmExports["ts_query_delete"];
    var _iswspace = Module["_iswspace"] = wasmExports["iswspace"];
    var _iswalnum = Module["_iswalnum"] = wasmExports["iswalnum"];
    var _ts_query_pattern_count = Module["_ts_query_pattern_count"] = wasmExports["ts_query_pattern_count"];
    var _ts_query_capture_count = Module["_ts_query_capture_count"] = wasmExports["ts_query_capture_count"];
    var _ts_query_string_count = Module["_ts_query_string_count"] = wasmExports["ts_query_string_count"];
    var _ts_query_capture_name_for_id = Module["_ts_query_capture_name_for_id"] = wasmExports["ts_query_capture_name_for_id"];
    var _ts_query_capture_quantifier_for_id = Module["_ts_query_capture_quantifier_for_id"] = wasmExports["ts_query_capture_quantifier_for_id"];
    var _ts_query_string_value_for_id = Module["_ts_query_string_value_for_id"] = wasmExports["ts_query_string_value_for_id"];
    var _ts_query_predicates_for_pattern = Module["_ts_query_predicates_for_pattern"] = wasmExports["ts_query_predicates_for_pattern"];
    var _ts_query_start_byte_for_pattern = Module["_ts_query_start_byte_for_pattern"] = wasmExports["ts_query_start_byte_for_pattern"];
    var _ts_query_end_byte_for_pattern = Module["_ts_query_end_byte_for_pattern"] = wasmExports["ts_query_end_byte_for_pattern"];
    var _ts_query_is_pattern_rooted = Module["_ts_query_is_pattern_rooted"] = wasmExports["ts_query_is_pattern_rooted"];
    var _ts_query_is_pattern_non_local = Module["_ts_query_is_pattern_non_local"] = wasmExports["ts_query_is_pattern_non_local"];
    var _ts_query_is_pattern_guaranteed_at_step = Module["_ts_query_is_pattern_guaranteed_at_step"] = wasmExports["ts_query_is_pattern_guaranteed_at_step"];
    var _ts_query_disable_capture = Module["_ts_query_disable_capture"] = wasmExports["ts_query_disable_capture"];
    var _ts_query_disable_pattern = Module["_ts_query_disable_pattern"] = wasmExports["ts_query_disable_pattern"];
    var _ts_tree_copy = Module["_ts_tree_copy"] = wasmExports["ts_tree_copy"];
    var _ts_tree_delete = Module["_ts_tree_delete"] = wasmExports["ts_tree_delete"];
    var _ts_init = Module["_ts_init"] = wasmExports["ts_init"];
    var _ts_parser_new_wasm = Module["_ts_parser_new_wasm"] = wasmExports["ts_parser_new_wasm"];
    var _ts_parser_enable_logger_wasm = Module["_ts_parser_enable_logger_wasm"] = wasmExports["ts_parser_enable_logger_wasm"];
    var _ts_parser_parse_wasm = Module["_ts_parser_parse_wasm"] = wasmExports["ts_parser_parse_wasm"];
    var _ts_parser_included_ranges_wasm = Module["_ts_parser_included_ranges_wasm"] = wasmExports["ts_parser_included_ranges_wasm"];
    var _ts_language_type_is_named_wasm = Module["_ts_language_type_is_named_wasm"] = wasmExports["ts_language_type_is_named_wasm"];
    var _ts_language_type_is_visible_wasm = Module["_ts_language_type_is_visible_wasm"] = wasmExports["ts_language_type_is_visible_wasm"];
    var _ts_language_supertypes_wasm = Module["_ts_language_supertypes_wasm"] = wasmExports["ts_language_supertypes_wasm"];
    var _ts_language_subtypes_wasm = Module["_ts_language_subtypes_wasm"] = wasmExports["ts_language_subtypes_wasm"];
    var _ts_tree_root_node_wasm = Module["_ts_tree_root_node_wasm"] = wasmExports["ts_tree_root_node_wasm"];
    var _ts_tree_root_node_with_offset_wasm = Module["_ts_tree_root_node_with_offset_wasm"] = wasmExports["ts_tree_root_node_with_offset_wasm"];
    var _ts_tree_edit_wasm = Module["_ts_tree_edit_wasm"] = wasmExports["ts_tree_edit_wasm"];
    var _ts_tree_included_ranges_wasm = Module["_ts_tree_included_ranges_wasm"] = wasmExports["ts_tree_included_ranges_wasm"];
    var _ts_tree_get_changed_ranges_wasm = Module["_ts_tree_get_changed_ranges_wasm"] = wasmExports["ts_tree_get_changed_ranges_wasm"];
    var _ts_tree_cursor_new_wasm = Module["_ts_tree_cursor_new_wasm"] = wasmExports["ts_tree_cursor_new_wasm"];
    var _ts_tree_cursor_copy_wasm = Module["_ts_tree_cursor_copy_wasm"] = wasmExports["ts_tree_cursor_copy_wasm"];
    var _ts_tree_cursor_delete_wasm = Module["_ts_tree_cursor_delete_wasm"] = wasmExports["ts_tree_cursor_delete_wasm"];
    var _ts_tree_cursor_reset_wasm = Module["_ts_tree_cursor_reset_wasm"] = wasmExports["ts_tree_cursor_reset_wasm"];
    var _ts_tree_cursor_reset_to_wasm = Module["_ts_tree_cursor_reset_to_wasm"] = wasmExports["ts_tree_cursor_reset_to_wasm"];
    var _ts_tree_cursor_goto_first_child_wasm = Module["_ts_tree_cursor_goto_first_child_wasm"] = wasmExports["ts_tree_cursor_goto_first_child_wasm"];
    var _ts_tree_cursor_goto_last_child_wasm = Module["_ts_tree_cursor_goto_last_child_wasm"] = wasmExports["ts_tree_cursor_goto_last_child_wasm"];
    var _ts_tree_cursor_goto_first_child_for_index_wasm = Module["_ts_tree_cursor_goto_first_child_for_index_wasm"] = wasmExports["ts_tree_cursor_goto_first_child_for_index_wasm"];
    var _ts_tree_cursor_goto_first_child_for_position_wasm = Module["_ts_tree_cursor_goto_first_child_for_position_wasm"] = wasmExports["ts_tree_cursor_goto_first_child_for_position_wasm"];
    var _ts_tree_cursor_goto_next_sibling_wasm = Module["_ts_tree_cursor_goto_next_sibling_wasm"] = wasmExports["ts_tree_cursor_goto_next_sibling_wasm"];
    var _ts_tree_cursor_goto_previous_sibling_wasm = Module["_ts_tree_cursor_goto_previous_sibling_wasm"] = wasmExports["ts_tree_cursor_goto_previous_sibling_wasm"];
    var _ts_tree_cursor_goto_descendant_wasm = Module["_ts_tree_cursor_goto_descendant_wasm"] = wasmExports["ts_tree_cursor_goto_descendant_wasm"];
    var _ts_tree_cursor_goto_parent_wasm = Module["_ts_tree_cursor_goto_parent_wasm"] = wasmExports["ts_tree_cursor_goto_parent_wasm"];
    var _ts_tree_cursor_current_node_type_id_wasm = Module["_ts_tree_cursor_current_node_type_id_wasm"] = wasmExports["ts_tree_cursor_current_node_type_id_wasm"];
    var _ts_tree_cursor_current_node_state_id_wasm = Module["_ts_tree_cursor_current_node_state_id_wasm"] = wasmExports["ts_tree_cursor_current_node_state_id_wasm"];
    var _ts_tree_cursor_current_node_is_named_wasm = Module["_ts_tree_cursor_current_node_is_named_wasm"] = wasmExports["ts_tree_cursor_current_node_is_named_wasm"];
    var _ts_tree_cursor_current_node_is_missing_wasm = Module["_ts_tree_cursor_current_node_is_missing_wasm"] = wasmExports["ts_tree_cursor_current_node_is_missing_wasm"];
    var _ts_tree_cursor_current_node_id_wasm = Module["_ts_tree_cursor_current_node_id_wasm"] = wasmExports["ts_tree_cursor_current_node_id_wasm"];
    var _ts_tree_cursor_start_position_wasm = Module["_ts_tree_cursor_start_position_wasm"] = wasmExports["ts_tree_cursor_start_position_wasm"];
    var _ts_tree_cursor_end_position_wasm = Module["_ts_tree_cursor_end_position_wasm"] = wasmExports["ts_tree_cursor_end_position_wasm"];
    var _ts_tree_cursor_start_index_wasm = Module["_ts_tree_cursor_start_index_wasm"] = wasmExports["ts_tree_cursor_start_index_wasm"];
    var _ts_tree_cursor_end_index_wasm = Module["_ts_tree_cursor_end_index_wasm"] = wasmExports["ts_tree_cursor_end_index_wasm"];
    var _ts_tree_cursor_current_field_id_wasm = Module["_ts_tree_cursor_current_field_id_wasm"] = wasmExports["ts_tree_cursor_current_field_id_wasm"];
    var _ts_tree_cursor_current_depth_wasm = Module["_ts_tree_cursor_current_depth_wasm"] = wasmExports["ts_tree_cursor_current_depth_wasm"];
    var _ts_tree_cursor_current_descendant_index_wasm = Module["_ts_tree_cursor_current_descendant_index_wasm"] = wasmExports["ts_tree_cursor_current_descendant_index_wasm"];
    var _ts_tree_cursor_current_node_wasm = Module["_ts_tree_cursor_current_node_wasm"] = wasmExports["ts_tree_cursor_current_node_wasm"];
    var _ts_node_symbol_wasm = Module["_ts_node_symbol_wasm"] = wasmExports["ts_node_symbol_wasm"];
    var _ts_node_field_name_for_child_wasm = Module["_ts_node_field_name_for_child_wasm"] = wasmExports["ts_node_field_name_for_child_wasm"];
    var _ts_node_field_name_for_named_child_wasm = Module["_ts_node_field_name_for_named_child_wasm"] = wasmExports["ts_node_field_name_for_named_child_wasm"];
    var _ts_node_children_by_field_id_wasm = Module["_ts_node_children_by_field_id_wasm"] = wasmExports["ts_node_children_by_field_id_wasm"];
    var _ts_node_first_child_for_byte_wasm = Module["_ts_node_first_child_for_byte_wasm"] = wasmExports["ts_node_first_child_for_byte_wasm"];
    var _ts_node_first_named_child_for_byte_wasm = Module["_ts_node_first_named_child_for_byte_wasm"] = wasmExports["ts_node_first_named_child_for_byte_wasm"];
    var _ts_node_grammar_symbol_wasm = Module["_ts_node_grammar_symbol_wasm"] = wasmExports["ts_node_grammar_symbol_wasm"];
    var _ts_node_child_count_wasm = Module["_ts_node_child_count_wasm"] = wasmExports["ts_node_child_count_wasm"];
    var _ts_node_named_child_count_wasm = Module["_ts_node_named_child_count_wasm"] = wasmExports["ts_node_named_child_count_wasm"];
    var _ts_node_child_wasm = Module["_ts_node_child_wasm"] = wasmExports["ts_node_child_wasm"];
    var _ts_node_named_child_wasm = Module["_ts_node_named_child_wasm"] = wasmExports["ts_node_named_child_wasm"];
    var _ts_node_child_by_field_id_wasm = Module["_ts_node_child_by_field_id_wasm"] = wasmExports["ts_node_child_by_field_id_wasm"];
    var _ts_node_next_sibling_wasm = Module["_ts_node_next_sibling_wasm"] = wasmExports["ts_node_next_sibling_wasm"];
    var _ts_node_prev_sibling_wasm = Module["_ts_node_prev_sibling_wasm"] = wasmExports["ts_node_prev_sibling_wasm"];
    var _ts_node_next_named_sibling_wasm = Module["_ts_node_next_named_sibling_wasm"] = wasmExports["ts_node_next_named_sibling_wasm"];
    var _ts_node_prev_named_sibling_wasm = Module["_ts_node_prev_named_sibling_wasm"] = wasmExports["ts_node_prev_named_sibling_wasm"];
    var _ts_node_descendant_count_wasm = Module["_ts_node_descendant_count_wasm"] = wasmExports["ts_node_descendant_count_wasm"];
    var _ts_node_parent_wasm = Module["_ts_node_parent_wasm"] = wasmExports["ts_node_parent_wasm"];
    var _ts_node_child_with_descendant_wasm = Module["_ts_node_child_with_descendant_wasm"] = wasmExports["ts_node_child_with_descendant_wasm"];
    var _ts_node_descendant_for_index_wasm = Module["_ts_node_descendant_for_index_wasm"] = wasmExports["ts_node_descendant_for_index_wasm"];
    var _ts_node_named_descendant_for_index_wasm = Module["_ts_node_named_descendant_for_index_wasm"] = wasmExports["ts_node_named_descendant_for_index_wasm"];
    var _ts_node_descendant_for_position_wasm = Module["_ts_node_descendant_for_position_wasm"] = wasmExports["ts_node_descendant_for_position_wasm"];
    var _ts_node_named_descendant_for_position_wasm = Module["_ts_node_named_descendant_for_position_wasm"] = wasmExports["ts_node_named_descendant_for_position_wasm"];
    var _ts_node_start_point_wasm = Module["_ts_node_start_point_wasm"] = wasmExports["ts_node_start_point_wasm"];
    var _ts_node_end_point_wasm = Module["_ts_node_end_point_wasm"] = wasmExports["ts_node_end_point_wasm"];
    var _ts_node_start_index_wasm = Module["_ts_node_start_index_wasm"] = wasmExports["ts_node_start_index_wasm"];
    var _ts_node_end_index_wasm = Module["_ts_node_end_index_wasm"] = wasmExports["ts_node_end_index_wasm"];
    var _ts_node_to_string_wasm = Module["_ts_node_to_string_wasm"] = wasmExports["ts_node_to_string_wasm"];
    var _ts_node_children_wasm = Module["_ts_node_children_wasm"] = wasmExports["ts_node_children_wasm"];
    var _ts_node_named_children_wasm = Module["_ts_node_named_children_wasm"] = wasmExports["ts_node_named_children_wasm"];
    var _ts_node_descendants_of_type_wasm = Module["_ts_node_descendants_of_type_wasm"] = wasmExports["ts_node_descendants_of_type_wasm"];
    var _ts_node_is_named_wasm = Module["_ts_node_is_named_wasm"] = wasmExports["ts_node_is_named_wasm"];
    var _ts_node_has_changes_wasm = Module["_ts_node_has_changes_wasm"] = wasmExports["ts_node_has_changes_wasm"];
    var _ts_node_has_error_wasm = Module["_ts_node_has_error_wasm"] = wasmExports["ts_node_has_error_wasm"];
    var _ts_node_is_error_wasm = Module["_ts_node_is_error_wasm"] = wasmExports["ts_node_is_error_wasm"];
    var _ts_node_is_missing_wasm = Module["_ts_node_is_missing_wasm"] = wasmExports["ts_node_is_missing_wasm"];
    var _ts_node_is_extra_wasm = Module["_ts_node_is_extra_wasm"] = wasmExports["ts_node_is_extra_wasm"];
    var _ts_node_parse_state_wasm = Module["_ts_node_parse_state_wasm"] = wasmExports["ts_node_parse_state_wasm"];
    var _ts_node_next_parse_state_wasm = Module["_ts_node_next_parse_state_wasm"] = wasmExports["ts_node_next_parse_state_wasm"];
    var _ts_query_matches_wasm = Module["_ts_query_matches_wasm"] = wasmExports["ts_query_matches_wasm"];
    var _ts_query_captures_wasm = Module["_ts_query_captures_wasm"] = wasmExports["ts_query_captures_wasm"];
    var _memset = Module["_memset"] = wasmExports["memset"];
    var _memcpy = Module["_memcpy"] = wasmExports["memcpy"];
    var _memmove = Module["_memmove"] = wasmExports["memmove"];
    var _iswalpha = Module["_iswalpha"] = wasmExports["iswalpha"];
    var _iswblank = Module["_iswblank"] = wasmExports["iswblank"];
    var _iswdigit = Module["_iswdigit"] = wasmExports["iswdigit"];
    var _iswlower = Module["_iswlower"] = wasmExports["iswlower"];
    var _iswupper = Module["_iswupper"] = wasmExports["iswupper"];
    var _iswxdigit = Module["_iswxdigit"] = wasmExports["iswxdigit"];
    var _memchr = Module["_memchr"] = wasmExports["memchr"];
    var _strlen = Module["_strlen"] = wasmExports["strlen"];
    var _strcmp = Module["_strcmp"] = wasmExports["strcmp"];
    var _strncat = Module["_strncat"] = wasmExports["strncat"];
    var _strncpy = Module["_strncpy"] = wasmExports["strncpy"];
    var _towlower = Module["_towlower"] = wasmExports["towlower"];
    var _towupper = Module["_towupper"] = wasmExports["towupper"];
    var _setThrew = wasmExports["setThrew"];
    var __emscripten_stack_restore = wasmExports["_emscripten_stack_restore"];
    var __emscripten_stack_alloc = wasmExports["_emscripten_stack_alloc"];
    var _emscripten_stack_get_current = wasmExports["emscripten_stack_get_current"];
    var ___wasm_apply_data_relocs = wasmExports["__wasm_apply_data_relocs"];
    Module["setValue"] = setValue;
    Module["getValue"] = getValue;
    Module["UTF8ToString"] = UTF8ToString;
    Module["stringToUTF8"] = stringToUTF8;
    Module["lengthBytesUTF8"] = lengthBytesUTF8;
    Module["AsciiToString"] = AsciiToString;
    Module["stringToUTF16"] = stringToUTF16;
    Module["loadWebAssemblyModule"] = loadWebAssemblyModule;
    function callMain(args22 = []) {
      var entryFunction = resolveGlobalSymbol("main").sym;
      if (!entryFunction) return;
      args22.unshift(thisProgram);
      var argc = args22.length;
      var argv = stackAlloc((argc + 1) * 4);
      var argv_ptr = argv;
      args22.forEach((arg) => {
        LE_HEAP_STORE_U32((argv_ptr >> 2) * 4, stringToUTF8OnStack(arg));
        argv_ptr += 4;
      });
      LE_HEAP_STORE_U32((argv_ptr >> 2) * 4, 0);
      try {
        var ret = entryFunction(argc, argv);
        exitJS(
          ret,
          /* implicit = */
          true
        );
        return ret;
      } catch (e) {
        return handleException(e);
      }
    }
    __name(callMain, "callMain");
    function run(args22 = arguments_) {
      if (runDependencies > 0) {
        dependenciesFulfilled = run;
        return;
      }
      preRun();
      if (runDependencies > 0) {
        dependenciesFulfilled = run;
        return;
      }
      function doRun() {
        Module["calledRun"] = true;
        if (ABORT) return;
        initRuntime();
        preMain();
        readyPromiseResolve(Module);
        Module["onRuntimeInitialized"]?.();
        var noInitialRun = Module["noInitialRun"];
        if (!noInitialRun) callMain(args22);
        postRun();
      }
      __name(doRun, "doRun");
      if (Module["setStatus"]) {
        Module["setStatus"]("Running...");
        setTimeout(() => {
          setTimeout(() => Module["setStatus"](""), 1);
          doRun();
        }, 1);
      } else {
        doRun();
      }
    }
    __name(run, "run");
    if (Module["preInit"]) {
      if (typeof Module["preInit"] == "function") Module["preInit"] = [Module["preInit"]];
      while (Module["preInit"].length > 0) {
        Module["preInit"].pop()();
      }
    }
    run();
    moduleRtn = readyPromise;
    return moduleRtn;
  };
})();
var tree_sitter_default = Module2;
var Module3 = null;
async function initializeBinding(moduleOptions) {
  if (!Module3) {
    Module3 = await tree_sitter_default(moduleOptions);
  }
  return Module3;
}
__name(initializeBinding, "initializeBinding");
function checkModule() {
  return !!Module3;
}
__name(checkModule, "checkModule");
var TRANSFER_BUFFER;
var LANGUAGE_VERSION;
var MIN_COMPATIBLE_VERSION;
var Parser = class {
  static {
    __name(this, "Parser");
  }
  /** @internal */
  [0] = 0;
  // Internal handle for WASM
  /** @internal */
  [1] = 0;
  // Internal handle for WASM
  /** @internal */
  logCallback = null;
  /** The parser's current language. */
  language = null;
  /**
   * This must always be called before creating a Parser.
   *
   * You can optionally pass in options to configure the WASM module, the most common
   * one being `locateFile` to help the module find the `.wasm` file.
   */
  static async init(moduleOptions) {
    setModule(await initializeBinding(moduleOptions));
    TRANSFER_BUFFER = C._ts_init();
    LANGUAGE_VERSION = C.getValue(TRANSFER_BUFFER, "i32");
    MIN_COMPATIBLE_VERSION = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
  }
  /**
   * Create a new parser.
   */
  constructor() {
    this.initialize();
  }
  /** @internal */
  initialize() {
    if (!checkModule()) {
      throw new Error("cannot construct a Parser before calling `init()`");
    }
    C._ts_parser_new_wasm();
    this[0] = C.getValue(TRANSFER_BUFFER, "i32");
    this[1] = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
  }
  /** Delete the parser, freeing its resources. */
  delete() {
    C._ts_parser_delete(this[0]);
    C._free(this[1]);
    this[0] = 0;
    this[1] = 0;
  }
  /**
   * Set the language that the parser should use for parsing.
   *
   * If the language was not successfully assigned, an error will be thrown.
   * This happens if the language was generated with an incompatible
   * version of the Tree-sitter CLI. Check the language's version using
   * {@link Language#version} and compare it to this library's
   * {@link LANGUAGE_VERSION} and {@link MIN_COMPATIBLE_VERSION} constants.
   */
  setLanguage(language) {
    let address;
    if (!language) {
      address = 0;
      this.language = null;
    } else if (language.constructor === Language) {
      address = language[0];
      const version = C._ts_language_version(address);
      if (version < MIN_COMPATIBLE_VERSION || LANGUAGE_VERSION < version) {
        throw new Error(
          `Incompatible language version ${version}. Compatibility range ${MIN_COMPATIBLE_VERSION} through ${LANGUAGE_VERSION}.`
        );
      }
      this.language = language;
    } else {
      throw new Error("Argument must be a Language");
    }
    C._ts_parser_set_language(this[0], address);
    return this;
  }
  /**
   * Parse a slice of UTF8 text.
   *
   * @param {string | ParseCallback} callback - The UTF8-encoded text to parse or a callback function.
   *
   * @param {Tree | null} [oldTree] - A previous syntax tree parsed from the same document. If the text of the
   *   document has changed since `oldTree` was created, then you must edit `oldTree` to match
   *   the new text using {@link Tree#edit}.
   *
   * @param {ParseOptions} [options] - Options for parsing the text.
   *  This can be used to set the included ranges, or a progress callback.
   *
   * @returns {Tree | null} A {@link Tree} if parsing succeeded, or `null` if:
   *  - The parser has not yet had a language assigned with {@link Parser#setLanguage}.
   *  - The progress callback returned true.
   */
  parse(callback, oldTree, options) {
    if (typeof callback === "string") {
      C.currentParseCallback = (index) => callback.slice(index);
    } else if (typeof callback === "function") {
      C.currentParseCallback = callback;
    } else {
      throw new Error("Argument must be a string or a function");
    }
    if (options?.progressCallback) {
      C.currentProgressCallback = options.progressCallback;
    } else {
      C.currentProgressCallback = null;
    }
    if (this.logCallback) {
      C.currentLogCallback = this.logCallback;
      C._ts_parser_enable_logger_wasm(this[0], 1);
    } else {
      C.currentLogCallback = null;
      C._ts_parser_enable_logger_wasm(this[0], 0);
    }
    let rangeCount = 0;
    let rangeAddress = 0;
    if (options?.includedRanges) {
      rangeCount = options.includedRanges.length;
      rangeAddress = C._calloc(rangeCount, SIZE_OF_RANGE);
      let address = rangeAddress;
      for (let i2 = 0; i2 < rangeCount; i2++) {
        marshalRange(address, options.includedRanges[i2]);
        address += SIZE_OF_RANGE;
      }
    }
    const treeAddress = C._ts_parser_parse_wasm(
      this[0],
      this[1],
      oldTree ? oldTree[0] : 0,
      rangeAddress,
      rangeCount
    );
    if (!treeAddress) {
      C.currentParseCallback = null;
      C.currentLogCallback = null;
      C.currentProgressCallback = null;
      return null;
    }
    if (!this.language) {
      throw new Error("Parser must have a language to parse");
    }
    const result = new Tree(INTERNAL, treeAddress, this.language, C.currentParseCallback);
    C.currentParseCallback = null;
    C.currentLogCallback = null;
    C.currentProgressCallback = null;
    return result;
  }
  /**
   * Instruct the parser to start the next parse from the beginning.
   *
   * If the parser previously failed because of a timeout, cancellation,
   * or callback, then by default, it will resume where it left off on the
   * next call to {@link Parser#parse} or other parsing functions.
   * If you don't want to resume, and instead intend to use this parser to
   * parse some other document, you must call `reset` first.
   */
  reset() {
    C._ts_parser_reset(this[0]);
  }
  /** Get the ranges of text that the parser will include when parsing. */
  getIncludedRanges() {
    C._ts_parser_included_ranges_wasm(this[0]);
    const count = C.getValue(TRANSFER_BUFFER, "i32");
    const buffer = C.getValue(TRANSFER_BUFFER + SIZE_OF_INT, "i32");
    const result = new Array(count);
    if (count > 0) {
      let address = buffer;
      for (let i2 = 0; i2 < count; i2++) {
        result[i2] = unmarshalRange(address);
        address += SIZE_OF_RANGE;
      }
      C._free(buffer);
    }
    return result;
  }
  /**
   * @deprecated since version 0.25.0, prefer passing a progress callback to {@link Parser#parse}
   *
   * Get the duration in microseconds that parsing is allowed to take.
   *
   * This is set via {@link Parser#setTimeoutMicros}.
   */
  getTimeoutMicros() {
    return C._ts_parser_timeout_micros(this[0]);
  }
  /**
   * @deprecated since version 0.25.0, prefer passing a progress callback to {@link Parser#parse}
   *
   * Set the maximum duration in microseconds that parsing should be allowed
   * to take before halting.
   *
   * If parsing takes longer than this, it will halt early, returning `null`.
   * See {@link Parser#parse} for more information.
   */
  setTimeoutMicros(timeout) {
    C._ts_parser_set_timeout_micros(this[0], 0, timeout);
  }
  /** Set the logging callback that a parser should use during parsing. */
  setLogger(callback) {
    if (!callback) {
      this.logCallback = null;
    } else if (typeof callback !== "function") {
      throw new Error("Logger callback must be a function");
    } else {
      this.logCallback = callback;
    }
    return this;
  }
  /** Get the parser's current logger. */
  getLogger() {
    return this.logCallback;
  }
};

// src/parser.js
var import_node_fs = require("node:fs");
var import_node_module = require("node:module");
var import_node_path = require("node:path");
var grammars = {
  go: "go",
  c: "cpp",
  cc: "cpp",
  cpp: "cpp",
  cxx: "cpp",
  h: "cpp",
  hpp: "cpp",
  hh: "cpp",
  hxx: "cpp",
  inl: "cpp",
  ipp: "cpp",
  mm: "cpp",
  py: "python",
  pyw: "python",
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  mts: "typescript",
  cts: "typescript",
  tsx: "tsx"
};
var languages = /* @__PURE__ */ new Map();
var ready;
function bytes(grammar) {
  const name2 = "tree-sitter" + (grammar ? "-" + grammar : "") + ".wasm";
  if (true) return (0, import_node_fs.readFileSync)(new URL("./wasm/" + name2, bundleUrl));
  const resolve3 = (0, import_node_module.createRequire)(bundleUrl).resolve;
  return (0, import_node_fs.readFileSync)(resolve3((grammar ? "@vscode/tree-sitter-wasm/wasm/" : "web-tree-sitter/") + name2));
}
async function parseFiles(files, visit2) {
  const diagnostics = { parsed: 0, unsupported: [], partial: [], skipped: [] };
  const parserByGrammar = /* @__PURE__ */ new Map();
  try {
    for (const file of files) {
      const language = grammars[(0, import_node_path.extname)(file.path).slice(1).toLowerCase()];
      if (!language || typeof language !== "string") {
        diagnostics.unsupported.push(file.path);
        continue;
      }
      if (file.source.length > 4e6) {
        diagnostics.skipped.push(file.path);
        continue;
      }
      ready ??= Parser.init({ wasmBinary: bytes() });
      await ready;
      if (!parserByGrammar.has(language)) {
        if (!languages.has(language)) languages.set(language, Language.load(bytes(language)));
        const parser2 = new Parser();
        parser2.setLanguage(await languages.get(language));
        parserByGrammar.set(language, parser2);
      }
      const parser = parserByGrammar.get(language);
      const source = language === "cpp" ? file.source.replace(
        /^([ \t]*(?:extern "C" )?MaaBool[ \t]+)MAA_CALL(?=\s+\w+\s*\()/gm,
        (_, prefix) => prefix + "        "
      ) : file.source;
      const tree = parser.parse(source);
      if (!tree) {
        diagnostics.skipped.push(file.path);
        continue;
      }
      try {
        const root = tree.rootNode;
        if (root.hasError) diagnostics.partial.push(file.path);
        visit2({ ...file, language, root });
        diagnostics.parsed++;
      } finally {
        tree.delete();
      }
    }
  } finally {
    for (const parser of parserByGrammar.values()) parser.delete();
  }
  return diagnostics;
}

// src/go.js
var import_node_path2 = require("node:path");
var sdk = new Map(
  Object.entries({
    RunTask: "task",
    PostTask: "postTask",
    RunRecognition: "recognition",
    RunAction: "action",
    RunRecognitionDirect: "directRecognition",
    RunActionDirect: "directAction",
    OverrideNext: "next",
    OverridePipeline: "override",
    SetAnchor: "anchor"
  })
);
var field = (node, name2) => node?.childForFieldName(name2);
var children = (node) => node?.namedChildren.filter((child) => child.type !== "comment") ?? [];
var typeName = (n) => (n?.text ?? "").replace(/^\*+/, "");
var lines = (node) => node.startPosition.row + 1;
var tail = (name2) => name2.split(".").at(-1);
var unquote = (raw) => {
  if (raw[0] === "`") return raw.slice(1, -1);
  try {
    return JSON.parse(raw);
  } catch {
    return void 0;
  }
};
function fields2(type) {
  const tags = /* @__PURE__ */ new Map();
  for (const item of children(type?.namedChildren.find((n) => n.type === "field_declaration_list"))) {
    const name2 = field(item, "name")?.text;
    if (!name2) continue;
    const tag = field(item, "tag")?.text.match(/json:"([^,"]*)/)?.[1];
    const t = field(item, "type");
    tags.set(name2, { key: tag || name2, type: t?.type === "struct_type" ? fields2(t) : typeName(t) });
  }
  return tags;
}
function argumentsOf(list5) {
  return children(list5).flatMap((p) => {
    const type = typeName(field(p, "type"));
    return p.childrenForFieldName("name").map((name2) => ({ name: name2.text, type }));
  });
}
function syntax(file, root) {
  const directory = import_node_path2.posix.dirname(file);
  const imports = /* @__PURE__ */ new Map(), globals = /* @__PURE__ */ new Map(), tags = /* @__PURE__ */ new Map(), functions = [];
  const unit = { file, directory, imports, globals, tags, functions };
  const build = root.namedChildren.find(
    (x) => x.type === "comment" && x.text.startsWith("//go:build ")
  )?.text;
  unit.build = build?.slice(11).trim();
  const cache = /* @__PURE__ */ new Map();
  function expr2(n) {
    if (!n) return null;
    if (cache.has(n.id)) return cache.get(n.id);
    let e;
    switch (n.type) {
      case "interpreted_string_literal":
      case "raw_string_literal":
      case "int_literal":
      case "true":
      case "false":
        e = { k: "literal", value: unquote(n.text) };
        break;
      case "selector_expression":
        e = { k: "field", base: expr2(field(n, "operand")), name: field(n, "field")?.text, raw: n.text };
        break;
      case "slice_expression":
      case "type_conversion_expression":
      case "type_assertion_expression":
      case "parenthesized_expression":
      case "variadic_argument":
      case "literal_element":
      case "unary_expression":
        e = expr2(field(n, "operand") ?? n.firstNamedChild);
        if (n.type === "unary_expression" && field(n, "operator")?.text === "-")
          e = { k: "negate", value: e };
        break;
      case "index_expression":
        e = { k: "at", base: expr2(field(n, "operand")), index: expr2(field(n, "index")) };
        break;
      case "binary_expression":
        if (["+", "-"].includes(field(n, "operator")?.text))
          e = {
            k: "add",
            minus: field(n, "operator")?.text === "-",
            a: expr2(field(n, "left")),
            b: expr2(field(n, "right"))
          };
        break;
      case "composite_literal":
        e = { ...expr2(field(n, "body")), type: typeName(field(n, "type")) };
        break;
      case "literal_value":
        e = {
          k: "collection",
          items: children(n).map(
            (v) => v.type === "keyed_element" ? [expr2(field(v, "key")), expr2(field(v, "value"))] : [null, expr2(v)]
          )
        };
        break;
      case "func_literal":
        e = { k: "closure", args: argumentsOf(field(n, "parameters")), start: n.startIndex, end: n.endIndex };
        break;
      case "call_expression": {
        const fn = field(n, "function")?.text ?? "";
        const name2 = tail(fn).trim();
        e = {
          k: "call",
          fn,
          name: name2,
          at: n.startIndex,
          args: children(field(n, "arguments")).map(expr2),
          line: lines(n)
        };
        const recv = field(field(n, "function"), "operand");
        if (recv?.type === "call_expression") e.receiver = expr2(recv);
        break;
      }
      case "identifier":
      case "field_identifier":
        e = { k: "var", name: n.text, at: n.startIndex };
        for (let parent = n.parent; parent && parent.type !== "function_declaration" && parent.type !== "method_declaration"; parent = parent.parent) {
          const check = (guard, positive) => {
            if (guard?.type !== "if_statement") return;
            const cond = field(guard, "condition");
            if (cond?.type !== "binary_expression" || field(cond, "left")?.text !== e.name) return;
            const rhs = field(cond, "right"), op = field(cond, "operator")?.text;
            if (!["==", "!="].includes(op) || !["int_literal", "interpreted_string_literal"].includes(rhs?.type))
              return;
            (e.guards ??= []).push({
              at: guard.startIndex,
              eq: op === "==" === positive,
              value: unquote(rhs.text)
            });
          };
          if (parent.type === "if_statement" && field(parent, "consequence")?.startIndex <= n.startIndex)
            check(parent, n.startIndex < field(parent, "consequence").endIndex);
          if (parent.type === "statement_list" || parent.type === "block") {
            for (const prev of children(parent)) {
              if (prev.startIndex >= n.startIndex) break;
              if (prev.type === "if_statement" && !field(prev, "alternative") && /^\{\s*return\b[^{}]*\s*\}$/.test(field(prev, "consequence")?.text))
                check(prev, false);
            }
          }
        }
        break;
    }
    cache.set(n.id, e ?? null);
    return e ?? null;
  }
  for (const imp of root.descendantsOfType("import_spec")) {
    const path = unquote(field(imp, "path")?.text ?? "") ?? "";
    const alias = field(imp, "name")?.text ?? (/maa-framework-go/.test(path) ? "maa" : import_node_path2.posix.basename(path));
    imports.set(alias, path);
  }
  for (const decl of root.namedChildren) {
    if (decl.type === "type_declaration") {
      for (const spec of decl.descendantsOfType("type_spec")) {
        const type = field(spec, "type");
        if (type?.type === "struct_type") tags.set(field(spec, "name")?.text, fields2(type));
      }
    } else if (decl.type === "const_declaration" || decl.type === "var_declaration") {
      for (const spec of decl.descendantsOfType(["const_spec", "var_spec"])) {
        const vals = children(field(spec, "value"));
        spec.childrenForFieldName("name").forEach((name2, i2) => globals.set(name2.text, expr2(vals[i2])));
      }
    } else if (["method_declaration", "function_declaration"].includes(decl.type)) {
      const body2 = field(decl, "body");
      if (!body2) continue;
      const name2 = field(decl, "name")?.text;
      const receiver = argumentsOf(field(decl, "receiver"))[0] ?? (field(decl, "receiver") ? { name: "", type: typeName(field(field(decl, "receiver").firstNamedChild, "type")) } : null);
      const args3 = argumentsOf(field(decl, "parameters"));
      const fn = {
        unit,
        name: name2,
        owner: receiver?.type,
        args: args3,
        line: lines(decl),
        calls: [],
        locals: /* @__PURE__ */ new Map(),
        types: new Map([...args3, ...receiver ? [receiver] : []].map((x) => [x.name, x.type])),
        returns: [],
        result: typeName(field(decl, "result")).replace(/^\(\s*\*?([^,]+),.*$/s, "$1"),
        wrappers: /* @__PURE__ */ new Map(),
        simple: body2.namedChildCount <= 1 && /^\{\s*return\s+(?:true|false)\s*\}$/.test(body2.text)
      };
      functions.push(fn);
      const add = (key, value, at) => {
        if (!key || key === "_" || !value) return;
        if (!fn.locals.has(key)) fn.locals.set(key, []);
        fn.locals.get(key).push({ value, at });
      };
      const wanted = [
        "var_spec",
        "const_spec",
        "short_var_declaration",
        "assignment_statement",
        "range_clause",
        "call_expression",
        "return_statement",
        "for_statement",
        "if_statement",
        "expression_switch_statement",
        "type_switch_statement",
        "select_statement"
      ];
      let blocks = [];
      for (const n of body2.descendantsOfType(wanted)) {
        while (blocks.length && blocks.at(-1).end <= n.startIndex) blocks.pop();
        if (n.type === "call_expression") {
          const call = expr2(n);
          call.conditional = blocks.some((b) => n.startIndex >= b.body);
          call.inCondition = blocks.length > 0 && !call.conditional;
          call.guarded = blocks.length > 0;
          call.loop = blocks.some((b) => b.loop);
          call.dataLoop = blocks.some((b) => b.dataLoop);
          call.filtered = blocks.some(
            (b, i2) => b.loop && blocks.slice(i2 + 1).some((x) => !x.loop && n.startIndex >= x.body)
          );
          fn.calls.push(call);
          if (call.name === "copy" && call.args[0]?.k === "var")
            add(call.args[0].name, call.args[1], n.endIndex);
          if (call.name === "Unmarshal" && call.args[1]?.k === "var") {
            const variable = call.args[1].name;
            const source = field(n, "arguments")?.firstNamedChild?.text;
            if (source) {
              add(
                variable,
                {
                  k: "decode",
                  source: call.args[0],
                  custom: /Custom(?:Action|Recognition)Param/.test(source),
                  type: fn.types.get(variable)
                },
                n.endIndex
              );
            }
          }
          continue;
        }
        if (n.type === "return_statement") {
          const expressions = children(n.firstNamedChild).map(expr2);
          if (expressions.length) fn.returns.push(expressions);
          continue;
        }
        if (n.type === "range_clause") {
          const keys = children(field(n, "left"));
          keys.forEach(
            (key, i2) => add(key.text, { k: "range", source: expr2(field(n, "right")), key: i2 === 0 }, n.endIndex)
          );
          continue;
        }
        if (n.type.endsWith("_statement") && n.type !== "assignment_statement") {
          const loop = n.type === "for_statement";
          blocks.push({
            end: n.endIndex,
            body: field(n, "body")?.startIndex ?? field(n, "consequence")?.startIndex ?? n.startIndex,
            loop,
            dataLoop: loop && n.firstNamedChild?.type !== "range_clause"
          });
          continue;
        }
        const left = field(n, "left");
        const names = left ? children(left) : n.childrenForFieldName("name");
        const vals = children(field(n, "right") ?? field(n, "value"));
        const type = field(n, "type");
        names.forEach((id, i2) => {
          const rhs = vals[i2];
          if (type) fn.types.set(id.text, type.type === "struct_type" ? fields2(type) : typeName(type));
          if (!rhs && type?.type === "array_type")
            add(id.text, { k: "array", length: expr2(field(type, "length")) }, n.endIndex);
          if (rhs?.type === "func_literal") {
            const reg = rhs.descendantsOfType("call_expression").find((x) => /RegisterCustom(Action|Recognition)$/.test(field(x, "function")?.text ?? ""));
            if (reg) fn.wrappers.set(id.text, tail(field(reg, "function").text));
          } else if (rhs) {
            const value = expr2(rhs);
            if (value?.type && !type) fn.types.set(id.text, value.type);
            add(id.text, value, n.endIndex);
          } else if (i2 > 0 && vals.length === 1 && vals[0].type === "call_expression")
            add(id.text, { k: "result", call: expr2(vals[0]), index: i2 }, n.endIndex);
        });
      }
    }
  }
  return unit;
}
function link(units) {
  const groups = /* @__PURE__ */ new Map();
  function group(dir) {
    let g = groups.get(dir);
    if (!g) {
      g = { globals: /* @__PURE__ */ new Map(), tags: /* @__PURE__ */ new Map(), methods: /* @__PURE__ */ new Map(), members: /* @__PURE__ */ new Map() };
      groups.set(dir, g);
    }
    return g;
  }
  const all = units.flatMap((u) => u.functions);
  for (const unit of units) {
    const g = group(unit.directory);
    for (const [key, e] of unit.globals) g.globals.set(key, e);
    for (const [key, t] of unit.tags) g.tags.set(key, t);
    for (const f of unit.functions) {
      g.methods.set(f.owner ? f.owner + "." + f.name : f.name, f);
      for (const [name2, values2] of f.locals) {
        if (!name2.includes(".")) continue;
        for (const { value } of values2)
          if (value.k === "collection" && value.type?.startsWith("map[")) {
            g.members.set((f.owner ?? "") + "." + tail(name2), value);
          }
      }
    }
  }
  for (const unit of units) {
    unit.g = groups.get(unit.directory);
    unit.packages = /* @__PURE__ */ new Map();
    for (const [name2, path] of unit.imports) {
      if (!path.includes("/")) continue;
      const matches = [...groups.keys()].filter(
        (dir) => path.endsWith("/" + dir) || dir.endsWith("/" + path) || dir === path
      );
      if (!matches.length) {
        const candidates2 = [...groups.keys()].filter((dir) => import_node_path2.posix.basename(dir) === import_node_path2.posix.basename(path));
        if (candidates2.length === 1) matches.push(candidates2[0]);
      }
      if (matches.length === 1) unit.packages.set(name2, groups.get(matches[0]));
    }
  }
  function getFunction(fn, call) {
    if (!call.fn.includes(".")) return fn.unit.g.methods.get(call.fn);
    const obj = call.fn.slice(0, -call.name.length - 1);
    if (fn.unit.imports.has(obj)) return fn.unit.packages.get(obj)?.methods.get(call.name);
    const type = fn.types.get(obj);
    if (typeof type === "string") {
      const g = type.includes(".") ? fn.unit.packages.get(type.split(".")[0]) : fn.unit.g;
      return g?.methods.get(tail(type) + "." + call.name);
    }
  }
  for (const fn of all) {
    for (const c of fn.calls) {
      c.callee = getFunction(fn, c);
      if (c.callee) continue;
      const receiver = c.fn.slice(0, -c.name.length - 1);
      const t = fn.types.get(receiver);
      if (sdk.has(c.name) && c.fn.includes(".") && !fn.unit.imports.has(receiver) && (!t || /(?:^|\.)(Context|Tasker|Session)$/.test(t))) {
        c.op = sdk.get(c.name);
        fn.active = true;
      }
      if (/^Post(Click|Swipe|TouchDown|TouchMove|TouchUp|InputText|ClickKey|Scroll|KeyDown|KeyUp|StartApp|StopApp)$/.test(
        c.name
      )) {
        fn.controller = true;
        c.op = "controller";
      }
    }
  }
  let changed;
  do {
    changed = false;
    for (const f of all)
      if (!f.active && (f.controller || f.calls.some((c) => c.callee?.active))) {
        f.active = true;
        changed = true;
      }
  } while (changed);
  return all;
}
function literal(value) {
  if (value?.k === "literal") return value.value;
  return void 0;
}
var alternativeNames = /* @__PURE__ */ Symbol("alternative next names");
var unknown = { values: [], origin: "computed" };
var known = (v, origin = "code", tags) => ({ values: [v], origin, tags });
var sourceOf = (a, b) => a?.origin === "param" || b?.origin === "param" ? "param" : "code";
var cap = 256;
var values = (xs, origin, tags) => ({ values: xs.slice(0, cap), origin, tags });
function run2(root, params2, ctx) {
  let budget = 18e3, incomplete = !root, control = false, useful = false, utility = false;
  const effects = [], stack = /* @__PURE__ */ new Set();
  function evalExpr(e, fn, scope, depth = 0) {
    if (!e) return unknown;
    if (++depth > 36 || --budget < 0) {
      incomplete = true;
      return unknown;
    }
    const ev = (x) => evalExpr(x, fn, scope, depth);
    switch (e.k) {
      case "literal":
        return known(e.value);
      case "var": {
        const def = fn.locals.get(e.name)?.findLast((d) => d.at <= e.at);
        const value = def ? ev(def.value) : scope.get(e.name) ?? ev(fn.unit.g.globals.get(e.name));
        if (!e.guards) return value;
        return {
          ...value,
          values: value.values.filter(
            (x) => e.guards.every((g) => g.at < (def?.at ?? 0) || x === g.value === g.eq)
          )
        };
      }
      case "negate": {
        const a = ev(e.value);
        return values(
          a.values.filter(Number.isSafeInteger).map((x) => -x),
          a.origin
        );
      }
      case "array": {
        const n = ev(e.length).values[0];
        if (!Number.isSafeInteger(n) || n < 0 || n > cap) return unknown;
        return known(Array(n).fill(void 0));
      }
      case "decode": {
        const input2 = e.custom ? known(params2, "param") : ev(e.source);
        const tags = e.type instanceof Map ? e.type : fn.unit.g.tags.get(e.type);
        return values(input2.values, input2.origin, tags);
      }
      case "field": {
        if (["CustomActionParam", "CustomRecognitionParam"].includes(e.name)) return known(params2, "param");
        if (["CurrentTaskName", "NodeName"].includes(e.name) && e.base?.k === "var" && /Custom(Action|Recognition)Arg$/.test(fn.types.get(e.base.name)))
          return known(ctx.node, "param");
        const lib = fn.unit.packages.get(e.base?.name);
        if (lib && lib.globals.has(e.name)) return ev(lib.globals.get(e.name));
        const base = ev(e.base), spec = base.tags?.get(e.name), key = spec?.key ?? e.name;
        if (key === "-") return unknown;
        const found = [];
        for (const v of base.values)
          if (v != null && typeof v === "object") {
            const actual = Object.hasOwn(v, key) ? key : Object.keys(v).find((k) => k.toLowerCase() === key.toLowerCase());
            if (actual !== void 0) found.push(v[actual]);
          }
        const tags = spec?.type instanceof Map ? spec.type : fn.unit.g.tags.get(spec?.type);
        return values(found, base.origin, tags);
      }
      case "at": {
        const base = ev(e.base), i2 = ev(e.index);
        if ((!i2.values.length || i2.values.every((k) => k === "")) && base.values.length === 1 && base.values[0] && typeof base.values[0] === "object") {
          const options = Object.values(base.values[0]);
          if (options.length && options.length <= cap && options.every((x) => typeof x === "string" && x))
            return { ...unknown, candidates: options };
        }
        return values(
          base.values.flatMap(
            (v) => v == null ? [] : i2.values.filter((k) => Object.hasOwn(v, k)).map((k) => v[k])
          ),
          sourceOf(base, i2)
        );
      }
      case "add": {
        const a = ev(e.a), b = ev(e.b);
        if (!e.minus && b.candidates && a.values.length === 1 && typeof a.values[0] === "string")
          return { ...unknown, candidates: b.candidates.map((v) => a.values[0] + v) };
        if (a.values.length * b.values.length > cap) {
          incomplete = true;
          return unknown;
        }
        return values(
          a.values.flatMap(
            (x) => b.values.filter(
              (y) => !e.minus && typeof x === "string" && typeof y === "string" && x.length + y.length < 2048 || Number.isSafeInteger(x) && Number.isSafeInteger(y)
            ).map((y) => e.minus ? x - y : x + y)
          ),
          sourceOf(a, b)
        );
      }
      case "range": {
        if (!e.key && e.source?.k === "collection" && e.source.items.every(([key]) => !key)) {
          const fields3 = e.source.items.slice(0, cap).map(([, item]) => ev(item));
          const all = fields3.flatMap((x) => x.values);
          if (e.source.items.length > cap || all.length > cap) incomplete = true;
          return values(all, fields3.some((x) => x.origin === "param") ? "param" : "code");
        }
        const items = ev(e.source), out2 = [];
        for (const x of items.values) {
          if (!x || typeof x !== "object") continue;
          const selected = e.key ? Array.isArray(x) ? [...x.keys()] : Object.keys(x) : Object.values(x);
          out2.push(...selected.slice(0, cap + 1));
          if (out2.length > cap) {
            incomplete = true;
            break;
          }
        }
        return values(out2, items.origin);
      }
      case "collection": {
        const obj = e.items.some(([k]) => k) || e.type?.startsWith("map[") ? /* @__PURE__ */ Object.create(null) : [];
        let origin = "code";
        for (const [key, item] of e.items.slice(0, cap)) {
          const a = ev(item);
          origin = sourceOf(a, { origin });
          if (key) {
            const k = ev(key).values[0] ?? key.name;
            if (typeof k === "string" || Number.isSafeInteger(k)) {
              const options = [...new Set(a.values)];
              if (k === "Name" && options.length > 1)
                obj[alternativeNames] = options.filter((x) => typeof x === "string" && x);
              obj[k] = k === "Name" && options.length > 1 ? void 0 : a.values[0];
            }
          } else if (Array.isArray(obj)) {
            obj.push(a.values[0]);
          }
        }
        if (e.items.length > cap) incomplete = true;
        return known(obj, origin);
      }
      case "call": {
        if (e.name === "Itoa" && !e.callee && e.args.length === 1) {
          const a = ev(e.args[0]);
          return values(a.values.filter(Number.isSafeInteger).map(String), a.origin);
        }
        if (e.name === "Sprintf" && !e.callee) {
          const format2 = ev(e.args[0]);
          const fmt = format2.values[0];
          if (format2.values.length !== 1 || typeof fmt !== "string" || fmt.length > 2048) return unknown;
          const chunks = fmt.split(/(%[%sd])/);
          if (chunks.some((chunk, i2) => !(i2 % 2) && chunk.includes("%"))) return unknown;
          let text = [chunks[0]], origin = format2.origin, index = 1;
          for (let i2 = 1; i2 < chunks.length; i2 += 2) {
            const spec = chunks[i2];
            const arg = spec === "%%" ? known("%") : ev(e.args[index++]);
            if (!arg.values.length || arg.values.some((x) => spec === "%d" ? !Number.isSafeInteger(x) : typeof x !== "string"))
              return unknown;
            if (text.length * arg.values.length > cap) {
              incomplete = true;
              return unknown;
            }
            origin = sourceOf(arg, { origin });
            text = text.flatMap((x) => arg.values.map((y) => x + y + chunks[i2 + 1]));
            if (text.some((x) => x.length > 2048)) return unknown;
          }
          return index === e.args.length ? values(text, origin) : unknown;
        }
        if (["string", "TrimSpace", "[]byte", "Clone", "append", "Join"].includes(e.name)) {
          const a = ev(e.args[0]);
          if (e.name === "append") {
            const b = ev(e.args[1]);
            return known([...a.values.flat(1), ...b.values.flat(1)].slice(0, cap), sourceOf(a, b));
          }
          if (e.name === "Join") return unknown;
          if (e.name === "TrimSpace" && a.origin === "param" && a.values.some((v) => typeof v === "object"))
            return a;
          if (e.name === "TrimSpace")
            return values(
              a.values.filter((x) => typeof x === "string").map((x) => x.trim()),
              a.origin
            );
          return a;
        }
        return returned(e, 0);
      }
      case "result":
        return returned(e.call, e.index);
    }
    return unknown;
    function returned(call, index) {
      const child = call.callee;
      if (!child) return unknown;
      const bound = bind(child, call.args.map(ev));
      const results = [];
      for (const row3 of child.returns) {
        const ret = row3[index];
        if (!ret || ret.k === "var" && ret.name === "nil") continue;
        const value = evalExpr(ret, child, bound, depth + 1);
        if (value.candidates) return value;
        if (value.values.length) results.push(value);
      }
      if (!results.length || results.some((r) => r.values.some((v) => typeof v === "object")))
        return results.at(-1) ?? unknown;
      const found = [...new Set(results.flatMap((r) => r.values))];
      if (found.length > cap) incomplete = true;
      return values(found, results.some((r) => r.origin === "param") ? "param" : "code");
    }
  }
  function bind(fn, args3) {
    return new Map(
      fn.args.map(({ name: name2, type }, i2) => {
        const value = args3[i2] ?? unknown;
        return [name2, { ...value, tags: value.tags ?? fn.unit.g.tags.get(type) }];
      })
    );
  }
  function invoke(fn, scope, branch = false, loop = false) {
    if (!fn || stack.has(fn) || stack.size >= 20 || --budget < 0) {
      incomplete = true;
      return;
    }
    stack.add(fn);
    for (const c of fn.calls) {
      if (budget <= 0 || effects.length >= 1024) {
        incomplete = true;
        break;
      }
      if (["ClearHitCount", "GetHitCount"].includes(c.name)) utility = true;
      if (c.callee && c.args.some((x) => x?.k === "closure")) {
        const child = c.callee;
        const bindings = bind(
          child,
          c.args.map((x) => evalExpr(x, fn, scope))
        );
        for (const [index, closure] of c.args.entries()) {
          if (closure?.k !== "closure") continue;
          const calls3 = child.calls.filter((call) => call.fn === child.args[index]?.name);
          for (const [j, param] of closure.args.entries()) {
            const supplied = calls3.map((call) => evalExpr(call.args[j], child, bindings));
            if (!supplied.length || supplied.some((x) => !x.values.length)) continue;
            const candidates2 = [...new Set(supplied.flatMap((x) => x.values))];
            if (candidates2.length > cap) {
              incomplete = true;
              continue;
            }
            const value = values(candidates2, supplied.some((x) => x.origin === "param") ? "param" : "code");
            for (const inner of fn.calls)
              if (inner.at > closure.start && inner.at < closure.end) {
                if (!scope.has(inner)) scope.set(inner, /* @__PURE__ */ new Map());
                scope.get(inner).set(param.name, value);
              }
          }
        }
      }
      if (!c.op && !c.callee?.active) continue;
      const local = scope.has(c) ? new Map([...scope, ...scope.get(c)]) : scope;
      const ev = (x) => evalExpr(x, fn, local);
      const conditional = branch || c.conditional || c.guarded, repeat = loop || c.dataLoop;
      if (c.callee) {
        invoke(c.callee, bind(c.callee, c.args.map(ev)), conditional, repeat);
        continue;
      }
      if (c.op === "controller") {
        useful = true;
        effects.push({
          op: c.op,
          target: c.name,
          repeated: repeat || c.loop,
          file: fn.unit.file,
          line: c.line,
          origin: "code",
          conditional
        });
        if (repeat) control = true;
        continue;
      }
      const first = ev(c.args[0]);
      const base = {
        op: c.op,
        file: fn.unit.file,
        line: c.line,
        origin: first.origin,
        repeated: repeat || c.loop && first.origin !== "param",
        decision: !!c.filtered,
        conditional,
        dynamic: c.args[0]?.k !== "literal"
      };
      if (c.op === "override") {
        const patch = first.values[0];
        effects.push({ ...base, target: null, override: patch });
        if (!patch) incomplete = true;
        if (Object.values(patch ?? {}).some((v) => v?.next || v?.on_error)) control = true;
        continue;
      }
      const targets = [...new Set(first.values.filter((x) => typeof x === "string" && x))];
      if (!targets.length) targets.push(null);
      for (const target of targets) {
        const item = { ...base, target };
        if (!target && first.candidates) item.possibleTargets = first.candidates;
        if (c.op === "next" || c.op === "anchor") {
          const second = ev(c.args[1]);
          item.next = c.op === "anchor" ? second.values : second.values[0];
          if (c.op === "next" && Array.isArray(item.next)) {
            const alternatives = item.next.flatMap((x) => x?.[alternativeNames] ?? []);
            if (alternatives.length) item.routeCandidates = alternatives;
            item.next = item.next.map(
              (x) => x && typeof x === "object" && Object.hasOwn(x, "Name") ? typeof x.Name !== "string" || !x.Name ? null : x.Anchor ? { name: x.Name, anchor: true } : x.Name : x
            );
            if (item.next.some((x) => !x)) item.next = void 0;
          }
          control = true;
        } else {
          const override = ev(c.args[c.op === "recognition" ? 2 : c.op === "action" ? 3 : 1]).values[0];
          if (override && typeof override === "object" && !Array.isArray(override)) item.override = override;
          if (c.op === "action" && target) {
            const pipeline = c.args[3];
            const builderUsesFocus = fn.calls.some((add) => {
              if (add.name !== "AddNode" || add.at >= c.at || pipeline?.k !== "var" || add.fn.split(".")[0] !== pipeline.name)
                return false;
              const arg = add.args[0];
              let part = arg?.k === "var" ? fn.locals.get(arg.name)?.findLast((x) => x.at <= add.at)?.value : arg;
              let focusOnly = false;
              while (part?.k === "call") {
                if (part.name === "NewNode") return focusOnly && ev(part.args[0]).values[0] === target;
                if (part.name === "SetFocus") focusOnly = true;
                else if (!["SetPreDelay", "SetPostDelay", "SetRateLimit"].includes(part.name)) return false;
                part = part.receiver;
              }
              return false;
            });
            if (builderUsesFocus || override?.[target]?.focus && ["DoNothing", void 0].includes(override[target].action?.type ?? override[target].action))
              item.op = "notify";
          }
          if (item.op !== "notify" && (repeat || c.loop && first.origin === "code" || conditional && first.origin !== "param" && (!c.inCondition || branch)))
            control = true;
        }
        if (item.op !== "notify" && !(first.origin === "param" && ["task", "postTask"].includes(item.op)))
          useful = true;
        effects.push(item);
      }
    }
    stack.delete(fn);
  }
  if (root) invoke(root, /* @__PURE__ */ new Map());
  const operations3 = effects.filter((e) => !["notify", "override"].includes(e.op));
  control ||= new Set(operations3.map((e) => e.file + ":" + e.line)).size > 1;
  const transparent = !!(!incomplete && !control && !useful && (operations3.length > 0 || root?.simple || utility));
  return { effects, control, transparent, incomplete };
}
function eligible(unit, host) {
  if (!host) return true;
  const suffix = unit.file.match(/_(windows|linux|darwin|android)(?:_(?:amd64|arm64|386|arm))?\.go$/)?.[1];
  if (suffix && suffix !== host) return false;
  if (!unit.build) return true;
  return unit.build.split("||").some(
    (part) => part.split("&&").every((term) => {
      const m = term.trim().match(/^(!?)(windows|linux|darwin|android)$/);
      return !m || m[2] === host !== !!m[1];
    })
  );
}
function createGoIndex(host) {
  const units = [];
  return {
    visit({ path, root }) {
      const unit = syntax(path, root);
      if (eligible(unit, host)) units.push(unit);
    },
    finish() {
      link(units);
      const out2 = [], seen = /* @__PURE__ */ new Set();
      for (const unit of units)
        for (const fn of unit.functions)
          for (const c of fn.calls) {
            const match = (fn.wrappers.get(c.fn) ?? c.name).match(/RegisterCustom(Action|Recognition)$/);
            if (!match) continue;
            const resolve3 = (e) => e?.k === "var" ? fn.locals.get(e.name)?.findLast((x) => x.at <= e.at)?.value ?? unit.g.globals.get(e.name) : e;
            const [key, runner] = c.args.map(resolve3);
            let pairs = [[key, runner]];
            if (key?.k === "range" && runner?.k === "range" && key.key && !runner.key && key.source === runner.source) {
              const source = resolve3(key.source);
              const registry = source?.k === "field" ? unit.g.members.get((fn.owner ?? "") + "." + source.name) : source;
              pairs = registry?.items ?? [];
            }
            for (const [k, v] of pairs) {
              const name2 = literal(k);
              const type = v?.type ?? v?.callee?.result ?? (v?.fn === "new" ? v.args[0]?.name : void 0);
              if (typeof name2 !== "string" || !type) continue;
              const group = type.includes(".") ? unit.packages.get(type.split(".")[0]) : v?.callee?.unit.g ?? unit.g;
              const method = group?.methods.get(tail(type) + ".Run") ?? group?.methods.get(tail(type) + ".Analyze");
              const kind = match[1].toLowerCase();
              const signature = JSON.stringify([
                name2,
                kind,
                method?.unit.file ?? unit.file,
                method?.line ?? c.line
              ]);
              if (seen.has(signature)) continue;
              seen.add(signature);
              out2.push({
                kind,
                name: name2,
                file: unit.file,
                line: c.line,
                bound: !!method,
                build: unit.build,
                resolve: (params2 = {}, ctx = {}) => run2(method, params2, ctx)
              });
            }
          }
      return out2;
    }
  };
}

// src/cpp.js
var operations = new Map(
  Object.entries({
    MaaContextRunTask: "task",
    MaaTaskerPostTask: "postTask",
    MaaContextRunRecognition: "recognition",
    MaaContextRunAction: "action",
    MaaContextRunRecognitionDirect: "directRecognition",
    MaaContextRunActionDirect: "directAction",
    MaaContextOverrideNext: "next",
    MaaContextOverridePipeline: "override",
    MaaContextSetAnchor: "anchor"
  })
);
for (const action of [
  "Click",
  "Swipe",
  "Key",
  "ClickKey",
  "TouchDown",
  "TouchMove",
  "TouchUp",
  "InputText",
  "Scroll",
  "KeyDown",
  "KeyUp",
  "StartApp",
  "StopApp"
])
  operations.set("MaaControllerPost" + action, "controller");
var field2 = (node, key) => node?.childForFieldName(key);
var bare = (name2) => name2?.split("::").at(-1) ?? "";
var ident = (node) => node?.text.match(/[\w:]+$/)?.[0] ?? "";
var row = (n) => n.startPosition.row + 1;
var args2 = (node) => field2(node, "arguments")?.namedChildren.filter((n) => n.type !== "comment") ?? [];
var sdk2 = /^(?:MaaAgentServerRegister|MaaResourceRegister)Custom(Action|Recognition)$/;
var has = (obj, k) => obj != null && Object.hasOwn(obj, k);
var dict = (value) => value && typeof value === "object" && !Array.isArray(value);
function scopeOf(node) {
  const path = [];
  for (let p = node.parent; p; p = p.parent) {
    if (["namespace_definition", "class_specifier", "struct_specifier"].includes(p.type)) {
      const name2 = field2(p, "name")?.text;
      if (name2) path.unshift(name2);
    }
  }
  return path.join("::");
}
function literal2(str) {
  const raw = str.match(/^(?:u8|u|U|L)?R"[^()]*\(([\s\S]*)\)[^()]*"$/);
  if (raw) return raw[1];
  try {
    return JSON.parse(str.replace(/^(?:u8|u|U|L)(?=")/, ""));
  } catch {
    return void 0;
  }
}
function expression(node, calls3, depth = 0) {
  if (!node || depth > 32) return null;
  const lower = (n) => expression(n, calls3, depth + 1);
  switch (node.type) {
    case "string_literal":
    case "raw_string_literal":
      return ["lit", literal2(node.text)];
    case "concatenated_string":
      return ["lit", node.namedChildren.map((n) => literal2(n.text)).join("")];
    case "number_literal":
      return ["lit", Number(node.text)];
    case "true":
    case "false":
      return ["lit", node.type === "true"];
    case "identifier":
    case "qualified_identifier":
    case "field_identifier":
      return ["id", ident(node)];
    case "field_expression":
      return ["get", lower(field2(node, "argument")), ["lit", ident(field2(node, "field"))]];
    case "subscript_expression":
      return [
        "get",
        lower(field2(node, "argument")),
        lower(field2(node, "indices")?.firstNamedChild ?? field2(node, "index"))
      ];
    case "call_expression": {
      const fn = field2(node, "function");
      const method = fn?.type === "field_expression";
      const target = method ? field2(fn, "field") : fn;
      const name2 = ident(
        field2(target, "name") && target.type === "template_function" ? field2(target, "name") : target
      );
      const call = [
        "call",
        name2,
        args2(node).map(lower),
        method ? lower(field2(fn, "argument")) : null,
        row(node)
      ];
      if (calls3) call.ast = node;
      calls3?.push(call);
      return call;
    }
    case "initializer_list":
    case "argument_list":
      return ["list", node.namedChildren.filter((n) => n.type !== "comment").map(lower)];
    case "initializer_pair":
      return ["list", [["lit", ident(field2(node, "designator"))], lower(field2(node, "value"))]];
    case "compound_literal_expression":
      return lower(field2(node, "value"));
    case "pointer_expression":
    case "parenthesized_expression":
    case "cast_expression":
    case "unary_expression":
    case "return_statement":
    case "new_expression":
      return lower(field2(node, "argument") ?? field2(node, "value") ?? node.lastNamedChild);
    case "binary_expression":
      return [
        field2(node, "operator")?.text === "+" ? "add" : "seq",
        lower(field2(node, "left")),
        lower(field2(node, "right"))
      ];
    case "conditional_expression":
      return ["choice", lower(field2(node, "consequence")), lower(field2(node, "alternative"))];
    default:
      return null;
  }
}
function compile(node, file) {
  const body2 = field2(node, "body");
  let decl = field2(node, "declarator");
  while (decl && decl.type !== "function_declarator") decl = field2(decl, "declarator");
  const name2 = ident(field2(decl, "declarator"));
  if (!body2 || !name2) return;
  const scope = scopeOf(node);
  const formal = field2(decl, "parameters")?.namedChildren.filter((p) => p.type.includes("parameter_declaration")) ?? [];
  const params2 = formal.map((p) => ident(field2(p, "declarator")));
  const outputs = formal.map(
    (p) => !p.text.includes("const ") && /[&*]/.test(field2(p, "declarator")?.text ?? "")
  );
  const calls3 = [], events = [], spans = [];
  const expr2 = (n) => expression(n, calls3);
  let end = -1;
  const types = [
    "call_expression",
    "assignment_expression",
    "declaration",
    "return_statement",
    "for_range_loop",
    "for_statement",
    "while_statement",
    "if_statement",
    "case_statement"
  ];
  for (const n of body2.descendantsOfType(types)) {
    if (n.startIndex < end) continue;
    while (spans.length && spans.at(-1).end <= n.startIndex) spans.pop();
    const event = { conditional: spans.length > 0, loop: spans.some((s) => s.loop) };
    const emit = (rhs, lhs = null, ret = false) => events.push({ ...event, rhs, lhs, ret });
    if (n.type === "for_range_loop") {
      emit(["each", expr2(field2(n, "right"))], ["id", ident(field2(n, "declarator"))]);
      spans.push({ end: n.endIndex, loop: false });
      continue;
    }
    if (["for_statement", "while_statement", "if_statement", "case_statement"].includes(n.type)) {
      spans.push({ end: n.endIndex, loop: n.type === "for_statement" || n.type === "while_statement" });
      continue;
    }
    if (n.type === "declaration") {
      if (n.text.includes("[](") || n.descendantsOfType("lambda_expression").length) continue;
      for (const d of n.childrenForFieldName("declarator")) {
        const init2 = d.type === "init_declarator";
        const id = ident(init2 ? field2(d, "declarator") : d);
        if (id) emit(init2 ? expr2(field2(d, "value")) : null, ["id", id]);
      }
    } else if (n.type === "assignment_expression") {
      emit(expr2(field2(n, "right")), expr2(field2(n, "left")));
    } else if (n.type === "return_statement") {
      emit(expr2(n), null, true);
    } else emit(expr2(n));
    end = n.endIndex;
  }
  for (const call of calls3) {
    const ast = call.ast;
    let p = ast?.parent;
    while (p && p !== body2) {
      if (/^(if_statement|for_statement|for_range_loop|while_statement|switch_statement|case_statement|conditional_expression)$/.test(
        p.type
      )) {
        call.conditional = true;
        call.loop ||= /^(for_statement|while_statement)$/.test(p.type);
        if (p.type === "for_range_loop") {
          call.iterated = true;
          call.filtered = !!call.inBranch;
        }
        if (p.type === "if_statement") call.inBranch = true;
      }
      p = p.parent;
    }
    delete call.ast;
  }
  return {
    file,
    name: name2,
    full: [scope, name2].filter(Boolean).join("::"),
    scope,
    params: params2,
    outputs,
    calls: calls3,
    events,
    line: row(node)
  };
}
function extract({ path: file, root, source }, fns, regs, globals) {
  const defs = root.descendantsOfType("function_definition");
  for (const n of defs) {
    const fn = compile(n, file);
    if (fn) fns.push(fn);
  }
  let i2 = 0;
  for (const decl of root.descendantsOfType("declaration")) {
    while (defs[i2] && defs[i2].endIndex < decl.startIndex) i2++;
    if (defs[i2] && defs[i2].startIndex <= decl.startIndex) continue;
    if (!/\b(?:const|constexpr|constinit)\b/.test(decl.text)) continue;
    for (const d of decl.childrenForFieldName("declarator")) {
      const name2 = ident(field2(d, "declarator"));
      if (!name2 || !field2(d, "value")) continue;
      const scope = scopeOf(decl);
      globals.push({
        name: name2,
        full: [scope, name2].filter(Boolean).join("::"),
        file,
        expr: expression(field2(d, "value"))
      });
    }
  }
  if (!source.includes("RegisterCustom")) return;
  for (const n of root.descendantsOfType("call_expression")) {
    const name2 = bare(ident(field2(n, "function")));
    const match = sdk2.exec(name2);
    if (!match) continue;
    const argv = args2(n);
    const offset = name2.startsWith("MaaResource") ? 1 : 0;
    const callback = argv[offset + 1];
    const fn = defs.find((d) => d.startIndex <= n.startIndex && d.endIndex >= n.endIndex);
    regs.push({
      kind: match[1].toLowerCase(),
      file,
      line: row(n),
      key: expression(argv[offset]),
      handler: ident(callback),
      container: fn && row(fn)
    });
  }
}
function indexByName(items) {
  const map = /* @__PURE__ */ new Map();
  for (const item of items)
    for (const name2 of /* @__PURE__ */ new Set([item.full, item.name, bare(item.name)])) {
      if (!map.has(name2)) map.set(name2, []);
      map.get(name2).push(item);
    }
  return (name2, owner, arity2) => {
    const found = map.get(name2) ?? map.get([owner?.scope, name2].filter(Boolean).join("::")) ?? [];
    if (found.length < 2) return found[0];
    const fits = arity2 === void 0 ? found : found.filter((x) => x.params.length === arity2);
    if (fits.length === 1) return fits[0];
    const local = fits.filter((x) => x.file === owner?.file);
    if (local.length === 1) return local[0];
    const same = fits.filter((x) => x.scope && x.scope === owner?.scope);
    if (same.length === 1) return same[0];
    return void 0;
  };
}
var scalar = (v, origin = "code") => ({ v, origin });
var combine = (a, b) => a?.origin === "param" || b?.origin === "param" ? "param" : a?.origin ?? b?.origin;
var empty = () => scalar(void 0, "computed");
function decode(v) {
  if (typeof v !== "string") return v;
  try {
    return JSON.parse(v);
  } catch {
    return void 0;
  }
}
function objectList(values2) {
  if (values2.length && values2.every((v) => Array.isArray(v) && v.length === 2 && typeof v[0] === "string"))
    return Object.fromEntries(values2);
  return values2;
}
function link2(fns, globals) {
  const find = indexByName(fns);
  const symbol = indexByName(globals);
  const callers = /* @__PURE__ */ new Map();
  const live = [];
  for (const fn of fns) {
    for (const call of fn.calls) {
      const [, name2, argv] = call;
      if (operations.get(bare(name2)) === "controller") continue;
      if (operations.has(bare(name2))) {
        if (!fn.live) live.push(fn);
        fn.live = true;
        continue;
      }
      if (!name2) continue;
      const callee = find(name2, fn, argv.length);
      if (!callee) continue;
      call.callee = callee;
      if (!callers.has(callee)) callers.set(callee, []);
      callers.get(callee).push(fn);
    }
  }
  while (live.length) {
    for (const caller of callers.get(live.pop()) ?? []) {
      if (caller.live) continue;
      caller.live = true;
      live.push(caller);
    }
  }
  return { find, symbol };
}
function collectControllers(root) {
  const pending = [[root, false, false]], seen = /* @__PURE__ */ new Map(), effects = /* @__PURE__ */ new Map();
  for (const [fn, branch, loop] of pending) {
    const bit = 1 << Number(branch) + 2 * Number(loop);
    if ((seen.get(fn) ?? 0) & bit) continue;
    seen.set(fn, (seen.get(fn) ?? 0) | bit);
    for (const call of fn.calls) {
      const name2 = bare(call[1]), conditional = !!(branch || call.conditional), repeated = !!(loop || call.loop || call.iterated);
      if (call.callee) pending.push([call.callee, conditional, repeated]);
      if (operations.get(name2) !== "controller") continue;
      const line2 = call[4], key = JSON.stringify([fn.file, line2, name2]);
      const previous = effects.get(key);
      effects.set(key, {
        op: "controller",
        target: name2,
        file: fn.file,
        line: line2,
        origin: "code",
        conditional: conditional && (previous?.conditional ?? true),
        repeated: repeated || !!previous?.repeated
      });
    }
  }
  return [...effects.values()];
}
function resolveCpp(fn, index, params2, ctx) {
  let budget = 18e3, control = false, incomplete = false;
  const effects = [], stack = /* @__PURE__ */ new Set();
  function invoke(f, actual = [], branch = false, loop = false) {
    if (!f || stack.has(f) || stack.size >= 18 || --budget < 0) {
      incomplete = true;
      return { value: empty() };
    }
    const env = new Map(f.params.map((k, i2) => [k, actual[i2] ?? empty()]));
    stack.add(f);
    let current = {}, result = empty();
    const vars = /* @__PURE__ */ new Set();
    function evaluate(e, depth = 0) {
      if (!e) return empty();
      if (depth > 40 || --budget < 0) {
        incomplete = true;
        return empty();
      }
      const ev = (x) => evaluate(x, depth + 1);
      const [op, key, args3, receiver, line2] = e;
      if (op === "lit") return scalar(key);
      if (op === "id") {
        if (env.has(key)) return env.get(key);
        const sym = index.symbol(key, f);
        if (!sym || vars.has(sym)) return empty();
        vars.add(sym);
        const x = ev(sym.expr);
        vars.delete(sym);
        return x;
      }
      if (op === "list") {
        const items = key.map(ev);
        return scalar(
          objectList(items.map((a2) => a2.v)),
          items.some((x) => x.origin === "param") ? "param" : "code"
        );
      }
      if (op === "get") {
        const obj = ev(key), sub = ev(args3);
        return has(obj.v, sub.v) ? scalar(obj.v[sub.v], combine(obj, sub)) : empty();
      }
      if (op === "each") {
        const a2 = ev(key);
        if (Array.isArray(a2.v)) return { ...a2, each: true };
        return empty();
      }
      if (op === "seq" || op === "choice" || op === "add") {
        const a2 = ev(key), b = ev(args3);
        if (op === "choice") return { v: [a2.v, b.v], origin: combine(a2, b), each: true };
        if (op === "add" && typeof a2.v === "string" && typeof b.v === "string" && a2.v.length + b.v.length < 2048)
          return scalar(a2.v + b.v, combine(a2, b));
        return empty();
      }
      if (op !== "call") return empty();
      const name2 = bare(key), base = ev(receiver), a = args3.map(ev);
      const first = a[0] ?? empty();
      if (operations.has(name2)) {
        const kind = operations.get(name2);
        if (kind === "controller") return empty();
        const input2 = a[1] ?? empty(), patch = kind === "override" ? decode(input2.v) : decode(a[2]?.v);
        const targets = input2.each ? input2.v : [input2.v];
        if (targets.length > 256) incomplete = true;
        for (const t of targets.slice(0, 256)) {
          const target = typeof t === "string" ? t : null;
          const conditional = !!(branch || current.conditional || e.conditional), repeated = !!(loop || current.loop || e.loop || e.iterated && input2.origin !== "param");
          const item = {
            op: kind,
            target,
            file: f.file,
            line: line2,
            conditional,
            repeated,
            decision: !!e.filtered,
            origin: input2.origin,
            dynamic: args3[1]?.[0] !== "lit"
          };
          if (dict(patch) && ["task", "postTask", "recognition", "action", "override"].includes(kind))
            item.override = patch;
          if (kind === "next" || kind === "anchor") item.next = kind === "anchor" ? [a[2]?.v] : patch;
          if (kind === "task" && a[2]?.origin === "param" && has(patch, target)) item.origin = "param";
          if (kind === "action" && has(patch, target) && patch[target]?.focus && [void 0, "DoNothing"].includes(patch[target].action?.type ?? patch[target].action))
            item.op = "notify";
          if (item.op !== "notify" && (repeated || conditional && item.origin !== "param" || kind === "next" || kind === "anchor"))
            control = true;
          effects.push(item);
        }
        return empty();
      }
      if (["move", "forward", "value", "object", "array", "string", "string_view", "parse"].includes(name2) && !receiver) {
        if (name2 === "parse" && typeof first.v === "string") return scalar(decode(first.v), first.origin);
        return first;
      }
      if (name2 === "MaaContextGetNodeData" && args3[2]?.[0] === "id" && a[1]?.v === ctx.node) {
        env.set(args3[2][1], scalar({ attach: ctx.attach }, "param"));
        return empty();
      }
      if (name2 === "MaaStringBufferGet") return first;
      if (["as_array", "as_object", "as_string", "c_str", "dumps", "dump", "string", "get"].includes(name2) && receiver)
        return base;
      if (name2 === "at" || name2 === "operator[]")
        return has(base.v, first.v) ? scalar(base.v[first.v], base.origin) : empty();
      if (["push_back", "emplace_back"].includes(name2) && receiver?.[0] === "id") {
        const arr = Array.isArray(base.v) ? base.v : [];
        const extra = first.each ? first.v : [first.v];
        env.set(receiver[1], scalar([...arr, ...extra].slice(0, 256), combine(first, base)));
        return empty();
      }
      if (e.callee && (e.callee.live || a.some((x) => x.origin === "param") || e.callee.events.length <= 12 && a.some((x) => typeof x.v === "string"))) {
        const child = invoke(e.callee, a, branch || current.conditional, loop || current.loop);
        e.callee.outputs.forEach((out2, i2) => {
          const arg = args3[i2];
          if (out2 && arg?.[0] === "id" && child.env?.has(e.callee.params[i2]))
            env.set(arg[1], child.env.get(e.callee.params[i2]));
        });
        return child.value;
      }
      return empty();
    }
    for (const event of f.events) {
      if (budget <= 0 || effects.length >= 1024) {
        incomplete = true;
        break;
      }
      current = event;
      const x = evaluate(event.rhs), lhs = event.lhs;
      if (event.ret && x.v !== void 0) result = x;
      if (lhs?.[0] === "id") env.set(lhs[1], x);
      if (lhs?.[0] === "get" && lhs[1]?.[0] === "id") {
        const obj = evaluate(lhs[1]), k = evaluate(lhs[2]);
        if (typeof k.v === "string") env.set(lhs[1][1], scalar({ ...obj.v, [k.v]: x.v }, combine(obj, x)));
      }
    }
    stack.delete(f);
    return { value: result, env };
  }
  if (fn?.live) invoke(fn, [empty(), empty(), scalar(ctx.node, "param"), empty(), scalar(params2, "param")]);
  if (!fn) incomplete = true;
  else {
    fn.controllerEffects ??= collectControllers(fn);
    effects.push(...fn.controllerEffects);
    control ||= fn.controllerEffects.some((x) => x.repeated);
  }
  const calls3 = effects.filter((e) => e.op !== "notify");
  control ||= new Set(calls3.map((e) => e.file + ":" + e.line)).size > 1;
  return {
    effects,
    control,
    incomplete,
    transparent: !incomplete && !control && calls3.length > 0 && calls3.every((e) => e.origin === "param" && e.op === "task")
  };
}
function createCppIndex() {
  const functions = [], registrations = [], globals = [];
  return {
    visit(hit) {
      extract(hit, functions, registrations, globals);
    },
    finish() {
      const index = link2(functions, globals);
      return registrations.flatMap((reg) => {
        const fn = index.find(reg.handler, reg) ?? index.find(bare(reg.handler), reg);
        const key = reg.key?.[0] === "id" ? index.symbol(reg.key[1], reg)?.expr : reg.key;
        if (key?.[0] !== "lit" || typeof key[1] !== "string") return [];
        return [
          {
            kind: reg.kind,
            name: key[1],
            file: reg.file,
            line: reg.line,
            bound: !!fn,
            resolve: (params2 = {}, ctx = {}) => resolveCpp(fn, index, params2, ctx)
          }
        ];
      });
    }
  };
}

// src/scripts.js
var sdk3 = new Map(
  Object.entries({
    run_task: "task",
    post_task: "postTask",
    run_action: "action",
    run_recognition: "recognition",
    run_recognition_direct: "directRecognition",
    run_action_direct: "directAction",
    override_pipeline: "override",
    override_next: "next",
    set_anchor: "anchor"
  })
);
var funcs = /* @__PURE__ */ new Set([
  "function_definition",
  "function_declaration",
  "function_expression",
  "method_definition",
  "arrow_function"
]);
var memberTypes = /* @__PURE__ */ new Set(["attribute", "member_expression"]);
var calls = /* @__PURE__ */ new Set(["call", "call_expression"]);
var field3 = (n, k) => n?.childForFieldName(k);
var argsOf = (n) => field3(n, "arguments")?.namedChildren.filter((x) => x.type !== "comment") ?? [];
var identifier = (n) => field3(n, "name")?.text ?? field3(n, "pattern")?.text ?? n?.firstNamedChild?.text ?? n?.text;
var line = (n) => n.startPosition.row + 1;
var context = /* @__PURE__ */ Symbol("SDK context");
var unknown2 = { value: void 0, origin: "computed" };
var val = (value, origin = "code") => ({ value, origin });
function literal3(text) {
  const s = text.replace(/^[rRuUbBfF]+(?=['"])/, "");
  if (!/^(['"\x60])[\s\S]*\1$/.test(s)) return void 0;
  try {
    if (s[0] === '"') return JSON.parse(s);
  } catch {
    return void 0;
  }
  return s.slice(1, -1).replace(/\\(['\\])/g, "$1");
}
function expr(n, depth = 0) {
  if (!n || depth > 48) return { tag: "unknown" };
  const sub = (child) => expr(child, depth + 1);
  const kids = n.namedChildren;
  const tag = n.type;
  if (tag === "identifier" || tag === "this" || tag === "property_identifier")
    return { tag: "id", id: n.text };
  if (tag === "integer" || tag === "number") return { tag: "literal", value: Number(n.text) };
  if (tag === "true" || tag === "false") return { tag: "literal", value: tag === "true" };
  if (["string", "template_string", "concatenated_string"].includes(tag)) {
    if (!kids.some((k) => ["interpolation", "template_substitution"].includes(k.type)))
      return { tag: "literal", value: literal3(n.text) };
    return {
      tag: "concat",
      parts: kids.filter((k) => !["string_start", "string_end"].includes(k.type)).map(
        (k) => ["interpolation", "template_substitution"].includes(k.type) ? sub(k.firstNamedChild) : { tag: "literal", value: k.text }
      )
    };
  }
  if ([
    "await",
    "await_expression",
    "parenthesized_expression",
    "computed_property_name",
    "as_expression",
    "optional_chain"
  ].includes(tag))
    return sub(kids[0]);
  if (tag === "binary_operator" || tag === "binary_expression") {
    if (field3(n, "operator")?.text === "+" || n.children.some((x) => x.type === "+"))
      return { tag: "concat", parts: kids.map(sub) };
  }
  if (memberTypes.has(tag))
    return { tag: "get", obj: sub(field3(n, "object")), key: { tag: "literal", value: kids.at(-1)?.text } };
  if (["subscript", "subscript_expression"].includes(tag))
    return { tag: "get", obj: sub(kids[0]), key: sub(kids[1]) };
  if (["dictionary", "object"].includes(tag))
    return {
      tag: "object",
      items: kids.filter((k) => k.type === "pair").map((k) => {
        const key = field3(k, "key");
        return [
          key?.type === "property_identifier" ? { tag: "literal", value: key.text } : sub(key),
          sub(field3(k, "value"))
        ];
      })
    };
  if (["list", "array", "tuple", "set"].includes(tag)) return { tag: "array", items: kids.map(sub) };
  if (calls.has(tag)) {
    const fn = field3(n, "function"), name2 = fn?.text ?? "";
    return {
      tag: "call",
      name: name2,
      method: name2.split(".").at(-1),
      line: line(n),
      receiver: sub(field3(fn, "object")),
      args: argsOf(n).map(
        (k) => k.type === "keyword_argument" ? [field3(k, "name").text, sub(field3(k, "value"))] : [null, sub(k)]
      )
    };
  }
  return { tag: "other", items: kids.filter((k) => !funcs.has(k.type)).map(sub) };
}
function instructions(n, level = 0) {
  if (!n || level > 96 || funcs.has(n.type) || n.type === "comment") return [];
  const walk = (k) => instructions(k, level + 1);
  if (["assignment", "assignment_expression", "variable_declarator"].includes(n.type)) {
    const id = field3(n, "left") ?? field3(n, "name");
    return [{ tag: "set", id: id?.text, expr: expr(field3(n, "right") ?? field3(n, "value")) }];
  }
  if (n.type === "try_statement") {
    return [{ tag: "alternatives", groups: n.namedChildren.map(walk) }];
  }
  if (["for_statement", "for_in_statement", "while_statement"].includes(n.type)) {
    const loop = field3(n, "right"), left = field3(n, "left");
    return [
      {
        tag: "loop",
        id: left?.type === "pattern_list" ? left.lastNamedChild?.text : left?.text,
        expr: expr(loop ?? field3(n, "condition")),
        body: walk(field3(n, "body"))
      }
    ];
  }
  if (n.type === "if_statement" || n.type === "elif_clause") {
    return [
      {
        tag: "if",
        expr: expr(field3(n, "condition")),
        yes: walk(field3(n, "consequence")),
        no: walk(field3(n, "alternative"))
      }
    ];
  }
  if (n.type === "return_statement") return [{ tag: "return", expr: expr(n.firstNamedChild) }];
  if (calls.has(n.type)) return [{ tag: "invoke", expr: expr(n) }];
  return n.namedChildren.flatMap(walk);
}
function compile2(fn, file, owner = "", explicitName) {
  const args3 = field3(fn, "parameters")?.namedChildren.filter((n) => n.type !== "comment").map(identifier) ?? [field3(fn, "parameter")?.text].filter(Boolean);
  return {
    file,
    owner,
    name: explicitName ?? field3(fn, "name")?.text,
    args: args3,
    body: instructions(field3(fn, "body")),
    line: line(fn)
  };
}
function createScriptIndex() {
  const functions = [], registrations = [], globals = /* @__PURE__ */ new Map(), imports = /* @__PURE__ */ new Map(), bases = /* @__PURE__ */ new Map();
  function visit2({ path: file, language, root }) {
    const py = language === "python";
    const constants = /* @__PURE__ */ new Map(), aliases = /* @__PURE__ */ new Map();
    globals.set(file, constants);
    imports.set(file, aliases);
    const register = (node, handler) => {
      if (!node) return;
      const name2 = field3(node, "function")?.text ?? "";
      const m = name2.match(/(?:^|\.)(?:register_)?custom_(action|recognition)$/);
      if (!m) return;
      const [key, callback] = argsOf(node);
      const keyText = field3(key, "value")?.text ?? key?.text ?? "";
      const publicName = literal3(keyText) ?? constants.get(keyText)?.value;
      if (!publicName) return;
      if (!handler && callback) {
        if (funcs.has(callback.type)) handler = compile2(callback, file, "", "<callback>");
        else handler = callback.text.replace(/\(\)$/, "");
      }
      if (handler) registrations.push({ kind: m[1], name: publicName, file, line: line(node), handler, py });
    };
    function scan(n, owner = "") {
      if (!n) return;
      if (n.type === "import_from_statement") {
        const mod = field3(n, "module_name")?.text?.replaceAll(".", "/");
        for (const k of n.namedChildren.slice(1)) {
          const original = field3(k, "name")?.text ?? k.text;
          aliases.set(field3(k, "alias")?.text ?? original, { mod, original });
        }
        return;
      }
      if (n.type === "decorated_definition") {
        const def = field3(n, "definition");
        for (const d of n.namedChildren.filter((c) => c.type === "decorator"))
          register(d.firstNamedChild, field3(def, "name")?.text);
        scan(def, owner);
        return;
      }
      if (n.type === "class_definition" || n.type === "class_declaration") {
        const cls = field3(n, "name")?.text;
        const parents = field3(n, "superclasses")?.namedChildren ?? [];
        if (parents.length === 1) {
          const base = parents[0].type === "subscript" ? parents[0].firstNamedChild : parents[0];
          if (base?.type === "identifier") bases.set(file + "#" + cls, base.text);
        }
        for (const k of field3(n, "body")?.namedChildren ?? []) scan(k, cls);
        return;
      }
      if (funcs.has(n.type)) {
        functions.push(compile2(n, file, owner));
        for (const k of field3(n, "body")?.descendantsOfType(["call", "call_expression"]) ?? []) register(k);
        return;
      }
      if (["assignment", "variable_declarator"].includes(n.type)) {
        const id = (field3(n, "left") ?? field3(n, "name"))?.text;
        const value = field3(n, "right") ?? field3(n, "value");
        if (funcs.has(value?.type)) functions.push(compile2(value, file, owner, id));
        else if (value) {
          const e = expr(value);
          if (e.tag === "literal") constants.set(id, val(e.value));
          else if (e.tag === "array" && e.items.every((x) => x.tag === "literal"))
            constants.set(id, val(e.items.map((x) => x.value)));
        }
      }
      if (calls.has(n.type)) register(n);
      for (const k of n.namedChildren) scan(k, owner);
    }
    scan(root);
  }
  function finish() {
    const byName = /* @__PURE__ */ new Map();
    for (const fn of functions) {
      if (!byName.has(fn.name)) byName.set(fn.name, []);
      byName.get(fn.name).push(fn);
    }
    function helper(name2, fn, owner) {
      const method = name2.split(".").at(-1);
      const imported = imports.get(fn.file)?.get(method);
      const list5 = byName.get(imported?.original ?? method) ?? [];
      if (/^(self|this)\./.test(name2)) {
        let cls = owner || fn.owner;
        const seen = /* @__PURE__ */ new Set();
        while (cls && !seen.has(cls)) {
          seen.add(cls);
          const candidates2 = list5.filter((x) => x.file === fn.file && x.owner === cls);
          if (candidates2.length === 1) return candidates2[0];
          cls = bases.get(fn.file + "#" + cls);
        }
      }
      const local = list5.filter((f) => f.file === fn.file && !f.owner);
      if (local.length === 1 && !name2.includes(".")) return local[0];
      if (imported) {
        const candidates2 = list5.filter(
          (f) => ("/" + f.file).endsWith("/" + imported.mod.replace(/^\/+/, "") + ".py")
        );
        if (candidates2.length === 1) return candidates2[0];
      }
    }
    return registrations.flatMap(({ handler, py, ...reg }) => {
      let impl = typeof handler === "object" ? handler : void 0;
      const chain = /* @__PURE__ */ new Set();
      let owner = handler;
      while (!impl && owner && !chain.has(owner)) {
        chain.add(owner);
        const matches = functions.filter(
          (f) => f.file === reg.file && (f.owner === owner && f.name === (reg.kind === "action" ? "run" : "analyze") || !f.owner && f.name === owner && owner === handler)
        );
        if (matches.length > 1) break;
        impl = matches[0];
        owner = bases.get(reg.file + "#" + owner);
      }
      if (!impl) return [{ ...reg, bound: false, resolve: () => ({ effects: [], incomplete: true }) }];
      return [
        {
          ...reg,
          resolve(params2 = {}, ctx = {}) {
            const effects = [], stack = /* @__PURE__ */ new Set();
            let incomplete = false, control = false, operations3 = 0, utility = false;
            const mkArg = {
              context,
              task: ctx.node,
              current_task_name: ctx.node,
              param: params2,
              custom_action_param: params2,
              custom_recognition_param: params2
            };
            function invoke(fn, args3, flags2) {
              if (stack.has(fn) || stack.size >= 14 || operations3 > 15e3) {
                incomplete = true;
                return unknown2;
              }
              stack.add(fn);
              const env = new Map(globals.get(fn.file));
              let arg = 0;
              for (const id of fn.args) if (id !== "self" || !py) env.set(id, args3[arg++] ?? unknown2);
              if (!py) env.set("this", val(mkArg, "param"));
              let returned = unknown2;
              function evaluate(e, scope, flow) {
                if (!e || ++operations3 > 15e3) {
                  incomplete = true;
                  return unknown2;
                }
                const ev = (x) => evaluate(x, scope, flow);
                if (e.tag === "id") return scope.get(e.id) ?? unknown2;
                if (e.tag === "literal") return val(e.value);
                if (e.tag === "get") {
                  const base = ev(e.obj), k = ev(e.key).value;
                  if (base.value === context && ["tasker", "controller"].includes(k)) return val(context);
                  if (base.value != null && k !== void 0 && Object.hasOwn(base.value, k))
                    return val(base.value[k], base.origin);
                  return unknown2;
                }
                if (e.tag === "array" || e.tag === "concat") {
                  const parts2 = (e.parts ?? e.items).map(ev);
                  if (e.tag === "concat" && parts2.some((p) => !["string", "number"].includes(typeof p.value)))
                    return unknown2;
                  const values2 = parts2.map((p) => p.value);
                  return val(
                    e.tag === "array" ? values2 : values2.join(""),
                    parts2.some((p) => p.origin === "param") ? "param" : "code"
                  );
                }
                if (e.tag === "object") {
                  const result = /* @__PURE__ */ Object.create(null);
                  let origin = "code";
                  for (const [k, v] of e.items) {
                    const key = ev(k).value, item = ev(v);
                    if (typeof key === "string") result[key] = item.value;
                    if (item.origin === "param") origin = "param";
                  }
                  return val(result, origin);
                }
                if (e.tag !== "call") {
                  for (const part of e.items ?? []) ev(part);
                  return unknown2;
                }
                const receiver = ev(e.receiver);
                const a = e.args.map(([, x]) => ev(x));
                const arg2 = (name2, i2) => a[e.args.findIndex(([k]) => k === name2)] ?? (!e.args[i2]?.[0] ? a[i2] : void 0) ?? unknown2;
                const first = arg2("entry", 0);
                if (["json.loads", "JSON.parse", "enumerate", "str", "list", "tuple"].includes(e.name))
                  return first;
                if (e.method === "get" && receiver.value != null && first.value !== void 0) {
                  return Object.hasOwn(receiver.value, first.value) ? val(receiver.value[first.value], receiver.origin) : a[1] ?? unknown2;
                }
                if (e.method === "clone" && receiver.value === context) return receiver;
                if (["clear_hit_count", "get_hit_count"].includes(e.method) && receiver.value === context)
                  utility = true;
                if (receiver.value === context && /^post_(?:click|swipe|touch_down|touch_up|touch_move|input_text|click_key|scroll|key_down|key_up|start_app|stop_app)$/.test(
                  e.method
                )) {
                  effects.push({
                    op: "controller",
                    target: e.method,
                    file: fn.file,
                    line: e.line,
                    origin: "code",
                    conditional: !!flow.branch,
                    repeated: !!flow.loop,
                    decision: !!flow.decision
                  });
                  control ||= !!(flow.loop || flow.decision);
                  return unknown2;
                }
                const op = sdk3.get(e.method);
                if (op && receiver.value === context) {
                  const override = op === "override" ? first.value : arg2("pipeline_override", op === "recognition" ? 2 : op === "action" ? 3 : 1).value;
                  const target = typeof first.value === "string" ? first.value : null;
                  const dynamic = e.args[0]?.[1].tag !== "literal";
                  const item = {
                    op,
                    target,
                    dynamic,
                    file: fn.file,
                    line: e.line,
                    conditional: !!flow.branch,
                    repeated: !!flow.loop,
                    decision: !!flow.decision,
                    origin: first.origin
                  };
                  if (["override", "task", "recognition", "action", "postTask"].includes(op) && override && typeof override === "object")
                    item.override = override;
                  if (op === "next") item.next = a[1]?.value;
                  if (op === "anchor") item.next = [a[1]?.value];
                  if (op === "action" && target && override?.[target]?.focus && ["DoNothing", void 0].includes(
                    override[target].action?.type ?? override[target].action
                  ))
                    item.op = "notify";
                  if (item.op !== "notify" && (op === "override" ? Object.values(override ?? {}).some((x) => x?.next || x?.on_error) : flow.loop || flow.decision || op === "next" || op === "anchor"))
                    control = true;
                  effects.push(item);
                  return unknown2;
                }
                if (op && receiver.value == null && /context|ctx|tasker/i.test(e.name)) incomplete = true;
                const next = helper(
                  e.name,
                  fn,
                  typeof handler === "string" && fn.file === reg.file && fn.owner ? handler : void 0
                );
                if (next) return invoke(next, a, flow);
                return unknown2;
              }
              function run3(body2, scope, flow) {
                for (const step of body2) {
                  if (operations3 > 15e3) {
                    incomplete = true;
                    break;
                  }
                  if (step.tag === "alternatives") {
                    for (const [i2, group] of step.groups.entries())
                      run3(group, i2 ? new Map(scope) : scope, { ...flow, branch: flow.branch || i2 > 0 });
                    continue;
                  }
                  const result = evaluate(step.expr, scope, flow);
                  if (step.tag === "set") scope.set(step.id, result);
                  if (step.tag === "return") {
                    if (result.value !== void 0) returned = result;
                    return;
                  }
                  if (step.tag === "if") {
                    const choice = typeof result.value === "boolean" ? result.value : null;
                    const sub = { ...flow, branch: true, decision: flow.decision || choice === null };
                    if (choice !== false) run3(step.yes, choice === true ? scope : new Map(scope), sub);
                    if (choice !== true) run3(step.no, choice === false ? scope : new Map(scope), sub);
                  }
                  if (step.tag === "loop") {
                    const list5 = Array.isArray(result.value) ? result.value : [void 0];
                    if (list5.length > 512) incomplete = true;
                    for (const value of list5.slice(0, 512)) {
                      const child = new Map(scope);
                      if (step.id) child.set(step.id, val(value, result.origin));
                      run3(step.body, child, {
                        ...flow,
                        branch: true,
                        loop: flow.loop || result.origin !== "param"
                      });
                    }
                  }
                }
              }
              run3(fn.body, env, flags2);
              stack.delete(fn);
              return returned;
            }
            invoke(impl, py ? [val(context), val(mkArg, "param")] : [val(mkArg, "param")], {});
            const calls3 = effects.filter((e) => !["notify", "override"].includes(e.op));
            const sites = new Set(
              calls3.filter((e) => e.origin !== "param").map((e) => e.file + ":" + e.line + ":" + e.op)
            );
            control ||= sites.size > 1;
            const transparent = !incomplete && !control && (calls3.length > 0 && calls3.every(
              (e) => e.origin === "param" && ["task", "postTask", "override"].includes(e.op)
            ) || !effects.length && utility);
            return { effects, control, transparent, incomplete };
          }
        }
      ];
    });
  }
  return { visit: visit2, finish };
}

// src/main-flow.js
var labels = {
  purePipeline: "纯 Pipeline",
  pipelineLed: "Pipeline 主导",
  mixed: "混合实现",
  agentLed: "Agent 主导",
  pureAgent: "纯 Agent",
  unknown: "待确认"
};
var definitions = {
  purePipeline: "可见的业务步骤全部由资源实现。",
  pipelineLed: "资源安排业务步骤，代码提供局部识别、计算、转发或动作。",
  mixed: "资源组织业务阶段，代码也决定业务路线或控制独立阶段。",
  agentLed: "代码负责调度，使用资源中的子流程、识别或动作。",
  pureAgent: "只见代码执行业务。入口检查、空跳转、通知和结束不算业务步骤。",
  unknown: "缺少有效操作，或有可能影响主流程判断的缺口。"
};
var task = (e) => ["task", "postTask"].includes(e.op);
var resolved = (e) => ["resolved", "routed"].includes(e.status);
var distinct = (a) => [...new Set(a)];
var normal = (s) => [...s.edges].filter(([, v]) => v.channel === "next").map(([x]) => x);
function structure(states, operations3) {
  const parents = /* @__PURE__ */ new Map(), order = [], seen = /* @__PURE__ */ new Set(), cycles = /* @__PURE__ */ new Set();
  for (const s of states)
    for (const to of normal(s)) {
      if (!parents.has(to)) parents.set(to, []);
      parents.get(to).push(s);
    }
  for (const start2 of states) {
    const stack = [[start2, false]];
    while (stack.length) {
      const [s, done] = stack.pop();
      if (done) {
        order.push(s);
        continue;
      }
      if (seen.has(s)) continue;
      seen.add(s);
      stack.push([s, true]);
      for (const to of normal(s)) if (!seen.has(to)) stack.push([to, false]);
    }
  }
  seen.clear();
  for (const start2 of order.reverse()) {
    if (seen.has(start2)) continue;
    const group = [start2];
    seen.add(start2);
    for (const s of group)
      for (const from of parents.get(s) ?? [])
        if (!seen.has(from)) {
          seen.add(from);
          group.push(from);
        }
    if (group.length > 1 || normal(start2).includes(start2)) for (const s of group) cycles.add(s);
  }
  const live = new Set(operations3);
  for (const s of live) for (const from of parents.get(s) ?? []) live.add(from);
  return { cycles, live };
}
function inspectBinding(binding) {
  const all = binding.effects.map((x) => x.e), calls3 = all.filter((e) => task(e) && resolved(e));
  const actions2 = all.filter(
    (e) => ["controller", "directAction", "action"].includes(e.op) && ["direct", "resolved"].includes(e.status)
  );
  const codeCalls = calls3.filter(
    (e) => e.origin !== "param" || e.decision || e.repeated || e.status === "routed"
  );
  const switches = all.filter((e) => e.changesRoute || e.gates?.length > 1 || e.routeCandidates?.length > 1);
  const unresolved = all.filter((e) => e.status === "unresolved");
  const routing = all.some((e) => ["anchor", "next"].includes(e.op)) || switches.length > 0;
  const repeated = codeCalls.some((e) => e.repeated) || actions2.some((e) => e.repeated);
  const sites = new Set([...codeCalls, ...actions2].map((e) => [e.file, e.line, e.op, e.target].join("|")));
  const dispatch = codeCalls.length > 0 || sites.size > 1 || repeated || actions2.some((e) => e.decision) || binding.kind === "action" && all.some((e) => e.op === "recognition" && resolved(e) && e.repeated);
  const param = calls3.filter((e) => !codeCalls.includes(e));
  const blocked = !binding.bound || unresolved.some(
    (e) => task(e) && !param.length || ["next", "anchor"].includes(e.op) && !e.routeCandidates?.length
  );
  const role = routing ? "route" : dispatch ? "dispatch" : param.length ? "forward" : binding.transparent ? "utility" : "local";
  return {
    all,
    calls: calls3,
    actions: actions2,
    codeCalls,
    param,
    dispatch,
    repeated,
    routing,
    blocked,
    role,
    switches,
    unresolved
  };
}
function joins(live) {
  const exit = {}, prev = /* @__PURE__ */ new Map([[exit, []]]), next = /* @__PURE__ */ new Map();
  for (const s of live) {
    const targets = normal(s).filter((x) => live.has(x));
    if (!targets.length) targets.push(exit);
    next.set(s, targets);
    for (const x of targets) {
      if (!prev.has(x)) prev.set(x, []);
      prev.get(x).push(s);
    }
  }
  const order = [], seen = /* @__PURE__ */ new Set(), stack = [[exit, false]];
  while (stack.length) {
    const [s, done] = stack.pop();
    if (done) {
      order.push(s);
      continue;
    }
    if (seen.has(s)) continue;
    seen.add(s);
    stack.push([s, true]);
    for (const n of prev.get(s) ?? []) stack.push([n, false]);
  }
  order.reverse();
  const rank = new Map(order.map((s, i2) => [s, i2])), parent = /* @__PURE__ */ new Map([[exit, exit]]);
  function common(a, b) {
    while (a !== b) {
      if (rank.get(a) > rank.get(b)) a = parent.get(a);
      else b = parent.get(b);
    }
    return a;
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const s of order) {
      if (s === exit) continue;
      const known2 = next.get(s).filter((t) => parent.has(t));
      if (!known2.length) continue;
      const p = known2.reduce(common);
      if (parent.get(s) !== p) {
        parent.set(s, p);
        changed = true;
      }
    }
  }
  return parent;
}
function region(start2) {
  const states = /* @__PURE__ */ new Set([start2]), operations3 = /* @__PURE__ */ new Set(), recognitions = [], actions2 = [], external = [], rulers = [], bindings = [], gaps = /* @__PURE__ */ new Set(), recovery = [], frames = [], refs = /* @__PURE__ */ new Set();
  for (const s of states) {
    const d = s.desc;
    if (!d || !d.enabled) {
      gaps.add("节点不可用 " + s.id);
      continue;
    }
    if (d.actionUnknown || d.reco.unknown || s.missingAnchor) gaps.add("操作或锚点未知 " + s.id);
    for (const to of normal(s)) states.add(to);
    recovery.push(...s.recovery ?? []);
    if (d.actionBuiltin) actions2.push(s);
    if (d.reco.builtin || d.reco.refs.length || d.reco.custom) recognitions.push(s);
    if (d.actionCustom && s.actionType !== "custom") external.push(s);
    if (d.actionBuiltin || d.actionCustom) operations3.add(s);
    for (const ref of s.refs) refs.add(ref);
    for (const b of s.bindings.values()) {
      const facts = inspectBinding(b);
      bindings.push({ s, b, ...facts });
      if (facts.blocked && !(b.transparent && facts.unresolved.every((e) => e.conditional && e.origin === "param") && normal(s).every(
        (x) => x.desc && !x.desc.actionBuiltin && !x.desc.actionCustom && !x.desc.reco.builtin && !x.desc.reco.custom && !normal(x).length
      ) && s !== start2))
        gaps.add("未确定组件或调用目标 " + (b.name ?? s.id));
      if (!b.transparent) external.push(s);
      if (facts.dispatch || facts.routing) rulers.push({ s, b, ...facts });
      for (const [i2, { e, links }] of b.effects.entries()) {
        if (!task(e) || !resolved(e)) continue;
        const delegated = facts.codeCalls.includes(e);
        for (const child of links) {
          frames.push({
            child,
            delegated,
            from: s.id,
            scope: s.scope,
            component: b.name,
            site: i2,
            file: e.file,
            line: e.line,
            op: e.op,
            target: child.id,
            childScope: child.scope,
            resume: e.op === "postTask" ? null : { component: b.name, afterSite: i2, then: normal(s).map((x) => x.id) },
            conditional: e.conditional,
            repeated: !!e.repeated
          });
        }
      }
    }
  }
  for (const ref of refs) {
    if (!ref?.desc) {
      gaps.add("组合识别缺失");
      continue;
    }
    for (const r of ref.refs) refs.add(r);
    for (const b of ref.bindings.values()) {
      if (!b.bound) gaps.add("组合识别未定位 " + b.name);
      if (!b.transparent) external.push(ref);
    }
  }
  const { cycles, live } = structure(states, operations3);
  const guards = [], branches = [], steps = [], loops = [], jumpBack = [], post = joins(live);
  const beforeWork = /* @__PURE__ */ new Set();
  if (!operations3.has(start2)) beforeWork.add(start2);
  for (const s of beforeWork) for (const n of normal(s)) if (!operations3.has(n)) beforeWork.add(n);
  for (const s of states) {
    const next = normal(s).filter((x) => live.has(x) && s.edges.get(x).declarative);
    const join3 = post.get(s);
    for (const target of s.returns ?? [])
      if (live.has(target)) jumpBack.push({ from: s.id, to: target.id, resume: s.id });
    const gate = beforeWork.has(s) && !cycles.has(s) && (next.length === 1 || join3?.id && next.every((x) => x === join3 || !operations3.has(x) && post.get(x) === join3));
    if (gate && s.desc && (s.desc.reco.builtin || s.desc.reco.custom || s.desc.reco.refs.length))
      guards.push(s.id);
    if (!gate && next.length > 1 && distinct(next.map((x) => x.id)).length > 1)
      branches.push({ from: s.id, to: distinct(next.map((x) => x.id)), join: join3?.id });
    if (operations3.has(s) && next.length) steps.push({ from: s.id, to: distinct(next.map((x) => x.id)) });
    if (cycles.has(s) && operations3.has(s) && next.length) loops.push(s.id);
  }
  const forwards = bindings.filter((x) => x.param.length);
  const ordered = forwards.some((x) => x.b.transparent && x.param.length > 1);
  const flow = !!(steps.length || branches.length || loops.length || ordered || jumpBack.length);
  const evidence3 = bindings.filter((x) => x.role !== "utility").map(({ s, b, role, repeated, switches, all }) => {
    const e = switches[0] ?? all.find((x) => task(x) || x.op === "next" || x.op === "controller") ?? all[0] ?? b.registration;
    return {
      node: s.id,
      component: b.name,
      role,
      repeated,
      file: e?.file,
      line: e?.line,
      targets: distinct(
        all.flatMap((x) => x.routeCandidates ?? x.accepted ?? (resolved(x) ? [x.target] : x.gates ?? []))
      ).slice(0, 8)
    };
  });
  return {
    states,
    operations: operations3,
    recognitions,
    actions: actions2,
    external,
    rulers,
    bindings,
    gaps,
    recovery,
    frames,
    guards,
    branches,
    steps,
    loops,
    forwards,
    jumpBack,
    ordered,
    flow,
    evidence: evidence3
  };
}
function mainFlow(start2, { issues, diagnostics, builtin, external }) {
  const recorded = /* @__PURE__ */ new Set();
  const regions = [], calls3 = [], seen = /* @__PURE__ */ new Map(), queue = start2 ? [{ start: start2, depth: 0, delegated: false, auxiliary: false }] : [], gaps = /* @__PURE__ */ new Set(), samples = [], controllers = [], guards = [], recovery = [];
  let pipeline = false, agent = false, resourceWork = false, other = false, scheduled = false, localSteps = 0, critical = false, workload = 0;
  for (const item of queue) {
    const { start: s, depth, delegated, auxiliary } = item;
    const level = delegated ? 2 : auxiliary ? 1 : 0;
    if ((seen.get(s) ?? 3) <= level) continue;
    seen.set(s, level);
    if (depth > 24 || seen.size > 512 || workload > 8e4) {
      gaps.add("子流程展开达到上限");
      critical = true;
      break;
    }
    const r = region(s);
    workload += r.states.size;
    const ids = distinct([...r.operations].map((x) => x.id));
    const isolated = ids.length === 1 && !r.flow;
    const realActions = r.actions.length > 0;
    const forwarded = new Set(r.bindings.filter((x) => x.b.transparent && x.param.length).map((x) => x.s));
    const actual = realActions || r.recognitions.some(
      (x) => !r.guards.includes(x.id) && !x.desc.actionCustom && (x.desc.reco.builtin || x.desc.reco.refs.length)
    );
    const controls = r.rulers.filter(
      (x) => x.routing || x.repeated || x.codeCalls.some((e) => e.decision) || x.codeCalls.length > 1 || x.actions.length > 1 || isolated || x.all.some((e) => e.decision && e.op === "action")
    );
    const code = r.rulers.length > 0;
    const bridged = r.bindings.some(
      (x) => x.all.some((e) => resolved(e) && (!task(e) || x.codeCalls.includes(e)))
    );
    const assigned = delegated ? "subflow" : auxiliary ? "stage" : depth ? "parameter" : "root";
    const record2 = {
      entry: s.id,
      scope: s.scope,
      depth,
      via: assigned,
      operations: ids.length,
      actions: distinct(r.actions.map((x) => x.id)).length,
      branches: distinct(r.branches.map((x) => x.from)).length,
      loops: distinct(r.loops).length,
      guards: distinct(r.guards).length,
      recovery: r.recovery.length,
      sequence: r.ordered,
      jumpBack: [...new Map(r.jumpBack.map((x) => [JSON.stringify(x), x])).values()],
      examples: [...new Map([...r.branches, ...r.steps].map((x) => [x.from, x])).values()].slice(0, 3),
      loopExamples: distinct(r.loops).slice(0, 2),
      source: s.file
    };
    regions.push(record2);
    record2.controllers = distinct(controls.map((x) => x.b.name));
    record2.control = r.flow ? controls.length ? "mixed" : "pipeline" : code ? "agent" : ids.length ? "single" : "unknown";
    record2.evidence = r.evidence.filter((x) => record2.controllers.includes(x.component)).slice(0, 2);
    record2.gaps = [...r.gaps];
    if (auxiliary && !delegated && ids.length <= 1 && !r.flow) {
      if (r.gaps.size && !controls.length) {
        critical = true;
        for (const g of r.gaps) gaps.add(g);
      }
      if (controls.length && !r.gaps.size) controllers.push(...record2.evidence);
    }
    if (!delegated && !auxiliary) {
      localSteps += distinct([...r.operations].filter((x) => !forwarded.has(x)).map((x) => x.id)).length;
      guards.push(...r.guards);
      recovery.push(...r.recovery);
      pipeline ||= r.flow;
      resourceWork ||= actual || bridged;
      other ||= !!r.external.length;
      scheduled ||= code;
      if (isolated && r.bindings.some(
        (x) => x.unresolved.some((e) => ["recognition", "action", "override"].includes(e.op)) && !x.all.some(resolved)
      )) {
        critical = true;
        gaps.add("单步组件的资源调用未解析");
      }
      agent ||= controls.length > 0;
      for (const g of r.gaps) gaps.add(g);
      critical ||= !!r.gaps.size;
      if (r.bindings.some(
        (x) => x.b.incomplete && !x.calls.length && !x.routing && !x.actions.length && isolated
      )) {
        gaps.add("唯一执行组件分析不完整");
        critical = true;
      }
      controllers.push(...r.evidence.filter((x) => record2.controllers.includes(x.component)));
      samples.push(
        ...r.evidence.filter((x) => !record2.controllers.includes(x.component)).map((x) => x.role === "dispatch" ? { ...x, role: "local" } : x)
      );
    }
    for (const { child, ...frame } of r.frames) {
      const signature = JSON.stringify([
        frame.from,
        frame.scope,
        frame.component,
        frame.site,
        frame.childScope,
        frame.target,
        frame.file,
        frame.line
      ]);
      if (!recorded.has(signature)) {
        recorded.add(signature);
        calls3.push({ ...frame, region: s.id, regionScope: s.scope });
      }
      const next = {
        start: child,
        depth: depth + 1,
        delegated: delegated || frame.delegated,
        auxiliary: auxiliary || r.flow
      };
      if (!seen.has(child) || seen.get(child) > (next.delegated ? 2 : next.auxiliary ? 1 : 0))
        queue.push(next);
    }
  }
  const stages = regions.filter((x) => x.via === "stage");
  if (stages.some(
    (x) => x.controllers.length && x.operations <= 1 && x.gaps.length === 0 && x.branches === 0 && !x.loops
  ))
    agent = true;
  if (!start2 || !regions.length || [...diagnostics].some((x) => x.includes("40000"))) {
    critical = true;
    gaps.add("主路径缺失或遍历中断");
  }
  const hasWork = !!(localSteps || resourceWork || other || pipeline && calls3.length);
  if (!resourceWork && !other && !pipeline && calls3.length) {
    critical = true;
    gaps.add("转发链没有可确认的业务操作");
  }
  let kind = "unknown";
  if (hasWork && !critical) {
    if (pipeline && agent) kind = "mixed";
    else if (pipeline) kind = other || external || scheduled || calls3.length ? "pipelineLed" : "purePipeline";
    else if (scheduled || other && !resourceWork || other && calls3.length === 0 && localSteps === 1 && regions[0]?.actions === 0)
      kind = resourceWork ? "agentLed" : "pureAgent";
    else if (resourceWork) kind = other || external || calls3.length ? "pipelineLed" : "purePipeline";
  }
  if (!hasWork) gaps.add("没有找到有效业务步骤");
  if (issues.length && kind === "purePipeline") {
    kind = "unknown";
    gaps.add("选项或配置不完整");
  }
  const single = localSteps <= 1 && !pipeline && !scheduled && hasWork && kind !== "unknown" && !regions.some((x) => x.branches || x.loops) && !samples.some((x) => x.targets.length > 1);
  const evidence3 = [
    ...new Map(
      [...controllers, ...samples].map((x) => [JSON.stringify([x.component, x.role, x.repeated]), x])
    ).values()
  ].sort(
    (a, b) => ["route", "dispatch", "forward", "local"].indexOf(a.role) - ["route", "dispatch", "forward", "local"].indexOf(b.role)
  ).slice(0, 12);
  const reason = {
    purePipeline: "只发现资源中的内置操作。",
    pipelineLed: "资源安排步骤，代码承担局部操作或转发。",
    mixed: "资源安排业务步骤，代码也参与选路或调度。",
    agentLed: "代码负责调度，调用了资源中的子任务、识别或动作。",
    pureAgent: "业务执行只见外部代码。入口检查、转发和通知不计为业务步骤。",
    unknown: [...gaps].slice(0, 2).join("；") || "证据不足。"
  }[kind];
  const key = evidence3[0], first = regions.find((x) => x.examples.length && x.via !== "subflow")?.examples[0];
  const explanation = reason + (first ? " 资源 " + first.from + " → " + first.to.slice(0, 2).join("、") + "。" : "") + (key ? " " + key.component + {
    route: " 改写路线",
    dispatch: key.repeated ? " 循环调用" : " 调用业务操作",
    forward: " 按参数转发",
    local: kind === "pureAgent" ? " 执行外部业务" : " 提供局部能力"
  }[key.role] + "。" : "");
  return {
    kind,
    single,
    explanation,
    pipelineControl: pipeline,
    agentControl: agent,
    usesBuiltin: !!builtin,
    confidence: kind === "unknown" ? "unknown" : issues.length || diagnostics.size || regions.some((x) => x.gaps.length) ? "partial" : "supported",
    usesSubtask: calls3.length > 0,
    guards: distinct(guards).slice(0, 8),
    recovery: recovery.slice(0, 8),
    gaps: [...gaps],
    regions,
    calls: calls3,
    evidence: evidence3
  };
}
function summarizeFlows(tasks) {
  const counts = Object.fromEntries(Object.keys(labels).map((k) => [k, 0]));
  for (const t of tasks) counts[t.mainFlow.kind]++;
  const total = tasks.length, pipeline = counts.purePipeline + counts.pipelineLed, agent = counts.pureAgent + counts.agentLed;
  const sum = (k) => tasks.filter((t) => t.mainFlow[k]).length;
  return {
    counts,
    total,
    pipeline,
    agent,
    share: total ? pipeline / total : null,
    upper: total ? (pipeline + counts.unknown) / total : null,
    agentShare: total ? agent / total : null,
    single: sum("single"),
    partial: tasks.filter((t) => t.mainFlow.confidence === "partial").length,
    pipelineControl: sum("pipelineControl"),
    usesBuiltin: sum("usesBuiltin"),
    usesSubtask: sum("usesSubtask")
  };
}

// src/entry.js
function entryDecision(entry, edges, links, productive, work, relations, lookup) {
  const byNode = /* @__PURE__ */ new Map();
  for (const r of relations) {
    if (!byNode.has(r.pipelineNode)) byNode.set(r.pipelineNode, []);
    byNode.get(r.pipelineNode).push(r);
  }
  const visited = /* @__PURE__ */ new Set();
  let node = entry;
  while (node && !visited.has(node)) {
    visited.add(node);
    const here = byNode.get(node) ?? [];
    const decision = edges.get(node);
    const via = here.find((r) => r.transparent && r.sequence?.length > 1);
    const choice = here.find((r) => r.candidateChoice);
    const next = decision?.to ?? via?.sequence ?? choice?.candidateChoice ?? [];
    const controls = here.filter(
      (r) => r.control || r.effects.some(
        (e) => e.changesRoute || !r.transparent && ["task", "postTask"].includes(e.op) && e.origin === "code" && ["resolved", "routed"].includes(e.status)
      )
    );
    const component = controls.map((r) => r.name).join("、");
    const result = (owner, explanation) => ({
      owner,
      node,
      next,
      components: controls.map((r) => r.name),
      explanation
    });
    if (here.some((r) => !r.bound) || !lookup(node)?.enabled)
      return result("unknown", "入口节点不可用或组件实现尚未定位。");
    const d = lookup(node);
    if (d.actionUnknown || d.reco.unknown || !next.length && !controls.length && d.groups.flat().some((e) => e.anchor || !lookup(e.name)))
      return result("unknown", "入口存在无法识别的操作或缺失的目标。");
    if (next.length && controls.length)
      return result("joint", node + " 配置了后续步骤，" + component + " 也在此处控制执行。");
    if (controls.length) return result("agent", component + " 在 " + node + " 中调度操作或改写路线。");
    if (here.some((r) => r.incomplete || r.effects.some((e) => e.status === "unresolved")))
      return result("unknown", node + " 的代码调用尚未解析完整。");
    if (next.length)
      return result(
        "pipeline",
        node + (via && !decision ? " 按参数转发至 " : " 按配置转向 ") + next.slice(0, 2).join("、") + (next.length > 2 ? " 等。" : "。")
      );
    const forwarded = here.flatMap(
      (r) => r.transparent ? r.effects.filter(
        (e) => e.status === "resolved" && ["task", "postTask"].includes(e.op) && e.origin === "param"
      ).map((e) => e.target) : []
    );
    if (forwarded.length === 1) {
      node = forwarded[0];
      continue;
    }
    if (work.has(node)) return result("single", node + " 只见一次识别或动作，未见多步选路。");
    const successors = [...links.get(node) ?? []].filter((x) => productive.has(x));
    if (successors.length !== 1) break;
    node = successors[0];
  }
  return {
    owner: "unknown",
    node: node ?? entry,
    next: [],
    components: [],
    explanation: "入口没有可确认的有效步骤。"
  };
}
function callbackText(t) {
  if (t.callback === "confirmed") {
    const modes = [
      ["task", "子任务"],
      ["recognition", "识别"],
      ["action", "动作"]
    ].filter(([k]) => t.callbackModes[k]).map(([, s]) => s);
    const route = t.relationships.flatMap((r) => r.effects).find((e) => e.status === "routed");
    return modes.join("、") + " · " + t.callbackTargets.length + " 个目标" + (route ? "（临时入口可达 " + route.accepted.length + "/" + route.candidates.length + "）" : "");
  }
  if (t.callback === "unresolved") return "未能确认";
  const effects = t.relationships.flatMap((r) => r.effects);
  if (effects.some((e) => e.status === "direct")) return "直接操作，未见回调";
  if (effects.length && effects.every((e) => e.status === "notification")) return "只见通知";
  if (effects.some((e) => e.status === "mutation")) return "改配置，未见回调";
  return t.relationships.length ? "未见业务回调" : "未见 Custom 回调";
}

// src/bridge-aggregate.js
var byId = (a, b) => a - b;
var include = (set, values2) => {
  for (const value of values2) set.add(value);
};
function observations() {
  const rows = /* @__PURE__ */ new Map();
  return {
    add(ids, values2) {
      for (const value of values2) {
        const key = JSON.stringify(value);
        if (!rows.has(key)) rows.set(key, { ...value, profileIds: /* @__PURE__ */ new Set() });
        include(rows.get(key).profileIds, ids);
      }
    },
    list() {
      return [...rows.values()].map((row3) => ({ ...row3, profileIds: [...row3.profileIds].sort(byId) })).sort((a, b) => a.profileIds[0] - b.profileIds[0]);
    }
  };
}
var consensus = (values2, fallback = "unknown") => {
  const [first] = values2;
  return values2.every((value) => value === first) ? first : fallback;
};
function mergeDecision(decisions) {
  if (decisions.length === 1) return decisions[0];
  const owner = consensus(decisions.map((d) => d.owner));
  return {
    owner,
    node: consensus(
      decisions.map((d) => d.node),
      null
    ),
    next: [],
    components: [],
    explanation: owner === "unknown" ? "不同配置的入口决策无法统一判定。" : "各配置的入口归属一致，具体选路见各配置。",
    variants: decisions
  };
}
function mergeFlow(flows, evidence3, guards, gaps) {
  const kinds = [...new Set(flows.map((f) => f.kind))];
  let kind = consensus(kinds);
  if (kinds.length > 1) {
    if (kinds.every((k) => k === "purePipeline" || k === "pipelineLed")) kind = "pipelineLed";
    else if (kinds.every((k) => k === "pureAgent" || k === "agentLed")) kind = "agentLed";
  }
  let explanation = consensus(
    flows.map((f) => f.explanation),
    definitions[kind]
  );
  if (kinds.length > 1) {
    explanation = "不同配置分别判为" + kinds.map((k) => labels[k]).join("、") + "，汇总为" + labels[kind] + "。";
    if (kind === "unknown") gaps.add("各配置的主流程归属无法统一判定");
  }
  return {
    kind,
    single: flows.every((f) => f.single),
    explanation,
    pipelineControl: flows.some((f) => f.pipelineControl),
    agentControl: flows.some((f) => f.agentControl),
    usesBuiltin: flows.some((f) => f.usesBuiltin),
    confidence: kind === "unknown" ? "unknown" : flows.some((f) => f.confidence === "partial") ? "partial" : "supported",
    usesSubtask: flows.some((f) => f.usesSubtask),
    guards: [...guards],
    gaps: [...gaps],
    ...Object.fromEntries(Object.entries(evidence3).map(([key, rows]) => [key, rows.list()]))
  };
}
function createTaskAggregate(name2, entry) {
  const ids = /* @__PURE__ */ new Set(), builtin = /* @__PURE__ */ new Set(), external = /* @__PURE__ */ new Set(), direct = /* @__PURE__ */ new Set(), baseline = /* @__PURE__ */ new Set(), reached = /* @__PURE__ */ new Set(), targets = /* @__PURE__ */ new Set(), agents = /* @__PURE__ */ new Set(), jumpKeys = /* @__PURE__ */ new Set(), diagnostics = /* @__PURE__ */ new Set(), issues = /* @__PURE__ */ new Set(), guards = /* @__PURE__ */ new Set(), gaps = /* @__PURE__ */ new Set();
  const variants = observations(), decisions = observations(), jumps = observations(), bindings = observations(), flowEvidence = {
    regions: observations(),
    calls: observations(),
    evidence: observations(),
    recovery: observations()
  };
  const flows = [];
  let hasBase = false;
  return {
    add(profileIds, task2, raw) {
      include(ids, profileIds);
      include(builtin, raw.builtin);
      include(external, raw.external);
      include(direct, raw.direct);
      include(baseline, raw.baseline);
      hasBase ||= task2.baseReachable !== null;
      include(reached, task2.reachableNames);
      include(targets, task2.callbackTargets);
      include(agents, task2.agentEvidence);
      include(diagnostics, task2.diagnostics);
      include(issues, task2.profileIssues);
      const { classification, firstDecision, mainFlow: mainFlow2, builtinShare, callback } = task2;
      variants.add(profileIds, [
        { kind: mainFlow2.kind, classification, firstDecision: firstDecision.owner, builtinShare, callback }
      ]);
      decisions.add(profileIds, [firstDecision]);
      for (const jump of raw.pipelineEvidence) jumpKeys.add(JSON.stringify(jump));
      jumps.add(profileIds, task2.pipelineEvidence);
      bindings.add(profileIds, task2.relationships);
      for (const [key, rows] of Object.entries(flowEvidence)) rows.add(profileIds, mainFlow2[key]);
      include(guards, mainFlow2.guards);
      include(gaps, mainFlow2.gaps);
      const { regions, calls: calls3, evidence: evidence3, recovery, ...summary } = mainFlow2;
      flows.push(summary);
    },
    finish() {
      const results = variants.list();
      const additionalNames = [...reached].filter((id) => !baseline.has(id));
      const partial = !!(diagnostics.size || issues.size);
      const total = builtin.size + external.size + direct.size;
      return {
        name: name2,
        entry,
        profileIds: [...ids].sort(byId),
        variants: results,
        classification: consensus(results.map((v) => v.classification)),
        firstDecision: mergeDecision(decisions.list()),
        mainFlow: mergeFlow(flows, flowEvidence, guards, gaps),
        callback: targets.size ? "confirmed" : partial ? "unresolved" : "none",
        callbackModes: {},
        callbackTargets: [...targets],
        pipelineEvidence: jumps.list(),
        pipelineDecisions: jumpKeys.size,
        agentEvidence: [...agents],
        builtin: builtin.size,
        custom: external.size,
        direct: direct.size,
        builtinShare: total ? builtin.size / total : null,
        partial,
        reachableNames: [...reached],
        additionalNames,
        additionalCount: additionalNames.length,
        baseReachable: hasBase ? baseline.size : null,
        relationships: bindings.list(),
        diagnostics: [...diagnostics],
        profileIssues: [...issues]
      };
    }
  };
}

// src/agent-bridge.js
var object3 = (value) => value != null && typeof value === "object" && !Array.isArray(value);
var list3 = (value) => value == null ? [] : Array.isArray(value) ? value : [value];
var opType = typeOf;
var paramsOf = (value) => object3(value) && object3(value.param) ? value.param : object3(value) ? value : {};
function customFields(node) {
  const result = [];
  const action = node.action;
  if (opType(action) === "custom") {
    const p = paramsOf(action);
    const name2 = p.custom_action ?? node.custom_action;
    result.push({
      kind: "action",
      name: name2,
      params: p.custom_action_param ?? p.param ?? node.custom_action_param ?? {}
    });
  }
  const pending = [node];
  while (pending.length) {
    const part = pending.pop();
    if (typeof part === "string" || !object3(part)) continue;
    if (opType(part.recognition) === "custom") {
      const p = paramsOf(part.recognition);
      const name2 = p.custom_recognition ?? part.custom_recognition;
      result.push({
        kind: "recognition",
        name: name2,
        params: p.custom_recognition_param ?? p.param ?? part.custom_recognition_param ?? {}
      });
    }
    const recognition2 = part.recognition;
    const type = opType(recognition2);
    if (["and", "or"].includes(type)) {
      const p = paramsOf(recognition2);
      for (const child of list3((object3(recognition2) ? p : part)[type === "and" ? "all_of" : "any_of"]))
        pending.push(child);
    }
  }
  return result;
}
var calls2 = /* @__PURE__ */ new Set(["task", "postTask", "recognition", "action"]);
var ratio = (n, d) => d ? n / d : null;
var measure = (resolved2, total) => ({ resolved: resolved2, total, rate: ratio(resolved2, total) });
var valid = (v) => typeof v === "string" && v.length > 0;
var own = (obj, k) => Object.hasOwn(obj, k) ? obj[k] : void 0;
var countResolved = (m) => measure([...m.values()].filter(Boolean).length, m.size);
var record = (m, k, ok) => m.set(k, ok && (m.get(k) ?? true));
function payload(p) {
  if (typeof p === "string") {
    try {
      return JSON.parse(p);
    } catch {
      return p;
    }
  }
  return p;
}
var graphKeys = /* @__PURE__ */ new Set([
  "action",
  "recognition",
  "enable",
  "enabled",
  "max_hit",
  "next",
  "interrupt",
  "on_error",
  "anchor",
  "inverse",
  "roi",
  "roi_offset",
  "all_of",
  "any_of",
  "custom_action",
  "custom_recognition",
  "custom_action_param",
  "custom_recognition_param",
  "attach"
]);
function trace2(entry, base, env) {
  const { nodes, definitions: definitions2, registrations, registrationCoverage, dynamicSites, cache, names } = env;
  const defaults = entry.override ?? entry.pipeline_override ?? {};
  const resolved2 = /* @__PURE__ */ new Map();
  const raw = (id) => {
    if (!own(defaults, id)) return own(nodes, id);
    if (!resolved2.has(id)) resolved2.set(id, applyOverride(own(nodes, id), defaults[id]));
    return resolved2.get(id);
  };
  const diagnostics = /* @__PURE__ */ new Set(), visits = /* @__PURE__ */ new Set(), reached = /* @__PURE__ */ new Set(), builtin = /* @__PURE__ */ new Set(), external = /* @__PURE__ */ new Set(), direct = /* @__PURE__ */ new Set();
  const anchors = /* @__PURE__ */ new Map(), waiters = /* @__PURE__ */ new Map(), relations = /* @__PURE__ */ new Map(), callbacks = /* @__PURE__ */ new Set(), flow = /* @__PURE__ */ new Map(), work = /* @__PURE__ */ new Set();
  const scopes = /* @__PURE__ */ new Map(), queue = [], seen = /* @__PURE__ */ new Set(), reasons = /* @__PURE__ */ new Set();
  const issues = entry.profileIssues ?? [];
  const baseline = new Set(base?.reachableNames ?? []);
  const addIssue = (message) => diagnostics.add(message);
  function scoped(previous, patch) {
    if (!object3(patch)) return previous;
    const changes = new Map(previous?.changes);
    for (const [id, delta] of Object.entries(patch)) {
      if (!object3(delta) || id.startsWith("$")) continue;
      const fields3 = Object.fromEntries(
        Object.entries(delta).filter(([k, v]) => graphKeys.has(k) && v !== void 0)
      );
      if (!Object.keys(fields3).length && raw(id)) continue;
      const before = changes.get(id) ?? raw(id);
      const after = applyOverride(before, fields3);
      if (JSON.stringify(after) === JSON.stringify(raw(id))) changes.delete(id);
      else changes.set(id, after);
    }
    const key = JSON.stringify([...changes].sort(([a2], [b2]) => a2 < b2 ? -1 : a2 > b2 ? 1 : 0));
    if (scopes.has(key)) return scopes.get(key);
    if (scopes.size >= 64) {
      addIssue("覆盖组合超出 64 个，已停止扩展该分支");
      return null;
    }
    const scope = { id: scopes.size, changes, descriptions: /* @__PURE__ */ new Map() };
    scopes.set(key, scope);
    return scope;
  }
  const initial = scoped(null, {});
  const get = (s, id) => s.changes.get(id) ?? raw(id);
  const info2 = (s, id) => {
    if (!s.descriptions.has(id)) {
      const node = get(s, id);
      s.descriptions.set(id, node ? describe(id, node) : null);
    }
    return s.descriptions.get(id);
  };
  const states = /* @__PURE__ */ new Map();
  function enqueue(s, id, mode = "task") {
    if (!s) return;
    if (!valid(id)) {
      addIssue("无效节点名");
      return;
    }
    const key = JSON.stringify([s.id, mode, id]);
    if (seen.has(key)) return states.get(key);
    if (seen.size >= 4e4) {
      addIssue("超过 40000 个遍历状态");
      return;
    }
    seen.add(key);
    const state = { id, mode, scope: s.id, edges: /* @__PURE__ */ new Map(), bindings: /* @__PURE__ */ new Map(), refs: [] };
    states.set(key, state);
    queue.push([s, id, mode, state]);
    return state;
  }
  function connect(s, from, to, declarative, follow = true, parent, channel, jumpBack = false) {
    if (!valid(to)) {
      addIssue("无效跳转目标 " + from);
      return;
    }
    if (follow) {
      const child = enqueue(s, to);
      if (parent && child && info2(s, to)?.enabled !== false) {
        if (jumpBack && channel === "next" && declarative) (parent.returns ??= /* @__PURE__ */ new Set()).add(child);
        const existing = parent.edges.get(child);
        if (!existing || channel === "next") parent.edges.set(child, { channel, declarative });
        if (channel !== "next") (parent.recovery ??= []).push({ from, to, via: channel });
      }
    }
    if (!declarative || !raw(from) || !raw(to) || !info2(s, to)?.enabled) return;
    if (!flow.has(from)) flow.set(from, /* @__PURE__ */ new Set());
    flow.get(from).add(to);
  }
  function assign(key, value) {
    if (!valid(key) || !valid(value)) return;
    if (!anchors.has(key)) anchors.set(key, /* @__PURE__ */ new Set());
    const values2 = anchors.get(key);
    if (values2.has(value)) return;
    values2.add(value);
    for (const [s, from, d, parent, channel, jumpBack] of waiters.get(key) ?? [])
      connect(s, from, value, d, true, parent, channel, jumpBack);
  }
  function outgoing(s, id, parent) {
    if (!s) return;
    const desc = info2(s, id);
    if (!desc) return;
    const original = raw(id);
    const declared = !!original && ["next", "on_error", "interrupt"].every(
      (k) => JSON.stringify(original[k]) === JSON.stringify(get(s, id)[k])
    );
    for (const [key, to] of desc.assignments) assign(key, to);
    const channels = ["next", "on_error", "interrupt"].filter((k) => get(s, id)[k] != null);
    for (const [index, group] of desc.groups.entries())
      for (const edge of candidates({ ...desc, groups: [group] }, (k) => info2(s, k))) {
        const channel = channels[index];
        if (!edge.anchor) {
          connect(s, id, edge.name, declared, true, parent, channel, edge.jumpBack);
          continue;
        }
        if (!waiters.has(edge.name)) waiters.set(edge.name, []);
        waiters.get(edge.name).push([s, id, declared, parent, channel, edge.jumpBack]);
        for (const to of anchors.get(edge.name) ?? [])
          connect(s, id, to, declared, true, parent, channel, edge.jumpBack);
      }
  }
  function resolveCustom(s, id, custom, parent) {
    const { kind } = custom;
    const name2 = valid(custom.name) ? custom.name : null;
    const key = kind + "\0" + name2;
    const matches = name2 ? registrations.get(key) ?? [] : [];
    const reg = matches.length === 1 ? matches[0] : null;
    const bound = !!reg && reg.bound !== false;
    record(registrationCoverage, key, bound);
    const relKey = JSON.stringify([id, kind, name2]);
    if (!relations.has(relKey))
      relations.set(relKey, {
        pipelineNode: id,
        kind,
        name: name2 ?? null,
        sources: [...definitions2.get(id) ?? [], ...entry.overrideSources?.[id] ?? []],
        registration: reg ? { file: reg.file, line: reg.line } : null,
        bound,
        effects: [],
        control: false,
        transparent: true
      });
    const rel = relations.get(relKey);
    const keyAt = JSON.stringify([s.id, relKey]);
    const binding = {
      name: name2,
      kind,
      bound,
      registration: rel.registration,
      effects: [],
      file: rel.sources.at(-1)
    };
    parent.bindings.set(keyAt, binding);
    if (!bound) {
      rel.transparent = false;
      external.add(id + "\0" + kind);
      addIssue(
        (matches.length > 1 ? "Custom 注册不唯一 " : reg ? "未定位实现 " : "未找到 Custom 注册 ") + (name2 ?? id)
      );
      return [s];
    }
    const node = get(s, id);
    const cacheKey = JSON.stringify([key, id, custom.params, node.attach, entry.entry]);
    let result = cache.get(cacheKey);
    if (!result) {
      try {
        result = reg.resolve(payload(custom.params), {
          node: id,
          entry: entry.entry,
          attach: node.attach,
          names
        });
      } catch {
        result = { effects: [], incomplete: true };
      }
      cache.set(cacheKey, result);
    }
    Object.assign(binding, {
      control: !!result.control,
      transparent: !!result.transparent,
      incomplete: !!result.incomplete
    });
    rel.control ||= !!result.control;
    rel.transparent &&= !!result.transparent;
    if (!rel.transparent) external.add(id + "\0" + kind);
    if (result.control) reasons.add(name2);
    if (result.incomplete) {
      rel.incomplete = true;
      addIssue("Agent 调用分析不完整 " + name2);
    }
    let contexts = [s];
    const sequence = /* @__PURE__ */ new Set();
    for (const effect of result.effects ?? []) {
      let { op, target, override, next } = effect;
      if (typeof override === "string") override = payload(override);
      const file = effect.file ?? reg.file, line2 = effect.line ?? reg.line;
      const pos = file + ":" + line2;
      const e = {
        op,
        target: valid(target) ? target : null,
        file,
        line: line2,
        origin: effect.origin ?? "code",
        conditional: !!effect.conditional,
        dynamic: !!effect.dynamic
      };
      const links = [];
      if (effect.repeated) e.repeated = true;
      if (effect.decision) e.decision = true;
      if (effect.routeCandidates) e.routeCandidates = effect.routeCandidates.filter((n) => raw(n));
      if (effect.possibleTargets) e.possibleTargets = effect.possibleTargets.filter((x) => raw(x));
      if (op === "notify" && target && raw(target) && (info2(s, target)?.actionBuiltin || info2(s, target)?.actionCustom) && override?.[target]?.action === void 0)
        op = e.op = "action";
      if (op === "notify") e.status = "notification";
      else if (op === "controller" || op === "directAction" || op === "directRecognition") {
        e.status = "direct";
        direct.add(pos + "\0" + op);
      } else if (op === "anchor") {
        e.status = valid(target) && valid(next?.[0]) ? "mutation" : "unresolved";
        if (e.status === "mutation") {
          e.next = next;
          e.changesRoute = true;
          assign(target, next[0]);
          reasons.add(name2);
        }
      } else if (op === "override" || op === "next") {
        if (op === "next" && valid(target) && Array.isArray(next)) {
          e.next = next;
          override = { [target]: { next } };
        }
        e.status = object3(override) ? "mutation" : "unresolved";
        if (object3(override)) {
          e.affected = Object.keys(override);
          const gates = Object.entries(override).filter(
            ([k, v]) => raw(k) && (typeof v?.enabled === "boolean" || typeof v?.enable === "boolean" || v?.max_hit === 0)
          );
          if (gates.length) e.gates = gates.map(([k]) => k);
          if (Object.values(override).some(
            (v) => v?.next !== void 0 || v?.on_error !== void 0 || v?.interrupt !== void 0
          )) {
            e.changesRoute = true;
            reasons.add(name2);
          }
          const changed = contexts.map((x) => scoped(x, override)).filter(Boolean);
          contexts = [...new Set(effect.conditional ? [...contexts, ...changed] : changed)];
        }
      } else if (calls2.has(op)) {
        e.status = "unresolved";
        const runMode = op === "postTask" ? "task" : op;
        if (valid(target)) {
          for (const context2 of contexts) {
            const child = scoped(context2, override);
            if (!child) continue;
            const desc = info2(child, target);
            if (!desc) continue;
            if (runMode === "task" && !desc.enabled) {
              e.status = "disabled";
              continue;
            }
            const injected = own(override ?? {}, target);
            const temporary = !raw(target);
            const routed = runMode === "task" && injected?.next !== void 0;
            if (routed) {
              e.candidates = list3(injected.next).map((x) => typeof x === "string" ? x : x?.name).filter(valid);
              e.accepted = candidates(desc, (x) => info2(child, x)).filter((x) => !x.anchor && raw(x.name)).map((x) => x.name);
              if (e.accepted.length) {
                for (const to of e.accepted) callbacks.add(to);
                if (e.origin === "param" && e.accepted.length > 1) rel.candidateChoice = e.accepted;
              }
            }
            const emptyOperation = runMode === "recognition" ? !desc.reco.builtin && !desc.reco.custom && !desc.reco.unknown && !desc.reco.refs.length : runMode === "action" ? !desc.actionBuiltin && !desc.actionCustom && !desc.actionUnknown : !desc.groups.some((g) => g.length) && !desc.reco.refs.length && !desc.reco.builtin && !desc.reco.custom && !desc.reco.unknown && !desc.actionBuiltin && !desc.actionCustom && !desc.actionUnknown;
            if (!temporary && emptyOperation) {
              e.status = get(child, target).focus ? "notification" : "empty";
            } else if (!temporary) {
              callbacks.add(target);
              if (e.origin === "param" && runMode === "task") sequence.add(target);
              e.status = "resolved";
            } else e.status = e.accepted?.length ? "routed" : "temporary";
            const destination = enqueue(child, target, runMode);
            if (destination) links.push(destination);
          }
        }
        if (e.dynamic && e.status !== "notification")
          record(dynamicSites, JSON.stringify([file, line2, op]), e.status !== "unresolved");
      } else e.status = "unresolved";
      if (e.status === "resolved" || e.status === "routed") {
        const targetId = e.status === "routed" ? e.accepted?.[0] : e.target;
        e.targetFile = definitions2.get(targetId)?.at(-1) ?? entry.overrideSources?.[targetId]?.at(-1) ?? null;
      }
      if (e.status === "unresolved")
        addIssue((target ? "未解析 " + target : "动态调用未解析") + " · " + pos + " " + op);
      binding.effects.push({ e, links });
      const signature = JSON.stringify([relKey, e]);
      if (!visits.has(signature)) {
        rel.effects.push(e);
        visits.add(signature);
      }
    }
    if (sequence.size > 1) {
      rel.sequence = [...sequence];
      if (result.transparent) {
        const ordered = [...sequence];
        for (let i2 = 1; i2 < ordered.length; i2++) connect(s, ordered[i2 - 1], ordered[i2], true, false);
      }
    }
    return contexts;
  }
  const startState = enqueue(initial, entry.entry);
  for (let i2 = 0; i2 < queue.length; i2++) {
    const [s, id, mode, state] = queue[i2], node = get(s, id), d = info2(s, id);
    if (!node) {
      addIssue("未找到节点 " + id);
      continue;
    }
    if (mode === "task" && !d.enabled) continue;
    state.desc = d;
    state.actionType = typeOf(node.action);
    state.file = entry.overrideSources?.[id]?.at(-1) ?? definitions2.get(id)?.at(-1);
    const declared = raw(id);
    if (declared) reached.add(id);
    const reco = mode !== "action", action = mode !== "recognition";
    if (reco) {
      if (d.reco.unknown) addIssue("未知识别类型 " + id);
      for (const ref of d.reco.refs) state.refs.push(enqueue(s, ref, "recognition"));
    }
    if (action && d.actionUnknown) addIssue("未知动作类型 " + id);
    if (mode === "task" && declared && (d.reco.builtin || d.reco.custom || d.reco.refs.length || d.actionBuiltin || d.actionCustom))
      work.add(id);
    for (const [kind, yes] of [
      ["recognition", reco && d.reco.builtin],
      ["action", action && d.actionBuiltin]
    ]) {
      if (!yes) continue;
      if (declared && typeOf(node[kind]) === typeOf(declared[kind])) builtin.add(id + "\0" + kind);
      else direct.add(id + "\0" + kind);
    }
    if (action && d.actionCustom && typeOf(node.action) !== "custom") external.add(id + "\0action");
    let scopesAfter = [s];
    for (const c2 of customFields(node).reverse()) {
      if (c2.kind === "action" ? !action : !reco) continue;
      scopesAfter = [...new Set(scopesAfter.flatMap((x) => resolveCustom(x, id, c2, state)))];
    }
    if (mode === "task") for (const x of scopesAfter) outgoing(x, id, state);
  }
  for (const key of waiters.keys())
    if (!anchors.has(key)) {
      for (const [, , , state, channel] of waiters.get(key))
        if (channel === "next") state.missingAnchor = true;
      addIssue("未解析锚点 " + key);
    }
  const parents = /* @__PURE__ */ new Map(), productive = new Set(work), todo = [...work];
  for (const [a2, edges] of flow)
    for (const b2 of edges) {
      if (!parents.has(b2)) parents.set(b2, []);
      parents.get(b2).push(a2);
    }
  for (let i2 = 0; i2 < todo.length; i2++)
    for (const parent of parents.get(todo[i2]) ?? []) {
      if (!productive.has(parent)) {
        todo.push(parent);
        productive.add(parent);
      }
    }
  const pipelineEvidence = [];
  for (const [id, edges] of flow) {
    const targets = [...edges].filter((x) => productive.has(x));
    if (targets.length > 1 || work.has(id) && targets.length)
      pipelineEvidence.push({ from: id, to: targets });
  }
  const choices = [...relations.values()].filter((r) => r.candidateChoice).map((r) => ({ from: r.pipelineNode, to: r.candidateChoice, via: "parameter" }));
  pipelineEvidence.push(...choices);
  const agentEvidence = [...reasons], p = pipelineEvidence.length > 0, a = agentEvidence.length > 0;
  const partial = !!(diagnostics.size || issues.length);
  const b = builtin.size, c = external.size + direct.size;
  const classification = p && a ? "joint" : partial ? "unknown" : p ? "pipeline" : a ? "agent" : b + c ? "single" : "unknown";
  const decisions = new Map(pipelineEvidence.map((e) => [e.from, e]));
  const firstDecision = entryDecision(
    entry.entry,
    decisions,
    flow,
    productive,
    work,
    relations.values(),
    (id) => info2(initial, id)
  );
  const additionalNames = [...reached].filter((x) => !baseline.has(x));
  const task2 = {
    name: entry.name,
    entry: entry.entry,
    classification,
    firstDecision,
    mainFlow: mainFlow(startState, { issues, diagnostics, builtin: b, external: c }),
    callback: callbacks.size ? "confirmed" : partial ? "unresolved" : "none",
    callbackModes: {},
    callbackTargets: [...callbacks],
    pipelineEvidence: pipelineEvidence.slice(0, 4),
    pipelineDecisions: pipelineEvidence.length,
    agentEvidence,
    builtin: b,
    custom: external.size,
    direct: direct.size,
    builtinShare: ratio(b, b + c),
    partial,
    reachableNames: [...reached],
    additionalNames,
    additionalCount: additionalNames.length,
    baseReachable: base?.reachable ?? null,
    relationships: [...relations.values()],
    diagnostics: [...diagnostics],
    profileIssues: issues
  };
  env.aggregate?.addTask(entry.taskId, env.profileIds, task2, {
    builtin,
    external,
    direct,
    baseline,
    pipelineEvidence
  });
  return task2;
}
function createBridgeAggregate() {
  const tasks = /* @__PURE__ */ new Map(), registrations = /* @__PURE__ */ new Set(), registrationCoverage = /* @__PURE__ */ new Map(), dynamicSites = /* @__PURE__ */ new Map();
  return {
    addTask(id, ids, task2, evidence3) {
      if (!Number.isInteger(id)) throw new Error("Missing PI task ID for " + task2.name);
      if (!tasks.has(id)) tasks.set(id, createTaskAggregate(task2.name, task2.entry));
      tasks.get(id).add(ids, task2, evidence3);
    },
    addCoverage(regs, coverage2, sites) {
      for (const r of regs) registrations.add(JSON.stringify([r.kind, r.name, r.file, r.line]));
      for (const [key, ok] of coverage2) record(registrationCoverage, key, ok);
      for (const [key, ok] of sites) record(dynamicSites, key, ok);
    },
    finish() {
      const rows = [...tasks.keys()].sort((a, b) => a - b).map((id) => tasks.get(id).finish());
      return summarizeBridge(rows, registrations.size, registrationCoverage, dynamicSites);
    }
  };
}
function analyzeAgentBridge({
  nodes,
  entries,
  registrations = [],
  definitions: definitions2 = /* @__PURE__ */ new Map(),
  baseGraph,
  aggregate,
  profileIds
}) {
  const regMap = /* @__PURE__ */ new Map(), registrationCoverage = /* @__PURE__ */ new Map(), dynamicSites = /* @__PURE__ */ new Map();
  for (const reg of registrations) {
    if (!reg.name || !reg.kind || typeof reg.resolve !== "function") continue;
    const key = reg.kind + "\0" + reg.name;
    if (!regMap.has(key)) regMap.set(key, []);
    regMap.get(key).push(reg);
  }
  const env = {
    aggregate,
    profileIds,
    nodes,
    definitions: definitions2,
    registrations: regMap,
    registrationCoverage,
    dynamicSites,
    cache: /* @__PURE__ */ new Map(),
    names: new Set(Object.keys(nodes))
  };
  const tasks = entries.map((e, i2) => trace2(e, baseGraph?.tasks?.[i2], env));
  aggregate?.addCoverage(registrations, registrationCoverage, dynamicSites);
  return summarizeBridge(tasks, registrations.length, registrationCoverage, dynamicSites);
}
function summarizeBridge(tasks, registrationCount, registrationCoverage, dynamicSites) {
  const kinds = { pipeline: 0, joint: 0, agent: 0, single: 0, unknown: 0 };
  const firstDecisions = { ...kinds };
  const callbacks = { confirmed: 0, none: 0, unresolved: 0 };
  const total = tasks.length;
  for (const t of tasks) {
    kinds[t.classification]++;
    firstDecisions[t.firstDecision.owner]++;
    callbacks[t.callback]++;
  }
  const operationMix = { builtinOnly: 0, mixed: 0, externalOnly: 0, unknown: 0 };
  for (const t of tasks) {
    const external = t.custom + t.direct;
    t.operationMix = t.builtin ? external ? "mixed" : t.partial ? "unknown" : "builtinOnly" : external ? "externalOnly" : "unknown";
    operationMix[t.operationMix]++;
  }
  const routeSites = /* @__PURE__ */ new Map();
  for (const t of tasks) {
    const seen = /* @__PURE__ */ new Set();
    for (const rel of t.relationships)
      for (const e of rel.effects) {
        if (["override", "next", "anchor"].includes(e.op))
          record(routeSites, JSON.stringify([e.file, e.line, e.op]), e.status === "mutation");
        if (e.status !== "resolved" && e.status !== "routed") continue;
        if (t.profileIds) {
          const key = JSON.stringify([rel.pipelineNode, rel.kind, rel.name, e]);
          if (seen.has(key)) continue;
          seen.add(key);
        }
        const mode = e.op === "postTask" ? "task" : e.op;
        t.callbackModes[mode] = (t.callbackModes[mode] ?? 0) + 1;
      }
  }
  const scores = tasks.filter((t) => t.builtinShare !== null);
  const callbackModes = { task: 0, recognition: 0, action: 0 };
  for (const t of tasks)
    for (const mode of Object.keys(callbackModes)) if (t.callbackModes[mode]) callbackModes[mode]++;
  return {
    kinds,
    firstDecisions,
    mainFlows: summarizeFlows(tasks),
    operationMix,
    callbacks,
    callbackModes,
    total,
    independentShare: ratio(kinds.pipeline, total),
    participationShare: ratio(kinds.pipeline + kinds.joint, total),
    builtinShare: ratio(
      scores.reduce((sum, t) => sum + t.builtinShare, 0),
      scores.length
    ),
    assessed: scores.length,
    partial: tasks.filter((t) => t.partial).length,
    coverage: {
      tasks: measure(total - kinds.unknown, total),
      registrations: countResolved(registrationCoverage),
      dynamicSites: countResolved(dynamicSites),
      mutationSites: countResolved(routeSites)
    },
    relationshipCount: tasks.reduce((sum, t) => sum + t.relationships.length, 0),
    registrations: registrationCount,
    tasks
  };
}

// src/project.js
var interfaces = ["interface.json", "interface.jsonc", "assets/interface.json", "assets/interface.jsonc"];
var isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var list4 = (value) => Array.isArray(value) ? value : value == null ? [] : [value];
function relative(dir, value) {
  if (typeof value !== "string" || !value) throw new Error("Empty or invalid project path");
  const path = value.replaceAll("\\", "/").replace(/^\{PROJECT_DIR\}(?=\/|$)/, ".");
  const result = import_node_path3.posix.join(dir, path);
  if (/^([a-z]:|\/)/i.test(path) || /^(\.\.\/|\.\.$)/.test(result) || result.includes("\0")) {
    throw new Error("Path outside project: " + value);
  }
  return result.replace(/\/$/, "");
}
function inventory(root) {
  const files = [];
  const git = (...args3) => (0, import_node_child_process.execFileSync)("git", ["-C", root, ...args3], {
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
          directory(import_node_path3.posix.dirname(path)) && !!(0, import_node_fs2.lstatSync)((0, import_node_path3.join)(root, path), { throwIfNoEntry: false })?.isDirectory()
        );
      }
      return safe.get(path);
    };
    const safe = /* @__PURE__ */ new Map([[".", true]]);
    for (const path of git("ls-files", "--cached", "-z", "--", ".").split("\0")) {
      if (!path || !directory(import_node_path3.posix.dirname(path))) continue;
      const stat = (0, import_node_fs2.lstatSync)((0, import_node_path3.join)(root, path), { throwIfNoEntry: false });
      if (stat?.isFile()) files.push({ path, bytes: stat.size });
    }
  } else {
    let walk = function(dir) {
      for (const entry of (0, import_node_fs2.readdirSync)((0, import_node_path3.join)(root, dir), { withFileTypes: true })) {
        const path = import_node_path3.posix.join(dir, entry.name);
        if (entry.isDirectory() && !/^(\..*|node_modules|venv|__pycache__)$/i.test(entry.name)) {
          walk(path);
        } else if (entry.isFile()) {
          files.push({ path, bytes: (0, import_node_fs2.lstatSync)((0, import_node_path3.join)(root, path)).size });
        }
      }
    };
    walk(".");
  }
  return { files, tracked };
}
function readObject(root, names, path) {
  if (!names.has(path)) throw new Error("File not found in project inventory: " + path);
  const content = (0, import_node_fs2.readFileSync)((0, import_node_path3.join)(root, path), "utf8").replace(/^\uFEFF/, "");
  const errors = [];
  const result = parse2(content, errors, { allowTrailingComma: true });
  if (errors.length) {
    const { offset, error } = errors[0];
    throw new Error(
      path + ":" + content.slice(0, offset).split("\n").length + " " + printParseErrorCode(error)
    );
  }
  if (!isObject(result)) throw new Error("Expected a JSON object in " + path);
  return result;
}
function selectProfiles(pi, options) {
  const select = (items, name2, label) => {
    if (!name2) return items;
    const matches = items.filter((item) => item.name === name2);
    if (!matches.length)
      throw new Error(
        "Unknown " + label + ' "' + name2 + '". Choices: ' + items.map((x) => x.name).join(", ")
      );
    return matches;
  };
  const resources = select(list4(pi.resource), options.resource, "resource");
  const controllers = select(list4(pi.controller), options.controller, "controller");
  const profiles = [];
  for (const resource of resources.length ? resources : [{}]) {
    for (const controller of controllers.length ? controllers : [{}]) {
      if (permitted(resource.controller, controller.name)) profiles.push({ resource, controller });
    }
  }
  if (!profiles.length) throw new Error("No compatible resource and controller pair");
  return profiles;
}
function pipelineDirs(paths, dir) {
  return paths.map((path) => import_node_path3.posix.join(relative(dir, path), "pipeline"));
}
function loadNodes(files, roots, read, names) {
  const nodes = /* @__PURE__ */ Object.create(null);
  const definitions2 = /* @__PURE__ */ new Map();
  const loadedFiles = /* @__PURE__ */ new Set();
  let defaults = {};
  const defaultFiles = [];
  for (const root of roots) {
    const seen = /* @__PURE__ */ new Set();
    for (const ext of ["json", "jsonc"]) {
      const path = import_node_path3.posix.join(import_node_path3.posix.dirname(root), "default_pipeline." + ext);
      if (names.has(path)) {
        defaults = mergeDefaults(defaults, read(path));
        defaultFiles.push(path);
      }
    }
    for (const path of files) {
      if (root !== "." && !path.startsWith(root + "/")) continue;
      loadedFiles.add(path);
      for (const [name2, node] of Object.entries(read(path))) {
        if (name2.startsWith("$")) continue;
        if (!isObject(node)) throw new Error("Invalid node " + name2 + " in " + path);
        if (seen.has(name2)) throw new Error("Duplicate node in one resource layer: " + name2 + " in " + path);
        seen.add(name2);
        nodes[name2] = Object.hasOwn(nodes, name2) ? applyOverride(nodes[name2], node) : applyDefaults(node, defaults);
        if (!definitions2.has(name2)) definitions2.set(name2, []);
        definitions2.get(name2).push(path);
      }
    }
  }
  return { nodes, definitions: definitions2, loadedFiles, defaultFiles };
}
function agentHost(controller) {
  if (/^Win32/i.test(controller.type)) return "windows";
  if (/^MacOS/i.test(controller.type)) return "darwin";
  if (/^Linux/i.test(controller.type)) return "linux";
  return null;
}
function prepareProject(project, options) {
  const root = (0, import_node_fs2.realpathSync)(project);
  const { files, tracked } = inventory(root);
  const names = new Set(files.map((file) => file.path));
  const objects = /* @__PURE__ */ new Map();
  const read = (path) => {
    if (!objects.has(path)) objects.set(path, readObject(root, names, path));
    return objects.get(path);
  };
  const warnings = [];
  const interfacePath = options.interface ? relative(".", options.interface) : interfaces.find((path) => names.has(path));
  const pi = interfacePath ? read(interfacePath) : {};
  const dir = interfacePath ? import_node_path3.posix.dirname(interfacePath) : ".";
  const pairs = selectProfiles(pi, options);
  const bases = pipelineDirs(
    list4(pi.resource).flatMap((r) => list4(r.path)),
    dir
  );
  const overlays = pipelineDirs(
    list4(pi.controller).flatMap((c) => list4(c.attach_resource_path)),
    dir
  );
  const sources = measureSources(files, { ...options, resourceDirs: [...bases, ...overlays] });
  if (!sources.pipelineFiles.length && !interfacePath) {
    throw new Error(
      "No Pipeline files or interface found. Check the project root, tracked files or --interface / --pipeline-root."
    );
  }
  const explicit = options.pipelineRoots?.map((path) => relative(".", path));
  const discovered = /* @__PURE__ */ new Set();
  if (!explicit && !bases.length) {
    for (const path of sources.pipelineFiles) {
      const root2 = path.match(/^(.*?\bpipeline)\//i)?.[1] ?? import_node_path3.posix.dirname(path);
      if (!overlays.includes(root2)) discovered.add(root2);
    }
  }
  const profiles = pairs.flatMap(({ resource, controller }) => {
    const pair = { resource, controller, host: agentHost(controller) };
    if (explicit) return [{ ...pair, layers: explicit }];
    const extra = pipelineDirs(list4(controller.attach_resource_path), dir);
    if (discovered.size > 1)
      return [...discovered].map((inferredRoot) => ({
        ...pair,
        inferredRoot,
        layers: [inferredRoot, ...extra]
      }));
    return [{ ...pair, layers: [...pipelineDirs(list4(resource.path), dir), ...discovered, ...extra] }];
  });
  if (profiles.some((p) => p.inferredRoot))
    warnings.push("没有资源加载顺序，已分别分析各 Pipeline 目录。可按顺序指定 --pipeline-root 叠加。");
  const fragments = interfacePath ? [
    { path: interfacePath, data: pi },
    ...list4(pi.import).map((item) => {
      const path = relative(dir, item);
      return { path, data: read(path) };
    })
  ] : [];
  const profile2 = {
    interface: interfacePath ?? null,
    filters: { resource: options.resource || null, controller: options.controller || null },
    combinations: profiles.map(({ resource, controller, layers, inferredRoot }) => ({
      resource: resource.name ?? null,
      controller: controller.name ?? null,
      ...inferredRoot && { inferredRoot },
      layers
    })),
    inventory: tracked ? "git" : "directory"
  };
  return { root, pi, profile: profile2, profiles, fragments, sources, warnings, read, names };
}
function resolveGroups(input2, ids, stack, withAgents) {
  const { pi, fragments, profiles, profile: profile2 } = input2;
  const groups = /* @__PURE__ */ new Map();
  for (const id of ids) {
    const { resource, controller, host } = profiles[id];
    const { entries, totalTasks } = resolveTasks({
      pi,
      fragments,
      resource,
      controller,
      nodes: stack.nodes
    });
    profile2.totalTasks = totalTasks;
    const combo = profile2.combinations[id];
    combo.loadedFiles = stack.loadedFiles.size;
    combo.defaultFiles = stack.defaultFiles;
    combo.taskCount = entries.length;
    if (withAgents) combo.agentHost = host;
    const key = ids.length === 1 ? "" : JSON.stringify([withAgents && host, entries]);
    if (!groups.has(key)) groups.set(key, { entries, host, profileIds: [] });
    groups.get(key).profileIds.push(id);
  }
  return groups.values();
}
function analyzeProject(input2, agents) {
  const { root, pi, profile: profile2, profiles, sources, warnings, read, names } = input2;
  const { combinations } = profile2;
  const multiple = profiles.length > 1;
  const graphAggregate = multiple ? createGraphAggregate() : null;
  const bridgeAggregate = multiple && agents ? createBridgeAggregate() : null;
  const loaded = /* @__PURE__ */ new Set();
  const metadata2 = [];
  const unresolved = /* @__PURE__ */ new Set();
  let graph, agentBridge;
  const stacks = Map.groupBy(profiles.keys(), (i2) => JSON.stringify(profiles[i2].layers));
  for (const ids of stacks.values()) {
    const stack = loadNodes(sources.pipelineFiles, profiles[ids[0]].layers, read, names);
    const { nodes, definitions: definitions2 } = stack;
    for (const path of stack.loadedFiles) loaded.add(path);
    for (const { entries, host, profileIds } of resolveGroups(input2, ids, stack, !!agents)) {
      graph = analyzeGraph(nodes, entries, graphAggregate);
      for (const [i2, entry] of entries.entries()) {
        const info2 = metadata2[entry.taskId] ??= { file: entry.path, profileIds: [] };
        info2.profileIds.push(...profileIds);
        if (entry.profileIssues.length) unresolved.add(entry.taskId);
        for (const kind of ["builtin", "custom"]) {
          const example = graph.tasks[i2][kind + "Example"];
          if (example && !info2[kind + "Files"]) {
            info2[kind + "Files"] = [
              ...definitions2.get(example) ?? [],
              ...entry.overrideSources[example] ?? []
            ];
          }
        }
      }
      if (agents) {
        agentBridge = analyzeAgentBridge({
          nodes,
          entries,
          definitions: definitions2,
          baseGraph: graph,
          registrations: agents.byHost.get(host),
          aggregate: bridgeAggregate,
          profileIds
        });
      }
    }
  }
  if (graphAggregate) graph = graphAggregate.finish();
  if (bridgeAggregate) agentBridge = bridgeAggregate.finish();
  for (const key of agents ? ["resource", "controller", "agentHost"] : ["resource", "controller"]) {
    const values2 = new Set(combinations.map((c) => c[key]));
    profile2[key] = values2.size === 1 ? combinations[0][key] : null;
  }
  profile2.layers = stacks.size === 1 ? combinations[0].layers : [];
  profile2.loadedFiles = loaded.size;
  profile2.defaultFiles = [...new Set(combinations.flatMap((c) => c.defaultFiles))];
  const details = metadata2.filter(Boolean);
  const kinds = { builtin: 0, mixed: 0, delegated: 0, unknown: 0 };
  for (const [index, task2] of graph.tasks.entries()) {
    kinds[task2.kind]++;
    task2.builtinShare = task2.kind === "unknown" ? null : task2.builtin / (task2.builtin + task2.custom);
    const info2 = details[index];
    task2.file = info2.file;
    task2.builtinFiles = info2.builtinFiles ?? [];
    task2.customFiles = info2.customFiles ?? [];
    if (multiple) task2.profileIds = info2.profileIds.sort((a, b) => a - b);
  }
  const assessed = graph.tasks.length - kinds.unknown;
  const builtinShare = assessed ? graph.tasks.reduce((sum, task2) => sum + (task2.builtinShare ?? 0), 0) / assessed : null;
  warnProfileIssues(warnings, unresolved.size);
  const empty2 = combinations.filter((c) => !c.loadedFiles).length;
  if (empty2) warnings.push(empty2 + " 组配置未找到 Pipeline 文件，请检查构建步骤、资源目录与排除规则。");
  if (!graph.tasks.length) warnings.push("未找到可用任务入口，无法评估可达节点。");
  if (kinds.unknown) warnings.push(kinds.unknown + " 个任务在资源图中证据不足或引用不完整，参见资源图明细。");
  if (!sources.agentFiles.length && (list4(pi.agent).length || graph.customNodeCount > 0)) {
    sources.pipelineShare = null;
    warnings.push(
      "检测到 Agent 声明或外部调用，但未定位到 Agent 源码。请检查 --agent-root，源码占比暂不显示。"
    );
  }
  if (agents) {
    agentBridge.parse = agents.parse;
    const { partial, unsupported, skipped } = agents.parse;
    if (partial.length || unsupported.length || skipped.length)
      warnings.push(
        "Agent 语法树含错误的文件 " + partial.length + " 份，语言未支持 " + unsupported.length + " 份，跳过 " + skipped.length + " 份。详见 agentBridge.parse。"
      );
  }
  return {
    schemaVersion: 2,
    project: String(pi.name || (0, import_node_path3.basename)(root)),
    profile: profile2,
    sources,
    graph,
    kinds,
    assessed,
    builtinShare,
    warnings,
    ...agentBridge && { agentBridge }
  };
}
async function inspectProjectWithAgents(project = ".", options = {}) {
  const input2 = prepareProject(project, options);
  function* agentFiles() {
    for (const path of input2.sources.agentFiles) {
      yield { path, source: (0, import_node_fs2.readFileSync)((0, import_node_path3.join)(input2.root, path), "utf8") };
    }
  }
  const hosts = new Set(input2.profiles.map((p) => p.host));
  const go = new Map([...hosts].map((host) => [host, createGoIndex(host)]));
  const cpp = createCppIndex();
  const scripts = createScriptIndex();
  const parse4 = await parseFiles(agentFiles(), (hit) => {
    if (hit.language === "go") for (const index of go.values()) index.visit(hit);
    else if (hit.language === "cpp") cpp.visit(hit);
    else scripts.visit(hit);
  });
  const common = [...cpp.finish(), ...scripts.finish()];
  const byHost = new Map([...go].map(([host, index]) => [host, [...index.finish(), ...common]]));
  return analyzeProject(input2, { byHost, parse: parse4 });
}

// src/output.js
var import_node_fs3 = require("node:fs");
var import_node_path4 = require("node:path");

// src/language-icons.js
var languageIcons = {
  "C++": "M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",
  C: "M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z",
  "C#": "M12 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zM9.426 7.12a5.55 5.55 0 011.985.38v1.181a4.5 4.5 0 00-2.25-.566 3.439 3.439 0 00-2.625 1.087 4.099 4.099 0 00-1.012 2.906 3.9 3.9 0 00.945 2.754 3.217 3.217 0 002.482 1.023 4.657 4.657 0 002.464-.634l-.004 1.08a5.543 5.543 0 01-2.625.555 4.211 4.211 0 01-3.228-1.297 4.793 4.793 0 01-1.212-3.409 5.021 5.021 0 011.365-3.663 4.631 4.631 0 013.473-1.392 5.55 5.55 0 01.12-.004 5.55 5.55 0 01.122 0zm5.863.155h.836l-.555 2.652h1.661l.567-2.652h.81l-.555 2.652 1.732-.004-.15.697H17.91l-.412 1.98h1.852l-.176.698h-1.816l-.58 2.625h-.83l.567-2.625h-1.65l-.555 2.625h-.81l.555-2.625h-1.74l.131-.698h1.748l.401-1.976h-1.826l.138-.697h1.826zm.142 3.345L15 12.6h1.673l.423-1.98z",
  Go: "M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z",
  // https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white
  Python: "M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088",
  JavaScript: "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",
  TypeScript: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",
  Rust: "M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z",
  Java: "M8.851 18.56s-.917.534.653.714c1.902.218 2.874.187 4.969-.211 0 0 .552.346 1.321.646-4.699 2.013-10.633-.118-6.943-1.149M8.276 15.933s-1.028.761.542.924c2.032.209 3.636.227 6.413-.308 0 0 .384.389.987.602-5.679 1.661-12.007.13-7.942-1.218M13.116 11.475c1.158 1.333-.304 2.533-.304 2.533s2.939-1.518 1.589-3.418c-1.261-1.772-2.228-2.652 3.007-5.688 0-.001-8.216 2.051-4.292 6.573M19.33 20.504s.679.559-.747.991c-2.712.822-11.288 1.069-13.669.033-.856-.373.75-.89 1.254-.998.527-.114.828-.093.828-.093-.953-.671-6.156 1.317-2.643 1.887 9.58 1.553 17.462-.7 14.977-1.82M9.292 13.21s-4.362 1.036-1.544 1.412c1.189.159 3.561.123 5.77-.062 1.806-.152 3.618-.477 3.618-.477s-.637.272-1.098.587c-4.429 1.165-12.986.623-10.522-.568 2.082-1.006 3.776-.892 3.776-.892M17.116 17.584c4.503-2.34 2.421-4.589.968-4.285-.355.074-.515.138-.515.138s.132-.207.385-.297c2.875-1.011 5.086 2.981-.928 4.562 0-.001.07-.062.09-.118M14.401 0s2.494 2.494-2.365 6.33c-3.896 3.077-.888 4.832-.001 6.836-2.274-2.053-3.943-3.858-2.824-5.539 1.644-2.469 6.197-3.665 5.19-7.627M9.734 23.924c4.322.277 10.959-.153 11.116-2.198 0 0-.302.775-3.572 1.391-3.688.694-8.239.613-10.937.168 0-.001.553.457 3.393.639",
  Kotlin: "M24 24H0V0h24L12 12Z",
  Lua: "M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z",
  Swift: "M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z",
  Dart: "M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z"
};
var pipelineIcon = "M15.014 3.713a18.383 18.383 0 0 0-1.626.084c-.816.082-1.714.245-2.53.408l.57 6.368.246 1.96.654 6.857 1.55-.083 1.796-.162v-.082l-.408-4.081v-.573a19.201 19.201 0 0 0 2.04-.408 10.164 10.164 0 0 0 1.633-.816 5.257 5.257 0 0 0 1.714-2.041 6.53 6.53 0 0 0 .409-2.774 4.751 4.751 0 0 0-2.858-4.082 7.347 7.347 0 0 0-2.694-.572 18.383 18.383 0 0 0-.496-.003zm-10.775.98a18.383 18.383 0 0 0-1.626.085A14.026 14.026 0 0 0 0 5.105l.572 6.366.163 1.96.654 6.857 1.551-.082 1.795-.164-.327-4.081v-.571a19.197 19.197 0 0 0 2.041-.408 10.164 10.164 0 0 0 1.633-.817 5.257 5.257 0 0 0 1.714-2.04 5.967 5.967 0 0 0 .408-2.695A4.653 4.653 0 0 0 7.43 5.267a7.347 7.347 0 0 0-2.695-.57 18.383 18.383 0 0 0-.496-.004zM15.1 6.731a1.233 1.233 0 0 1 .085.006 3.265 3.265 0 0 1 1.468.325 2.065 2.065 0 0 1 1.062 1.633 2.596 2.596 0 0 1-.164 1.143 1.861 1.861 0 0 1-.571.817 2.449 2.449 0 0 1-1.306.572 1.78 1.78 0 0 1-.653.081l-.409-4.49a1.233 1.233 0 0 1 .488-.087zm-10.942.98a1.233 1.233 0 0 1 .17.005 3.265 3.265 0 0 1 1.47.327 2.065 2.065 0 0 1 1.06 1.633 4.947 4.947 0 0 1-.163 1.143 1.861 1.861 0 0 1-.573.816 2.449 2.449 0 0 1-1.305.57 1.78 1.78 0 0 1-.653.082l-.408-4.49a1.233 1.233 0 0 1 .402-.086zm17.801 7.27A2.04 2.04 0 1 0 24 17.023a2.04 2.04 0 0 0-2.04-2.04z";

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
var combinationName = (c) => [c.resource, c.inferredRoot, c.controller].filter(Boolean).join(" / ") || "默认目录";
function profile(r) {
  const { filters, combinations } = r.profile;
  if (!combinations || !filters) return combinationName(r.profile);
  const n = combinations.length;
  if (filters.resource && filters.controller) return combinationName(filters);
  if (filters.resource) return `资源 ${filters.resource} · 全部兼容控制器（${n} 组）`;
  if (filters.controller) return `控制器 ${filters.controller} · 全部兼容资源（${n} 组）`;
  if (combinations[0]?.inferredRoot) return `全部推断目录 · ${n} 组`;
  if (n === 1 && !combinations[0].resource && !combinations[0].controller) return "默认目录";
  return `全部兼容组合 · ${n} 组`;
}
var scopeNote = "各组合分别分析，共用任务只计一次。纯 Pipeline 和 Pipeline 主导合并为 Pipeline 主导，Agent 侧同理。其他主流程分歧列为待确认。";
var scopeIds = (ids) => "组合 " + ids.map((id) => id + 1).join("、");
function evidenceScope(task2, record2) {
  return record2.profileIds?.length < task2.profileIds?.length ? " · " + scopeIds(record2.profileIds) : "";
}
function taskScope(r, t, short = false) {
  if (!t.profileIds) return "";
  const n = r.profile.combinations.length;
  if (t.profileIds.length === n) return "全部组合";
  return short ? `适用 ${t.profileIds.length}/${n} 组` : scopeIds(t.profileIds);
}
function scopeLines(r) {
  const combos = r.profile.combinations ?? [];
  const lines3 = ["分析范围　" + md(profile(r)), ""];
  if (combos.length > 1)
    lines3.push(
      "<details><summary>查看组合及任务数</summary>",
      "",
      ...combos.map((c, i2) => `${i2 + 1}. ${md(combinationName(c))} · ${c.taskCount} 个任务`),
      "",
      scopeNote,
      "",
      "</details>",
      ""
    );
  else if (combos.length && profile(r) !== combinationName(combos[0]))
    lines3[0] += "（" + md(combinationName(combos[0])) + "）";
  return lines3;
}
var coverage = (r) => r.assessed + "/" + r.graph.tasks.length;
var classes = {
  pipeline: ["Pipeline 独立", "#007d71"],
  joint: ["共同编排", "#4869b6"],
  agent: ["Agent 编排", "#b85624"],
  single: ["单步", "#8462a1"],
  unknown: ["待确认", "#8a9bac"]
};
var entryLabels = {
  pipeline: "Pipeline",
  agent: "Agent",
  joint: "双方",
  single: "单步",
  unknown: "待确认"
};
var callbackLabels = { confirmed: "已定位回调", unresolved: "回调待确认", none: "未见回调" };
function variantText(v) {
  return [
    scopeIds(v.profileIds),
    labels[v.kind],
    "全路径 " + classes[v.classification][0],
    "入口 " + entryLabels[v.firstDecision],
    callbackLabels[v.callback],
    "内置占比 " + percent(v.builtinShare)
  ].join(" · ");
}
var operationLabels = {
  task: "子任务",
  postTask: "投递任务",
  recognition: "识别",
  action: "动作",
  next: "修改后继",
  override: "覆盖",
  anchor: "锚点",
  directAction: "直接动作",
  directRecognition: "直接识别",
  controller: "控制器",
  notify: "通知"
};
var fractions = (x) => x.total ? x.resolved + "/" + x.total : "—";
var overview = (b, { includePartial = true } = {}) => b ? [
  "主要由 Pipeline 实现 " + percent(b.mainFlows.share) + "（" + b.mainFlows.pipeline + "/" + b.total + "）" + (b.mainFlows.counts.unknown ? " · 将待确认全部计入时上限 " + percent(b.mainFlows.upper) : "") + " · 主要由 Agent 实现 " + percent(b.mainFlows.agentShare),
  Object.entries(labels).map(([k, label]) => label + " " + b.mainFlows.counts[k]).join("  ·  "),
  "Agent 调回 Pipeline 的任务 " + b.callbacks.confirmed + "/" + b.total + "  ·  未见 " + b.callbacks.none + "  ·  未能确认 " + b.callbacks.unresolved,
  "只见内置操作 " + b.operationMix.builtinOnly + "  ·  内置和外部都有 " + b.operationMix.mixed + "  ·  只见外部操作 " + b.operationMix.externalOnly + "  ·  证据不足 " + b.operationMix.unknown,
  "识别和动作中使用内置能力的比例 " + percent(b.builtinShare) + "（按 " + b.assessed + " 个任务等权平均）",
  "注册匹配 " + fractions(b.coverage.registrations) + "  ·  动态调用点解析 " + fractions(b.coverage.dynamicSites) + "  ·  改图参数解析 " + fractions(b.coverage.mutationSites) + (includePartial ? `  ·  信息不全 ${b.partial} 个任务` : "")
] : [];
function bridgeReport(b, r) {
  if (!b) return [];
  const lines3 = [
    "### 自动化任务是怎么实现的？",
    "",
    "**" + overview(b)[0] + "**",
    "",
    "| " + Object.values(labels).join(" | ") + " |",
    "| ---: | ---: | ---: | ---: | ---: | ---: |",
    "| " + Object.keys(labels).map((k) => b.mainFlows.counts[k]).join(" | ") + " |",
    "",
    "共 " + b.total + " 个任务。纯 Pipeline 和 Pipeline 主导计入分子。混合实现和待确认保留在分母中。仅见单步 " + b.mainFlows.single + " 个。" + (b.mainFlows.counts.unknown ? "上限只考虑待确认项。" : ""),
    "",
    ...overview(b).slice(2).flatMap((v) => [v, ""]),
    "Agent 启动子任务的有 " + b.callbackModes.task + " 个，调用单独识别的有 " + b.callbackModes.recognition + " 个，调用单独动作的有 " + b.callbackModes.action + " 个。可重叠。通知和改配置不计入回调。",
    "",
    "内置比例按每个任务的内置识别和动作数除以内置、外部组件或命令、代码直接操作三类的总数，再对有操作的任务取平均。只统计能找到的操作。",
    "",
    "### 任务明细与回调",
    "",
    "| 任务 | 主流程 | Agent 调回了什么 | 新增节点 | 内置 / 外部 / 直接 | 内置占比 | 未决项 |",
    "| --- | --- | --- | ---: | ---: | ---: | ---: |",
    ...b.tasks.map((t) => {
      const scope = taskScope(r, t, true);
      return "| " + [
        md(t.name) + (scope ? "<br><small>" + md(scope) + "</small>" : ""),
        labels[t.mainFlow.kind] + (t.variants?.length > 1 ? "（组合有差异）" : ""),
        callbackText(t),
        t.additionalCount,
        [t.builtin, t.custom, t.direct].join(" / "),
        percent(t.builtinShare),
        t.diagnostics.length + t.profileIssues.length
      ].join(" | ") + " |";
    }),
    "",
    "新增节点按任务比较展开前后的可达节点集合。各组合的能力去重后计算内置占比，未决项可能影响结果。",
    "",
    "<details><summary>全路径统计和逐任务证据</summary>",
    "",
    "沿所有可达路径，只见 Pipeline 控制且无未决项的有 " + b.kinds.pipeline + "/" + b.total + "（" + percent(b.independentShare) + "），包含双方控制的共 " + (b.kinds.pipeline + b.kinds.joint) + "/" + b.total + "（" + percent(b.participationShare) + "）。公共组件可能影响多项任务。",
    "",
    ""
  ];
  for (const t of b.tasks) {
    const scope = taskScope(r, t);
    lines3.push("#### " + md(t.name) + " · " + md(t.entry) + (scope ? " · " + md(scope) : ""), "");
    if (t.variants?.length > 1) for (const v of t.variants) lines3.push("- " + md(variantText(v)));
    lines3.push("- 主流程　" + md(t.mainFlow.explanation));
    for (const x of t.mainFlow.calls.slice(0, 3))
      lines3.push(
        "- " + md(x.from) + " → " + md(x.component) + " → " + md(x.target) + (x.resume ? " → 返回 " + md(x.component) : "（异步投递）") + md(evidenceScope(t, x))
      );
    lines3.push("- 入口　" + md(t.firstDecision.explanation), "- 全路径　" + classes[t.classification][0]);
    if (t.classification === "unknown" && !t.partial && !(t.variants?.length > 1))
      lines3.push("- 尚无足够的有效操作或编排证据。");
    if (t.pipelineEvidence.length)
      lines3.push(
        "- Pipeline 跳转样例　" + t.pipelineEvidence.slice(0, 2).map((e) => md(e.from) + " → " + e.to.slice(0, 4).map(md).join("、") + md(evidenceScope(t, e))).join("　/　")
      );
    if (t.agentEvidence.length)
      lines3.push("- Agent 控制证据　" + t.agentEvidence.slice(0, 6).map(md).join("、"));
    const links = t.relationships.flatMap((r2) => r2.effects.map((e) => ({ r: r2, e })));
    const visible = links.filter(({ e }) => ["resolved", "routed", "notification"].includes(e.status)).sort((x, y) => Number(x.e.status === "notification") - Number(y.e.status === "notification"));
    for (const { r: r2, e } of visible.slice(0, 8)) {
      const suffix = e.candidates ? "（候选 " + e.candidates.length + "，当前可达 " + e.accepted.length + "）" : e.conditional ? "（条件路径）" : "";
      lines3.push(
        "- " + md(r2.pipelineNode) + " → " + md(r2.name) + " → " + (e.status === "notification" ? "通知" : operationLabels[e.op] ?? md(e.op)) + " " + md(e.target) + suffix + " · " + md(e.file) + " L" + e.line + md(evidenceScope(t, r2))
      );
    }
    if (!visible.length && !t.relationships.length && t.classification !== "unknown" && !t.pipelineEvidence.length)
      lines3.push("- 入口 " + md(t.entry) + "，只定位到一个操作步骤。");
    if (!visible.length && t.relationships.length) {
      for (const r2 of t.relationships.slice(0, 3))
        lines3.push(
          "- " + md(r2.pipelineNode) + " → " + md(r2.name ?? "未命名") + (r2.registration ? " · " + md(r2.registration.file) + " L" + r2.registration.line : "") + md(evidenceScope(t, r2))
        );
    }
    for (const item of [...t.profileIssues, ...t.diagnostics].slice(0, 5)) lines3.push("- 未决　" + md(item));
    if (visible.length > 8 || t.diagnostics.length + t.profileIssues.length > 5)
      lines3.push("- 完整证据见 report.json 的 agentBridge.tasks。");
    lines3.push("");
  }
  lines3.push("</details>", "", "### 仅按资源与默认选项统计", "");
  return lines3;
}
function textReport(r, options) {
  const { graph: g, sources: s } = r;
  return [
    clean(r.project) + "  ·  " + clean(profile(r)),
    ...r.profile.combinations?.length > 1 ? ["按 PI 任务去重，共 " + g.tasks.length + " 项。"] : [],
    ...overview(r.agentBridge, options),
    "资源图任务平均内置占比  " + percent(r.builtinShare) + "  ·  可判定 " + coverage(r),
    Object.entries(categories).map(([k, [label]]) => label + " " + r.kinds[k]).join("  ·  "),
    "可达节点  " + qty(g.reachableNodeCount) + "/" + qty(g.nodeCount) + "  ·  内置 " + qty(g.reachableBuiltinCount) + "  ·  外部 " + qty(g.reachableCustomCount) + "  ·  两者兼有 " + qty(g.reachableBothCount),
    "Pipeline 源码占比  " + percent(s.pipelineShare) + "  ·  Pipeline " + qty(s.pipelineBytes) + " B  ·  Agent " + qty(s.agentBytes) + " B",
    ...r.warnings.map((w) => "提示  " + clean(w))
  ].join("\n") + "\n";
}
function markdownReport(r) {
  const { sources: s, graph: g } = r;
  const lines3 = [
    "## " + md(r.project) + " · MaaPipelineStats",
    "",
    ...scopeLines(r),
    ...bridgeReport(r.agentBridge, r),
    "**资源图任务平均内置占比 " + percent(r.builtinShare) + "**　可判定 " + coverage(r) + "　|　**Pipeline 源码占比 " + percent(s.pipelineShare) + "**",
    "",
    "共选入 " + g.tasks.length + " / " + r.profile.totalTasks + " 个任务。静态分析读取了 " + r.profile.loadedFiles + " 份 Pipeline。源码体积统计覆盖所有纳入目录。",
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
    "### 资源图明细",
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
    ...Object.entries(s.languages).sort((a, b) => b[1] - a[1]).map(([name2, n]) => "| " + md(name2) + " | " + qty(n) + " |"),
    "",
    "共 " + s.pipelineFiles.length + " 份 Pipeline 和 " + s.agentFiles.length + " 份 Agent 源文件。包含生成文件、注释与空白。",
    "",
    "<details><summary>查看入口、证据样例和未解析引用</summary>",
    ""
  ];
  for (const task2 of g.tasks) {
    lines3.push(
      "- **" + md(task2.name) + "** → " + md(task2.entry) + "（" + md(task2.file) + "）" + (task2.profileIds ? " · " + md(taskScope(r, task2)) : "")
    );
    for (const [key, label] of [
      ["builtin", "内置"],
      ["custom", "外部"]
    ]) {
      if (task2[key + "Example"])
        lines3.push(
          "  - " + label + "　" + md(task2[key + "Example"]) + "　" + task2[key + "Files"].map(md).join(" → ")
        );
    }
    if (task2.missing.length) lines3.push("  - 未解析　" + task2.missing.map(md).join("、"));
    else if (task2.kind === "unknown") lines3.push("  - 缺少有效操作或含未知的协议类型。");
  }
  lines3.push(
    "",
    "</details>",
    "",
    "仅反映静态可达关系。只展开各组合中可静态解析的默认选项和 Agent 调用，不能据此推断运行耗时、开发工作量或项目质量。",
    ""
  );
  return lines3.join("\n");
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
var flowColors = {
  purePipeline: "#00675e",
  pipelineLed: "#208462",
  mixed: "#4869b6",
  agentLed: "#b85619",
  pureAgent: "#963e49",
  unknown: "#64768a"
};
function distribution(r) {
  const b = r.agentBridge;
  const parts2 = b ? b.mainFlows.counts : r.kinds;
  const total = r.graph.tasks.length;
  const entries = Object.keys(b ? labels : categories).map((key) => {
    const [label, color] = b ? [labels[key], flowColors[key]] : categories[key];
    const count = parts2[key];
    const labelWidth = Array.from(label, (c) => c.charCodeAt(0) > 127 ? 13 : 7).reduce((s, n) => s + n, 0);
    return { label, color, count, labelWidth, countWidth: 16 + 8 * Math.max(2, String(count).length) };
  });
  const gap = 8;
  const spare = (row3) => 696 - row3.reduce((sum, e) => sum + e.labelWidth + e.countWidth + gap, -gap);
  const columns = spare(entries) < 10 * entries.length ? Math.ceil(entries.length / 2) : entries.length;
  let x = 32;
  const bars = entries.map(({ count, color }) => {
    const width = total ? count / total * 696 : 0;
    const bar = `<rect x="${x}" y="236" width="${width}" height="12" fill="${color}"/>`;
    x += width;
    return bar;
  });
  let y = 262;
  for (let i2 = 0; i2 < entries.length; i2 += columns) {
    const row3 = entries.slice(i2, i2 + columns);
    const extra = spare(row3) / row3.length;
    x = 32;
    for (const { label, color, count, labelWidth, countWidth } of row3) {
      const split = Math.round(x + labelWidth + extra) - Math.round(x);
      const w = split + countWidth;
      bars.push(`<g transform="translate(${Math.round(x)} ${y})">
<rect width="${w}" height="24" rx="4" fill="#35495b"/><path fill="${color}" d="M${split} 0h${countWidth - 4}q4 0 4 4v16q0 4-4 4H${split}Z"/>
<text class="tag" x="${split / 2}" y="16.5">${label}</text><text class="tag count" x="${split + countWidth / 2}" y="16.5">${count}</text></g>`);
      x += labelWidth + extra + countWidth + gap;
    }
    y += 32;
  }
  return { svg: bars.join("\n"), bottom: y - gap };
}
var badgeStyles = {
  Pipeline: [43, "#876f69"],
  "C++": [25, "#00599c"],
  C: [7, "#455a73"],
  "C#": [17, "#239120"],
  Go: [15, "#007d9c", "#00add8"],
  Python: [39, "#3776ab"],
  JavaScript: [57, "#f7df1e", "#000"],
  TypeScript: [59, "#8a2be2", "#3178c6"],
  Rust: [25, "#000000"],
  Java: [25, "#ac391c"],
  Kotlin: [31, "#7f52ff"],
  Lua: [19, "#000080"],
  Swift: [27, "#c24024"],
  Dart: [25, "#0175c2"]
};
var badgeScale = 23 / 20;
var badgeShade = '<defs><linearGradient id="badge-shade" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient></defs>';
function technologyBadge(name2) {
  const [length, color, ink = "#fff"] = badgeStyles[name2] ?? [7 * name2.length, "#455a73"];
  const icon = name2 === "Pipeline" ? pipelineIcon : languageIcons[name2];
  const width = length + (icon ? 28 : 10);
  const center = width - 5 - length / 2;
  const light = name2 === "JavaScript";
  const label = xml(name2);
  return {
    width: Math.ceil(width * badgeScale),
    render: (x, y) => `<g transform="translate(${x} ${y})"><g transform="scale(${badgeScale})" class="technology">
<rect width="${width}" height="20" rx="3" fill="${color}"/><rect width="${width}" height="20" rx="3" fill="url(#badge-shade)"/>
${icon ? `<path transform="translate(5 3) scale(.58333333)" fill="${ink}" d="${icon}"/>` : ""}
<text x="${center}" y="15" textLength="${length}" style="fill:${light ? "#ccc" : "#010101"};fill-opacity:.3" aria-hidden="true">${label}</text>
<text x="${center}" y="14" textLength="${length}" style="fill:${light ? "#333" : "#fff"}">${label}</text></g></g>`
  };
}
var pipelineBadge = technologyBadge("Pipeline").render(186, 80);
function languageBadges(sources, hasBridge) {
  const languages2 = Object.entries(sources.languages).filter(([, bytes2]) => bytes2 > 0).sort(([a, x2], [b, y]) => y - x2 || a.localeCompare(b, "en")).map(([name2]) => name2);
  const description = languages2.length ? "Agent 源码语言　" + languages2.join("、") : "未检测到 Agent 源码";
  let x = hasBridge ? 550 : 498;
  const top = hasBridge ? 80 : 158;
  let extra = 0;
  const items = [];
  if (!languages2.length) {
    items.push(`<text x="${hasBridge ? x : 410}" y="${top + 16}" class="small">${description}</text>`);
  } else if (!hasBridge) {
    items.push('<text x="410" y="174" class="small">Agent 源码</text>');
  }
  for (const name2 of languages2) {
    const badge2 = technologyBadge(name2);
    if (x + badge2.width > 728) {
      x = 410;
      extra += 29;
    }
    items.push(badge2.render(x, top + extra));
    x += badge2.width + 6;
  }
  return { svg: items.join("\n"), description, extra };
}
function chart(r) {
  const total = r.graph.tasks.length;
  const b = r.agentBridge;
  const legend = distribution(r);
  const languages2 = languageBadges(r.sources, Boolean(b));
  const height = legend.bottom + languages2.extra + 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${height}" viewBox="0 0 760 ${height}" role="img" aria-labelledby="title desc">
<title id="title">` + xml(r.project) + ' · MaaPipelineStats</title><desc id="desc">' + xml(textReport(r, { includePartial: false }) + languages2.description) + '</desc>\n<style>text{font-family:Inter,"Segoe UI","Microsoft YaHei","Noto Sans CJK SC",sans-serif;fill:#142d41}.label{font-size:15px;font-weight:600}.small{font-size:13px;fill:#52687b}.value{font-size:43px;font-weight:700;letter-spacing:-1px}.tag{fill:white;font-size:13px;font-weight:500;text-anchor:middle}.count{font-weight:700}.technology text{font:400 11px Verdana,Geneva,"DejaVu Sans",sans-serif;text-anchor:middle;text-rendering:geometricPrecision}</style>\n' + badgeShade + `<rect x=".5" y=".5" width="759" height="${height - 1}" rx="16" fill="#fff" stroke="#d3dfe7"/>
<text x="32" y="41" font-size="21" font-weight="700">` + xml(shorten(r.project, 28)) + `</text>
<text x="728" y="40" text-anchor="end" font-size="17" font-weight="600" style="fill:#52687b">MaaPipelineStats</text>
<path d="M32 62H728M380 83V${184 + languages2.extra}" stroke="#e1e8ed"/><g transform="translate(0 ${Math.round(languages2.extra / 2)})"><text x="32" y="97" class="label">` + (b ? "主要由 Pipeline 实现" : "任务平均内置占比") + "</text>" + (b ? pipelineBadge : "") + '<text x="32" y="146" class="value" style="fill:#087e72">' + percent(b ? b.mainFlows.share : r.builtinShare) + '</text>\n<text x="32" y="174" class="small">' + (b ? `${b.mainFlows.pipeline}/${total} 个任务` : "可判定 " + coverage(r) + " 个任务") + '</text></g><text x="410" y="97" class="label">' + (b ? "主要由 Agent 实现" : "Pipeline 源码占比") + "</text>" + languages2.svg + `<text x="410" y="${146 + (b ? languages2.extra : 0)}" class="value">` + (b ? percent(b.mainFlows.agentShare) : percent(r.sources.pipelineShare)) + `</text>
<g transform="translate(0 ${languages2.extra})">` + (b ? `<text x="410" y="174" class="small">${b.mainFlows.agent}/${total} 个任务</text>` : "") + '<text x="32" y="220" class="label">' + (b ? "主流程分布" : "资源图分布") + '</text><text x="728" y="220" class="small" text-anchor="end">' + (b ? "内置操作平均占比 " + percent(b.builtinShare) + " · Pipeline 源码占比 " + percent(r.sources.pipelineShare) : "任务 " + total) + '</text><rect x="32" y="236" width="696" height="12" fill="#e1e8ed"/>\n' + legend.svg + "\n</g></svg>\n";
}
function badge(r) {
  const value = r.agentBridge ? percent(r.agentBridge.mainFlows.share) + " · " + r.agentBridge.mainFlows.pipeline + "/" + r.agentBridge.total : percent(r.builtinShare) + " · " + coverage(r);
  const width = 20 + value.length * 7;
  const description = r.agentBridge ? "主要由 Pipeline 实现的任务占比 " : "资源图内置占比和可判定任务数 ";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (width + 113) + '" height="22" role="img" aria-label="' + description + value + '"><title>' + description + value + '</title><rect width="115" height="22" fill="#243e50"/><rect x="113" width="' + width + '" height="22" fill="' + ((r.agentBridge ? r.agentBridge.coverage.tasks.resolved : r.assessed) ? "#087e72" : "#64748b") + '"/><g fill="white" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle"><text x="56.5" y="15">' + (r.agentBridge ? "Pipeline-led" : "Built-in") + '</text><text x="' + (113 + width / 2) + '" y="15">' + value + "</text></g></svg>\n";
}

// src/html-report.js
var esc = (x) => String(x ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, " ");
var location = (e) => esc(e.file) + " L" + esc(e.line);
var operations2 = {
  task: "子任务",
  postTask: "投递任务",
  action: "动作",
  recognition: "识别",
  notify: "通知",
  next: "修改下一步",
  override: "覆盖配置",
  anchor: "设置锚点",
  controller: "控制器",
  directAction: "直接动作",
  directRecognition: "直接识别"
};
var status = {
  resolved: "已找到",
  unresolved: "未解析",
  routed: "临时入口",
  empty: "空操作",
  disabled: "已禁用",
  notification: "通知",
  direct: "直接执行",
  temporary: "临时节点",
  mutation: "修改配置"
};
var pathLabels = {
  pipeline: "只见 Pipeline 控制",
  agent: "只见 Agent 控制",
  joint: "两边都有控制",
  single: "只见单步",
  unknown: "待确认"
};
var ratio2 = (x, y) => y ? percent(x / y) : "—";
function evidence2(r, task2) {
  return "<li><b>" + esc(r.pipelineNode) + " → " + esc(r.name || "未命名组件") + "</b> · " + (r.registration ? location(r.registration) : "未定位注册") + (r.transparent ? " · 转发或辅助" : "") + (r.incomplete ? " · 分析不完整" : "") + esc(evidenceScope(task2, r)) + "<br>" + r.sources.map(esc).join(" / ") + r.effects.map(
    (e) => "<div>" + operations2[e.op] + " → " + esc(e.target ?? "目标未知") + " · " + status[e.status] + (e.conditional ? " · 条件路径" : "") + (e.dynamic ? " · 动态" : "") + (e.repeated ? " · 循环" : "") + (e.routeCandidates?.length ? " · 可能后继（未确定顺序） " + e.routeCandidates.map(esc).join("、") : "") + (e.origin === "param" ? " · 来自参数" : "") + " · " + location(e) + (e.next?.length ? " → " + e.next.map((x) => esc(x?.name ?? x)).join("、") : "") + (e.targetFile ? " → " + esc(e.targetFile) : "") + (e.accepted ? "<br>当前可达 " + e.accepted.length + "/" + e.candidates.length + "　" + e.accepted.map(esc).join("、") : "") + (e.possibleTargets?.length ? "<br>仅候选，未计入回调　" + e.possibleTargets.map(esc).join("、") : "") + "</div>"
  ).join("") + "</li>";
}
function flowDetail(task2) {
  const f = task2.mainFlow;
  const roles = { route: "改写路线", dispatch: "代码调度", local: "局部能力", forward: "按参数转发" };
  const via = {
    root: "任务入口",
    parameter: "参数指定的流程",
    stage: "资源指定的阶段",
    subflow: "代码调度的子流程"
  };
  const evidence3 = f.evidence.slice(0, 4).map(
    (x) => "<li>" + esc(x.node) + " → " + esc(x.component) + " · " + roles[x.role] + (x.repeated ? " · 循环" : "") + " · " + location(x) + esc(evidenceScope(task2, x)) + (x.targets.length ? "<br>涉及 " + x.targets.map(esc).join("、") : "") + "</li>"
  );
  const frames = f.calls.slice(0, 4).map(
    (x) => "<li>" + esc(x.from) + " → " + esc(x.component) + " → " + esc(x.target) + (x.resume ? " → 返回 " + esc(x.component) + (x.resume.then.length ? "，资源后继 " + x.resume.then.slice(0, 3).map(esc).join("、") : "") : "（异步投递）") + esc(evidenceScope(task2, x)) + "</li>"
  );
  return "<h3>业务步骤与调用关系</h3><ul>" + f.regions.slice(0, 1).flatMap(
    (region2) => region2.examples.map(
      (x) => "<li>资源选路　" + esc(x.from) + " → " + x.to.slice(0, 4).map(esc).join("、") + (x.join ? " · 汇合于 " + esc(x.join) : "") + esc(evidenceScope(task2, region2)) + "</li>"
    )
  ).join("") + evidence3.join("") + frames.join("") + "</ul>" + (f.guards.length ? "<p>跳过的入口检查　" + f.guards.map(esc).join("、") + "</p>" : "") + (f.recovery.length ? "<p>另计的恢复或中断路径　" + f.recovery.slice(0, 2).map((x) => esc(x.from) + " → " + esc(x.to) + esc(evidenceScope(task2, x))).join(" ／ ") + "</p>" : "") + "<details><summary>查看 " + f.regions.length + " 个流程区域和调用上下文</summary><ul>" + f.regions.map(
    (x) => "<li>" + via[x.via] + " · " + esc(x.entry) + " · " + {
      mixed: "双方控制",
      pipeline: "资源控制",
      agent: "代码控制",
      single: "局部步骤",
      unknown: "证据不足"
    }[x.control] + "　" + x.operations + " 个动作节点，" + x.branches + " 处分支，" + x.loops + " 个循环内动作节点" + (x.sequence ? " · 参数指定顺序" : "") + (x.jumpBack.length ? " · 返回原处 " + x.jumpBack.slice(0, 2).map((y) => esc(y.from) + " → " + esc(y.to) + " ↩").join("、") : "") + (x.controllers.length ? " · 代码控制 " + x.controllers.map(esc).join("、") : "") + (x.gaps.length ? " · " + x.gaps.map(esc).join("、") : "") + esc(evidenceScope(task2, x)) + "<br>" + esc(x.source) + "</li>"
  ).join("") + "</ul><p>列出前四条调用示例。完整上下文见 report.json。分支和循环为静态可达证据。</p></details>";
}
function row2(t, r) {
  const f = t.mainFlow, issues = [.../* @__PURE__ */ new Set([...f.gaps, ...t.profileIssues, ...t.diagnostics])];
  const calls3 = t.relationships;
  const scope = taskScope(r, t);
  const variants = t.variants?.length > 1 ? "<details><summary>组合差异</summary><ul>" + t.variants.map((v) => "<li>" + esc(variantText(v)) + "</li>").join("") + "</ul></details>" : "";
  const importance = (r2) => Number(f.evidence.some((x) => x.node === r2.pipelineNode)) * 4 + Number(r2.effects.some((e) => e.status === "resolved" || e.status === "routed")) * 2 + Number(r2.control);
  const ordered = [...calls3].sort((a, b) => importance(b) - importance(a));
  return '<details class="task" data-single="' + f.single + '" data-mix="' + t.operationMix + '" data-owner="' + f.kind + '" data-callback="' + t.callback + '" data-partial="' + (t.partial || !!f.gaps.length) + '"><summary><strong>' + esc(t.name) + (scope ? "<small> · " + esc(taskScope(r, t, true)) + "</small>" : "") + '</strong><span class="owner ' + f.kind + '">' + labels[f.kind] + (f.single ? " · 单步" : "") + (f.confidence === "partial" ? "<small> · 部分证据</small>" : "") + "</span><span>" + callbackText(t) + '</span><span class="num">' + percent(t.builtinShare) + '</span><span class="num">' + (issues.length || "—") + "</span></summary><section><b>" + esc(f.explanation) + "</b>" + (scope ? "<p>适用范围　" + esc(scope) + "</p>" : "") + variants + flowDetail(t) + "<p>入口 " + esc(t.entry) + "　·　全路径" + pathLabels[t.classification] + "　·　比仅查资源多找到 " + t.additionalCount + " 个节点</p><p>内置 " + t.builtin + "　外部 " + t.custom + "　直接执行 " + t.direct + "　·　内置占比 " + (t.builtinShare === null ? "—" : t.builtin + "/" + (t.builtin + t.custom + t.direct) + " = " + percent(t.builtinShare)) + "</p><p>入口辅助证据　" + esc(t.firstDecision.explanation) + "</p>" + (t.pipelineEvidence.length ? "<p>资源跳转举例　" + t.pipelineEvidence.slice(0, 2).map((x) => esc(x.from) + " → " + x.to.slice(0, 3).map(esc).join("、") + esc(evidenceScope(t, x))).join(" ／ ") + "</p>" : "") + (issues.length ? "<details><summary>还有 " + issues.length + " 项未确认</summary><ul>" + issues.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul></details>" : "") + (t.callbackTargets.length ? "<details><summary>查看 " + t.callbackTargets.length + " 个回调目标</summary>" + t.callbackTargets.map(esc).join("、") + "</details>" : "") + (t.relationships.length ? "<h3>组件与调用位置</h3><ul>" + ordered.slice(0, 3).map((x) => evidence2(x, t)).join("") + "</ul>" : "") + (t.relationships.length > 3 ? "<details><summary>全部 " + t.relationships.length + " 个组件绑定</summary><ul>" + t.relationships.map((x) => evidence2(x, t)).join("") + "</ul></details>" : "") + "</section></details>";
}
var css = `
*{box-sizing:border-box}body{margin:0;background:#f5f7f9;color:#182e3a;font:15px/1.65 system-ui,'Microsoft YaHei',sans-serif}main{max-width:1180px;margin:auto;padding:36px 30px 56px}header,nav,.between{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}header{border-bottom:1px solid #d5dee4;padding-bottom:16px;color:#506672}header b{letter-spacing:.04em;color:#056a5f}h1{font-size:32px;margin:24px 0 0;line-height:1.35}h2{font-size:20px;margin:0}h3{font-size:15px;margin-bottom:4px}p{margin:6px 0;color:#485d69}small{font-size:13px;color:#526772}button,input,select{font:inherit;color:inherit;border:1px solid #ccd7df;border-radius:7px;background:white;padding:6px 10px;max-width:100%}button,select,summary{cursor:pointer}summary:hover,button:hover{background:#f1f6f8}:focus-visible{outline:3px solid #2985b3;outline-offset:2px}.cards{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin:20px 0 14px}.purePipeline{--ink:#00685e}.pipelineLed{--ink:#207a4d}.agentLed{--ink:#a54c17}.mixed{--ink:#405db0}.pureAgent{--ink:#973e44}.totals{display:flex;gap:18px 52px;flex-wrap:wrap;margin:22px 0 10px}.totals strong{font-size:32px;line-height:1.3;display:block;color:var(--ink)}.strip{display:flex;height:10px;overflow:hidden;border-radius:6px;margin-top:20px}.strip i{background:var(--ink)}.exclude{display:flex;align-items:center;gap:6px;font-size:14px}.exclude input{min-width:0;flex:none}.unknown{--ink:#5b6974}.card{position:relative;border-top:3px solid var(--ink);text-align:left;padding:14px 16px;color:var(--ink);font-weight:600}.card[aria-pressed=true]{box-shadow:0 0 0 2px var(--ink)}.card strong{display:block;font:700 34px/1.55 system-ui;font-variant-numeric:tabular-nums}.card small{font-weight:400}.tip{display:none;position:absolute;top:100%;left:0;z-index:3;width:275px;background:#172f3e;color:white;font:14px/1.6 system-ui;padding:14px;border-radius:8px;box-shadow:0 5px 20px #152c3922;overflow-wrap:anywhere}.card:nth-last-child(-n+2) .tip{left:auto;right:0}.card:not(.dismiss):focus-visible .tip{display:block}@media(hover:hover){.card:not(.dismiss):hover .tip{display:block}}.panel{background:white;border:1px solid #dbe3e9;border-radius:10px;padding:16px 20px;margin:16px 0 26px}.panel strong{color:#006e63}.panel details{margin-top:8px}nav{justify-content:flex-start;margin:12px 0}input{flex:1;min-width:160px}.table{background:white;border:1px solid #dbe3e9;border-radius:9px}.head,.task>summary{display:grid;grid-template-columns:1.25fr 1fr 1.55fr .6fr .4fr 16px;align-items:center;gap:12px;padding:14px 18px}.head{background:#edf2f6;color:#486071;font-size:13px;padding-block:10px}.task{border-top:1px solid #e5ebef}.task>summary:after{content:'＋';color:#607784}.task[open]>summary:after{content:'−'}.task[open]>summary{background:#f0f7f6}.num{text-align:right;font-variant-numeric:tabular-nums}.owner{color:var(--ink);font-weight:600}section{padding:18px 24px 22px;background:#fbfcfd;font-size:14px}section details{margin-top:10px}section summary,.panel summary{color:#006b60;font-weight:600}li{margin:6px 0}ul{padding-left:22px;margin:6px 0}li div{color:#455d6b}main,li,summary>*{overflow-wrap:anywhere;min-width:0}footer{margin-top:20px}#empty{padding:20px;text-align:center}
@media(max-width:860px){.cards{grid-template-columns:repeat(3,1fr)}.card:nth-child(4) .tip{left:0;right:auto}.card:nth-child(3) .tip{left:auto;right:0}.head{display:none}.task>summary{grid-template-columns:1fr 1fr 18px;gap:5px 12px}.task>summary:after{grid-area:1/3}.task>summary strong{grid-column:1/3}.num{text-align:left}.num:nth-child(4):before{content:'内置占比 '}.num:nth-child(5):before{content:'未决项 '}.task>summary span:nth-child(4){grid-column:1}.task>summary span:nth-child(3){grid-column:2}}
@media(max-width:580px){main{padding:18px 14px}h1{font-size:24px}.cards{grid-template-columns:1fr 1fr;gap:8px}.card{padding:10px;font-size:14px}.card strong{font-size:27px}.card:nth-child(odd) .tip{left:0;right:auto}.card:nth-child(even) .tip{left:auto;right:0}.tip{max-width:80vw}.panel,section,.task>summary{padding:12px}input{flex-basis:100%}body{font-size:14px}nav{gap:7px}}
`;
var script = `
const $=id=>document.getElementById(id), rows=Array.from(document.querySelectorAll('.task')), cards=Array.from(document.querySelectorAll('.card'));
function filter(){
 const q=$('q').value.trim().toLowerCase(),owner=$('owner').value,state=$('state').value;
 let count=0;
 for(const row of rows){const data=row.dataset;
 row.hidden=!!(($('exclude').checked&&data.single==='true')||(owner&&data.owner!==owner)||(state.startsWith('mix-')?data.mix!==state.slice(4):state==='partial'?data.partial!=='true':state&&data.callback!==state)||(q&&!row.textContent.toLowerCase().includes(q)));
 if(!row.hidden)count++;
 }
 for(const c of cards)c.setAttribute('aria-pressed',String(c.dataset.key===owner));
 $('count').textContent=count+' / '+rows.length+' 个任务';$('empty').hidden=count>0;
}
for(const c of cards){
 c.onpointerleave=c.onblur=()=>c.classList.remove('dismiss');
 c.onkeydown=e=>{if(e.key==='Escape')c.classList.add('dismiss')};
}
for(const c of cards)c.onclick=()=>{c.classList.add('dismiss');$('owner').value=$('owner').value===c.dataset.key?'':c.dataset.key;filter()};
$('q').oninput=$('exclude').onchange=$('state').onchange=$('owner').onchange=filter;
$('reset').onclick=()=>{$('exclude').checked=false;$('q').value=$('owner').value=$('state').value='';filter()};filter();
`;
function htmlReport(r) {
  const b = r.agentBridge;
  const title = esc(r.project) + " · MaaPipelineStats";
  const scope = r.profile.combinations ?? [];
  const scopeText = profile(r);
  const scopeDetail = scope.length > 1 ? '<details class="panel"><summary>查看组合及任务数</summary><ol>' + scope.map((c) => "<li>" + esc(combinationName(c)) + " · " + c.taskCount + " 个任务</li>").join("") + "</ol><small>" + scopeNote + "</small></details>" : "";
  const doc = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + "</title><style>" + css + "</style><main><header><b>MaaPipelineStats</b><span>" + esc(scopeText) + (scope.length === 1 && combinationName(scope[0]) !== scopeText ? "（" + esc(combinationName(scope[0])) + "）" : "") + "　·　静态分析</span></header>";
  if (!b)
    return doc + scopeDetail + "<h1>" + title + "</h1><p>仅资源图 · " + r.graph.tasks.length + " 个任务。详见 report.md。</p></main></html>\n";
  const m = b.mainFlows;
  const cards = Object.entries(labels).map(([k, label]) => {
    const tasks = b.tasks.filter((t) => t.mainFlow.kind === k), n = tasks.length;
    return '<button class="card ' + k + '" data-key="' + k + '" aria-describedby="tip-' + k + '">' + label + "<strong>" + n + "</strong><small>" + ratio2(n, b.total) + "　·　" + n + "/" + b.total + '</small><span role="tooltip" class="tip" id="tip-' + k + '">' + definitions[k] + " 共 " + n + "/" + b.total + " 个任务，" + tasks.filter((t) => t.partial).length + " 个信息不全。" + tasks.slice(0, 2).map((t) => esc(t.name)).join("、") + "</span></button>";
  }).join("");
  const frac = (c) => c.total ? c.resolved + "/" + c.total : "无适用样本";
  return doc + "<h1>" + esc(r.project) + ' · 自动化任务是怎么实现的？</h1><div class="totals"><div class="pipelineLed">主要由 Pipeline 实现<strong>' + percent(m.share) + "</strong>" + m.pipeline + " / " + m.total + ' 个任务</div><div class="agentLed">主要由 Agent 实现<strong>' + percent(m.agentShare) + "</strong>" + m.agent + " / " + m.total + ' 个任务</div><div class="mixed">混合实现<strong>' + m.counts.mixed + " 个</strong>另有 " + m.counts.unknown + " 个待确认</div></div><p>已有分类的任务中，" + m.partial + " 个仍有部分证据缺失。纯 Pipeline 和 Pipeline 主导计入分子，全部 " + m.total + " 个任务计入分母。" + (m.counts.unknown ? "如果待确认全部归入 Pipeline，占比上限为 " + percent(m.upper) + "。" : "") + '</p><div class="strip" aria-hidden="true">' + Object.entries(m.counts).map(([k, n]) => '<i class="' + k + '" style="width:' + 100 * n / (m.total || 1) + '%"></i>').join("") + '</div><div class="cards">' + cards + "</div>" + scopeDetail + '<div class="panel"><h2>Pipeline 具体承担了什么？</h2><p>资源安排主流程步骤 ' + m.pipelineControl + " 个任务，使用内置识别或动作 " + m.usesBuiltin + " 个，代码调用资源子任务 " + m.usesSubtask + ' 个。三项可以重叠。</p><div class="between"><span>Agent 调回 Pipeline 的任务　<strong>' + b.callbacks.confirmed + " / " + b.total + "</strong></span><span>识别和动作中，内置能力平均占 <strong>" + percent(b.builtinShare) + "</strong></span></div><p>只见内置操作 " + b.operationMix.builtinOnly + " 个，内置和外部都有 " + b.operationMix.mixed + " 个，只见外部操作 " + b.operationMix.externalOnly + " 个，证据不足 " + b.operationMix.unknown + " 个。</p><p>Agent 启动子任务 " + b.callbackModes.task + " 个，调用单独识别 " + b.callbackModes.recognition + " 个，调用单独动作 " + b.callbackModes.action + " 个，可重叠。未见回调 " + b.callbacks.none + " 个，未能确认 " + b.callbacks.unresolved + " 个。</p><small>注册匹配 " + frac(b.coverage.registrations) + "　·　动态调用点解析 " + frac(b.coverage.dynamicSites) + "　·　改图参数解析 " + frac(b.coverage.mutationSites) + "　·　语法树局部出错 " + b.parse.partial.length + " 份　·　信息不全 " + b.partial + " 个任务</small><details><summary>怎么计算？哪些地方还不确定？</summary><p>" + Object.entries(labels).map(([k, label]) => label + "　" + definitions[k]).join("<br>") + "</p><p>从入口沿正常路径分析，区分入口检查、资源选路、代码调度、按参数转发和恢复。动态候选不等于实际执行。调用位置和结构只能近似反映业务分工。</p><p>动态调用点只统计已发现的非字面量任务、识别和动作调用。改图参数单独按调用位置计算，不能证明修改后的路线实际执行。每个任务分别统计内置识别与动作、外部组件与命令、代码直接操作。外部包括组件、命令和直接调用。只发现内置操作但有未决项的任务列为证据不足。先算内置数占三者总和的比例，再对有操作的 " + b.assessed + " 个任务等权平均。通知、空操作和透明转发不计入。回调要求找到资源中的业务目标。</p><p>沿全部可达路径，只有 Pipeline 控制且没有未决项的有 " + b.kinds.pipeline + " 个，两边都控制的有 " + b.kinds.joint + " 个。公共组件可能同时影响很多任务。Pipeline 源码占 " + percent(r.sources.pipelineShare) + "，按字节计算。</p>" + r.warnings.map((w) => "<p>" + esc(w) + "</p>").join("") + '</details></div><div class="between"><h2>逐个任务看证据</h2><label class="exclude"><input type="checkbox" id="exclude">隐藏仅见单步的任务（' + m.single + '）</label><span id="count" aria-live="polite"></span></div><nav><input type="search" id="q" aria-label="搜索任务、节点或组件" placeholder="搜索任务、节点或组件"><select id="owner" aria-label="主流程"><option value="">全部实现方式</option>' + Object.entries(labels).map(([k, v]) => '<option value="' + k + '">' + v + "</option>").join("") + '</select><select id="state" aria-label="回调与未决项"><option value="">全部情况</option><option value="confirmed">找到回调</option><option value="none">未见回调</option><option value="unresolved">未能确认回调</option><option value="partial">还有未决项</option><option value="mix-builtinOnly">只见内置操作</option><option value="mix-mixed">内置和外部都有</option><option value="mix-externalOnly">只见外部操作</option><option value="mix-unknown">操作证据不足</option></select><button id="reset">清空筛选</button></nav><small>点击分类或使用筛选只改变下方列表。单步按可见操作边界判断。</small><div class="table"><div class="head"><span>任务</span><span>主流程</span><span>Agent 调回了什么</span><span class="num">内置占比</span><span class="num">未决项</span></div>' + b.tasks.map((t) => row2(t, r)).join("") + '<p hidden id="empty">没有符合条件的任务</p></div><footer><small>只分析各组合的默认选项和可静态追踪的代码。无法由此推断实际执行次数、耗时或项目质量。完整数据见 report.json。</small></footer></main><script>' + script + "</script></html>\n";
}

// src/output.js
function writeReports(dir, report) {
  const target = (0, import_node_path4.resolve)(dir);
  let base = (0, import_node_path4.parse)(target).root;
  for (const segment of target.slice(base.length).split(import_node_path4.sep).filter(Boolean)) {
    base = (0, import_node_path4.join)(base, segment);
    const stat = (0, import_node_fs3.lstatSync)(base, { throwIfNoEntry: false });
    if (stat && !stat.isDirectory()) throw new Error("Output path includes a symlink or file: " + base);
  }
  const items = {
    "report.json": JSON.stringify(report, null, 2) + "\n",
    "report.md": markdownReport(report),
    "report.html": htmlReport(report),
    "summary.svg": chart(report),
    "badge.svg": badge(report)
  };
  (0, import_node_fs3.mkdirSync)(target, { recursive: true });
  for (const name2 of Object.keys(items)) {
    const stat = (0, import_node_fs3.lstatSync)((0, import_node_path4.join)(target, name2), { throwIfNoEntry: false });
    if (stat && (!stat.isFile() || stat.nlink !== 1))
      throw new Error("Refusing to overwrite linked output: " + name2);
  }
  for (const [name2, data] of Object.entries(items)) (0, import_node_fs3.writeFileSync)((0, import_node_path4.join)(target, name2), data);
}

// src/action.js
var input = (key) => process.env["INPUT_" + key.toUpperCase()]?.trim() || void 0;
var lines2 = (key) => input(key)?.split(/\r?\n/).map((line2) => line2.trim()).filter(Boolean);
var ratio3 = (value) => value == null ? "" : (value * 100).toFixed(2);
function inWorkspace(workspace, value) {
  const path = (0, import_node_path5.relative)(workspace, value);
  if (path === ".." || path.startsWith(".." + import_node_path5.sep) || (0, import_node_path5.isAbsolute)(path))
    throw new Error("Path leaves the workspace");
  return value;
}
async function main() {
  try {
    const workspace = (0, import_node_fs4.realpathSync)(process.env.GITHUB_WORKSPACE || ".");
    const root = inWorkspace(workspace, (0, import_node_fs4.realpathSync)((0, import_node_path5.resolve)(workspace, input("project") || ".")));
    const out2 = inWorkspace(workspace, (0, import_node_path5.resolve)(workspace, input("report-dir") || "maa-stats"));
    const report = await inspectProjectWithAgents(root, {
      interface: input("interface"),
      resource: input("resource"),
      controller: input("controller"),
      agentRoots: lines2("agent-roots"),
      pipelineRoots: lines2("pipeline-roots"),
      exclude: lines2("exclude")
    });
    writeReports(out2, report);
    for (const line2 of textReport(report).trimEnd().split("\n")) console.log("  | " + line2);
    if (process.env.GITHUB_STEP_SUMMARY) {
      const md2 = markdownReport(report);
      (0, import_node_fs4.appendFileSync)(
        process.env.GITHUB_STEP_SUMMARY,
        Buffer.byteLength(md2) < 1e6 ? md2 : md2.split("### 任务明细")[0] + "\n完整结果请查看 report.md。\n"
      );
    }
    if (process.env.GITHUB_OUTPUT) {
      const m = report.agentBridge.mainFlows;
      const outputs = {
        "pipeline-led-percent": ratio3(m.share),
        "pipeline-led-upper-percent": ratio3(m.upper),
        "agent-led-percent": ratio3(m.agentShare),
        "main-mixed-count": m.counts.mixed,
        "main-unknown-count": m.counts.unknown,
        "main-single-count": m.single,
        ...Object.fromEntries(
          Object.entries(report.agentBridge.firstDecisions).map(([key, n]) => ["entry-" + key + "-count", n])
        ),
        "independent-percent": ratio3(report.agentBridge.independentShare),
        "participation-percent": ratio3(report.agentBridge.participationShare),
        "expanded-builtin-percent": ratio3(report.agentBridge.builtinShare),
        "callback-count": report.agentBridge.callbacks.confirmed,
        "unknown-count": report.agentBridge.kinds.unknown,
        "partial-count": report.agentBridge.partial,
        "registration-percent": ratio3(report.agentBridge.coverage.registrations.rate),
        "dynamic-percent": ratio3(report.agentBridge.coverage.dynamicSites.rate),
        "builtin-percent": ratio3(report.builtinShare),
        "pipeline-percent": ratio3(report.sources.pipelineShare),
        "task-count": report.graph.tasks.length,
        "assessed-count": report.assessed,
        "delegated-count": report.kinds.delegated
      };
      for (const [name2, value] of Object.entries(outputs))
        (0, import_node_fs4.appendFileSync)(process.env.GITHUB_OUTPUT, name2 + "=" + value + "\n");
    }
  } catch (err2) {
    console.error("MaaPipelineStats: " + err2.message.replace(/[\r\n]/g, " "));
    process.exitCode = 1;
  }
}
main();
