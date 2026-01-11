// オペランドのトークン化（シングルクォーテーション対応）

/**
 * シングルクォーテーションで囲まれた部分を考慮してオペランドをトークン化する
 * @param operands オペランド文字列
 * @param delimiter 区切り文字（正規表現または文字列）
 * @returns トークンの配列
 */
export function tokenizeOperands(operands: string, delimiter: string | RegExp = /[,\s()]+/): string[] {
  if (!operands) {
    return [];
  }

  const tokens: string[] = [];
  let currentToken = '';
  let inQuotes = false;
  let i = 0;

  while (i < operands.length) {
    const char = operands[i];
    const nextChar = i + 1 < operands.length ? operands[i + 1] : '';

    if (char === "'") {
      if (inQuotes) {
        // 閉じクォート
        if (nextChar === "'") {
          // エスケープされたシングルクォート（''）
          currentToken += "'";
          i += 2;
          continue;
        } else {
          // クォート終了
          currentToken += "'";
          inQuotes = false;
          i++;
          continue;
        }
      } else {
        // 開きクォート
        currentToken += "'";
        inQuotes = true;
        i++;
        continue;
      }
    }

    if (inQuotes) {
      // クォート内はそのまま追加
      currentToken += char;
      i++;
    } else {
      // クォート外
      if (typeof delimiter === 'string') {
        if (char === delimiter) {
          if (currentToken.trim()) {
            tokens.push(currentToken.trim());
          }
          currentToken = '';
        } else {
          currentToken += char;
        }
        i++;
      } else {
        // 正規表現の場合
        // 現在の文字が区切り文字のパターンに一致するかチェック
        if (delimiter.test(char)) {
          if (currentToken.trim()) {
            tokens.push(currentToken.trim());
          }
          currentToken = '';
          // 連続する区切り文字をスキップ
          i++;
          while (i < operands.length && delimiter.test(operands[i])) {
            i++;
          }
        } else {
          currentToken += char;
          i++;
        }
      }
    }
  }

  // 最後のトークンを追加
  if (currentToken.trim()) {
    tokens.push(currentToken.trim());
  }

  return tokens.filter(t => t.length > 0);
}

/**
 * シングルクォーテーションで囲まれた部分を考慮してオペランドを分割する（カンマ区切り）
 * @param operands オペランド文字列
 * @returns トークンの配列
 */
export function splitOperandsByComma(operands: string): string[] {
  return tokenizeOperands(operands, ',');
}

/**
 * シングルクォーテーションで囲まれた部分を考慮してオペランドを分割する（カンマ、空白、括弧で区切り）
 * @param operands オペランド文字列
 * @returns トークンの配列
 */
export function splitOperands(operands: string): string[] {
  return tokenizeOperands(operands, /[,\s()]+/);
}
