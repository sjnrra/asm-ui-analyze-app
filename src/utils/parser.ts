// z/OSアセンブリソースのパーサー

import { AssemblyLine, OpcodeUsage } from '../types';
import { isKnownOpcode } from './opcodeDatabase';
import { getOpcodeDescription } from './opcodeDescriptions';

/**
 * アセンブリソースの行をパースする
 * z/OSアセンブリの一般的なフォーマット:
 * [label] opcode operands [comment]
 */
export function parseLine(line: string, lineNumber: number): AssemblyLine {
  try {
    const result: AssemblyLine = {
      lineNumber,
      rawLine: line,
    };

    // コメントを削除（*で始まる行は全体がコメント）
    if (line.trim().startsWith('*')) {
      result.comment = line.trim();
      return result;
    }

    // インラインコメントを抽出（*以降）
    let codePart = line;
    const commentIndex = line.indexOf('*');
    if (commentIndex !== -1) {
      result.comment = line.substring(commentIndex).trim();
      codePart = line.substring(0, commentIndex);
    }

    // タブを空白に変換して正規化
    codePart = codePart.replace(/\t/g, ' ');

    // 空行の場合はそのまま返す
    if (!codePart.trim()) {
      return result;
    }

    // ラベル、オペコード、オペランドを分割
    // ラベルは最大8文字（z/OSの規則）
    // 通常のフォーマット: [label] opcode [operands]
    // シングルクォーテーションで囲まれた部分を考慮して分割
    const parts = tokenizeWithQuotes(codePart.trim());

    if (parts.length === 0) {
      return result;
    }

    // 最初のトークンを確認
    let tokenIndex = 0;
    const firstToken = parts[tokenIndex];

    // オペコードかラベルかを判定（大文字・小文字を考慮）
    // 一般的なオペコードは2-4文字、ラベルは1-8文字
    // 最初のトークンがオペコードの可能性をチェック
    const possibleOpcode = firstToken.toUpperCase();
    
    // ラベルの可能性をチェック（オペコードでない場合、かつ次のトークンが存在する場合）
    if (parts.length > 1) {
      const secondToken = parts[tokenIndex + 1].toUpperCase();
      // 優先順位：2番目のトークンが既知のオペコードかどうかを先にチェック
      // 2番目のトークンが既知のオペコードの場合、最初のトークンは確実にラベル
      if (isKnownOpcode(secondToken)) {
        result.label = firstToken;
        tokenIndex = 1;
        result.opcode = secondToken;
      } else if (isKnownOpcode(possibleOpcode)) {
        // 最初のトークンが既知のオペコードの場合
        result.opcode = possibleOpcode;
      } else if (isLikelyOpcode(secondToken)) {
        // 2番目のトークンがオペコードの可能性が高い場合、最初のトークンはラベル
        result.label = firstToken;
        tokenIndex = 1;
        result.opcode = secondToken;
      } else if (isLikelyOpcode(possibleOpcode)) {
        // 最初のトークンがオペコードの可能性（マクロ名も含む）
        result.opcode = possibleOpcode;
      } else {
        // どちらもオペコードでない場合
        // 最初のトークンが8文字以下の場合のみラベルと判定（z/OSのラベル長制限）
        // 8文字を超える場合はマクロ名の可能性が高い
        if (firstToken.length <= 8) {
          result.label = firstToken;
          tokenIndex = 1;
          result.opcode = secondToken;
        } else {
          // 8文字を超える場合はマクロ名として扱う
          result.opcode = possibleOpcode;
        }
      }
    } else {
      // トークンが1つだけの場合、オペコードの可能性が高い（マクロ名も含む）
      if (isKnownOpcode(possibleOpcode) || isLikelyOpcode(possibleOpcode)) {
        result.opcode = possibleOpcode;
      }
    }

    // オペランドを抽出
    if (tokenIndex === 0 && parts.length > 1) {
      // ラベルがない場合
      result.operands = parts.slice(1).join(' ');
    } else if (tokenIndex === 1 && parts.length > 2) {
      // ラベルがある場合
      result.operands = parts.slice(2).join(' ');
    }

    return result;
  } catch (error) {
    console.error(`[パーサーエラー] 行 ${lineNumber} の解析に失敗しました:`, {
      line,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    // エラーが発生しても基本的な情報は返す
    return {
      lineNumber,
      rawLine: line,
    };
  }
}

/**
 * シングルクォーテーションで囲まれた部分を考慮してトークン化する
 */
function tokenizeWithQuotes(text: string): string[] {
  const tokens: string[] = [];
  let currentToken = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = i + 1 < text.length ? text[i + 1] : '';

    if (char === "'") {
      if (inQuotes) {
        // 閉じクォート
        if (nextChar === "'") {
          // エスケープされたシングルクォート（''）
          currentToken += "''";
          i++; // 次の文字もスキップ
        } else {
          // クォート終了
          currentToken += "'";
          inQuotes = false;
        }
      } else {
        // 開きクォート
        currentToken += "'";
        inQuotes = true;
      }
    } else if (char === ' ' || char === '\t') {
      if (inQuotes) {
        // クォート内の空白はそのまま追加
        currentToken += char;
      } else {
        // クォート外の空白は区切り文字
        if (currentToken.trim()) {
          tokens.push(currentToken.trim());
        }
        currentToken = '';
      }
    } else {
      currentToken += char;
    }
  }

  // 最後のトークンを追加
  if (currentToken.trim()) {
    tokens.push(currentToken.trim());
  }

  return tokens.filter(p => p.length > 0);
}

/**
 * トークンがレジスタ名かどうかを判定
 */
function isRegisterName(token: string): boolean {
  const upperToken = token.toUpperCase();
  // レジスタ名のパターン: R0-R15, GR0-GR15, 0-15
  return /^[GR]?\d{1,2}$/.test(upperToken) && parseInt(upperToken.replace(/[GR]/g, ''), 10) >= 0 && parseInt(upperToken.replace(/[GR]/g, ''), 10) <= 15;
}

/**
 * トークンがマクロ名である可能性が高いかどうかを判定
 */
function isLikelyMacro(token: string): boolean {
  // レジスタ名を除外
  if (isRegisterName(token)) {
    return false;
  }
  // マクロ名は通常7文字以上（z/OSではマクロ名の長さ制限は緩い）
  if (token.length < 7) {
    return false;
  }
  // マクロ名のパターン（アルファベットと数字、アンダースコアなど）
  if (!/^[A-Z][A-Z0-9_]*$/i.test(token)) {
    return false;
  }
  return true;
}

/**
 * トークンがオペコードである可能性が高いかどうかを判定（パターンマッチング）
 */
function isLikelyOpcode(token: string): boolean {
  // レジスタ名を除外
  if (isRegisterName(token)) {
    return false;
  }
  // マクロ名の可能性がある場合はオペコードとして扱う
  if (isLikelyMacro(token)) {
    return true;
  }
  // 1-6文字のトークンで、アルファベットのみ、または一部数字を含む
  if (token.length < 1 || token.length > 6) {
    return false;
  }
  // 一般的なオペコードパターン（大文字アルファベット、一部数字）
  if (!/^[A-Z][A-Z0-9]*$/i.test(token)) {
    return false;
  }
  // 既知のオペコードパターンでない場合でも、一般的なパターンに一致すればオペコードの可能性
  return true;
}

/**
 * アセンブリソース全体をパースする
 * 継続行（+で始まる行）を前の行に結合する
 */
export function parseAssembly(source: string): AssemblyLine[] {
  try {
    const lines = source.split('\n');
    const processedLines: Array<{ content: string; lineNumber: number }> = [];
    
    // 継続行を前の行に結合（元の行番号を保持）
    for (let i = 0; i < lines.length; i++) {
      try {
        const line = lines[i];
        const trimmed = line.trim();
        const lineNumber = i + 1; // 元の行番号（1ベース）
        
        // 継続行（行末が+で終わる、または行頭が+で始まる）を処理
        if (i > 0 && (trimmed.startsWith('+') || processedLines.length > 0 && processedLines[processedLines.length - 1].content.trim().endsWith('+'))) {
          // 前の行に継続行を追加（+を削除）
          const continuation = trimmed.startsWith('+') ? trimmed.substring(1).trim() : trimmed;
          if (processedLines.length > 0) {
            processedLines[processedLines.length - 1].content += ' ' + continuation;
          } else {
            processedLines.push({ content: continuation, lineNumber });
          }
        } else {
          // 通常の行（元の行番号を保持）
          processedLines.push({ content: line, lineNumber });
        }
      } catch (error) {
        console.error(`[パーサーエラー] 行 ${i + 1} の処理に失敗しました:`, {
          line: lines[i],
          error: error instanceof Error ? error.message : String(error),
        });
        // エラーが発生しても処理を続行
        processedLines.push({ content: lines[i] || '', lineNumber: i + 1 });
      }
    }
    
    // 各行をパース（元の行番号を使用）
    return processedLines.map(({ content, lineNumber }) => parseLine(content, lineNumber));
  } catch (error) {
    console.error('[パーサーエラー] アセンブリソースの解析に失敗しました:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    // エラーが発生しても空配列を返す（部分的な解析結果は返さない）
    return [];
  }
}

/**
 * オペコードの使用状況を抽出する
 */
/**
 * レジスタ名かどうかを判定（オペコード抽出用）
 */
function isRegisterNameForOpcode(token: string): boolean {
  const upperToken = token.toUpperCase();
  // レジスタ名のパターン: R0-R15, GR0-GR15, 0-15
  return /^[GR]?\d{1,2}$/.test(upperToken) && parseInt(upperToken.replace(/[GR]/g, ''), 10) >= 0 && parseInt(upperToken.replace(/[GR]/g, ''), 10) <= 15;
}

export function extractOpcodeUsages(lines: AssemblyLine[]): OpcodeUsage[] {
  const opcodeMap = new Map<string, OpcodeUsage>();

  lines.forEach(line => {
    if (line.opcode) {
      const opcode = line.opcode.toUpperCase();
      // レジスタ名を除外
      if (isRegisterNameForOpcode(opcode)) {
        return;
      }
      // 既知のオペコードでない場合も含める（マクロなども含む可能性があるため）
      if (!opcodeMap.has(opcode)) {
        opcodeMap.set(opcode, {
          opcode,
          count: 0,
          lineNumbers: [],
          description: getOpcodeDescription(opcode),
        });
      }
      const usage = opcodeMap.get(opcode)!;
      usage.count++;
      usage.lineNumbers.push(line.lineNumber);
    }
  });

  return Array.from(opcodeMap.values()).sort((a, b) => {
    // まず使用回数でソート、次にオペコード名でソート
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    return a.opcode.localeCompare(b.opcode);
  });
}
