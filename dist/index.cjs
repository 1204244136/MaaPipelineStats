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

// src/action.js
var import_node_fs3 = require("node:fs");
var import_node_path3 = require("node:path");

// src/project.js
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");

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
    let start = pos;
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
        return text.substring(start, pos);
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
    return text.substring(start, end);
  }
  function scanString() {
    let result = "", start = pos;
    while (true) {
      if (pos >= len) {
        result += text.substring(start, pos);
        scanError = 2;
        break;
      }
      const ch = text.charCodeAt(pos);
      if (ch === 34) {
        result += text.substring(start, pos);
        pos++;
        break;
      }
      if (ch === 92) {
        result += text.substring(start, pos);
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
        start = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31) {
        if (isLineBreak(ch)) {
          result += text.substring(start, pos);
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
        const start = pos - 1;
        if (text.charCodeAt(pos + 1) === 47) {
          pos += 2;
          while (pos < len) {
            if (isLineBreak(text.charCodeAt(pos))) {
              break;
            }
            pos++;
          }
          value = text.substring(start, pos);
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
          value = text.substring(start, pos);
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
      const object2 = {};
      onValue(object2);
      previousParents.push(currentParent);
      currentParent = object2;
      currentProperty = null;
    },
    onObjectProperty: (name) => {
      currentProperty = name;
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
        if (entry.isDirectory() && !/^(\..*|node_modules|venv|__pycache__)$/i.test(entry.name)) {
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
