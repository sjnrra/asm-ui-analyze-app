// 未解決の参照（参照先不明）を検出する

import { AssemblyLine, Symbol, StorageDefinition, SubroutineCall, UnresolvedReference } from '../types';
import { splitOperands } from './operandTokenizer';

/**
 * 未解決の参照を検出する
 */
export function detectUnresolvedReferences(
  lines: AssemblyLine[],
  symbols: Map<string, Symbol>,
  storageDefinitions: StorageDefinition[],
  subroutineCalls: SubroutineCall[]
): UnresolvedReference[] {
  const unresolved: Map<string, UnresolvedReference> = new Map();

  try {
    // 定義されているシンボル名のセットを作成
    const definedSymbols = new Set<string>();
    symbols.forEach((symbol) => {
      // EXTRNで宣言されているものは定義として扱わない（外部シンボル）
      if (symbol.type !== 'external') {
        definedSymbols.add(symbol.name);
      }
    });

    // 定義されているストレージ定義名のセットを作成
    const definedStorageLabels = new Set<string>();
    storageDefinitions.forEach((storage) => {
      definedStorageLabels.add(storage.label);
    });

    // オペランド内のシンボル参照をチェック
    lines.forEach((line) => {
      if (line.operands) {
        try {
          // オペランド内のシンボル参照を抽出（シングルクォーテーション対応）
          const tokens = splitOperands(line.operands);
          tokens.forEach((token) => {
            const trimmedToken = token.trim();
            // シンボルの可能性（数字で始まらない、適切な長さ）
            // レジスタ名（R0-R15、GR0-GR15）を除外
            if (
              trimmedToken &&
              /^[A-Z@#$_.][A-Z0-9@#$_.]*$/i.test(trimmedToken) &&
              trimmedToken.length <= 8 &&
              !/^[GR]?\d{1,2}$/i.test(trimmedToken)
            ) {
              // シンボルが定義されていない場合
              if (!definedSymbols.has(trimmedToken) && !definedStorageLabels.has(trimmedToken)) {
                if (!unresolved.has(trimmedToken)) {
                  unresolved.set(trimmedToken, {
                    name: trimmedToken,
                    referenceLines: [],
                    type: 'symbol',
                    description: 'シンボル参照',
                  });
                }
                const ref = unresolved.get(trimmedToken)!;
                if (!ref.referenceLines.includes(line.lineNumber)) {
                  ref.referenceLines.push(line.lineNumber);
                }
              }
            }
          });
        } catch (error) {
          console.error(`[未解決参照検出エラー] 行 ${line.lineNumber} の処理に失敗しました:`, {
            line: line.rawLine,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }
    });

    // サブルーチン呼び出しのターゲットラベルをチェック
    subroutineCalls.forEach((call) => {
      if (call.targetLabel) {
        // ターゲットラベルが定義されていない場合
        if (!definedSymbols.has(call.targetLabel)) {
          const key = `subroutine:${call.targetLabel}`;
          if (!unresolved.has(key)) {
            unresolved.set(key, {
              name: call.targetLabel,
              referenceLines: [],
              type: 'subroutine',
              description: 'サブルーチン呼び出し',
            });
          }
          const ref = unresolved.get(key)!;
          if (!ref.referenceLines.includes(call.callerLine)) {
            ref.referenceLines.push(call.callerLine);
          }
        }
      }
    });

    // 参照行をソート
    unresolved.forEach((ref) => {
      ref.referenceLines.sort((a, b) => a - b);
    });

    return Array.from(unresolved.values()).sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('[未解決参照検出エラー] 未解決参照検出中に予期しないエラーが発生しました:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return [];
  }
}
