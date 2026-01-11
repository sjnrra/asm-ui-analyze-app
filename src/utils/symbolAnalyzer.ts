// シンボル解析（精緻化版）

import { AssemblyLine, Symbol } from '../types';
import { splitOperands } from './operandTokenizer';

/**
 * シンボルの種類を判定する
 */
function getSymbolType(line: AssemblyLine): Symbol['type'] {
  if (!line.opcode) {
    return 'label';
  }

  const opcodeUpper = line.opcode.toUpperCase();

  switch (opcodeUpper) {
    case 'CSECT':
      return 'csect';
    case 'DSECT':
      return 'dsect';
    case 'RSECT':
      return 'dsect'; // RSECTもDSECTとして扱う
    case 'COM':
      return 'csect'; // COMもCSECTとして扱う
    case 'EQU':
      return 'equ';
    case 'DC':
    case 'DS':
      return 'storage';
    case 'ENTRY':
      return 'entry';
    case 'EXTRN':
      return 'external';
    default:
      // 通常の命令の場合はラベル
      return 'label';
  }
}

/**
 * シンボルの説明を生成する
 */
function getSymbolDescription(symbol: Symbol, line: AssemblyLine): string {
  const opcodeUpper = line.opcode?.toUpperCase() || '';
  
  switch (symbol.type) {
    case 'csect':
      return `コントロールセクション (CSECT)`;
    case 'dsect':
      return `データセクション (DSECT)`;
    case 'equ':
      if (line.operands) {
        return `等価定義 (EQU) = ${line.operands.trim()}`;
      }
      return `等価定義 (EQU)`;
    case 'storage':
      if (opcodeUpper === 'DC') {
        return `データ定数 (DC)`;
      } else if (opcodeUpper === 'DS') {
        return `データストレージ (DS)`;
      }
      return `ストレージ定義`;
    case 'entry':
      return `エントリーポイント (ENTRY)`;
    case 'external':
      return `外部シンボル (EXTRN)`;
    case 'label':
      if (line.opcode) {
        // 分岐先ラベルの可能性が高い
        const branchOpcodes = ['B', 'BC', 'BE', 'BH', 'BL', 'BNE', 'BNH', 'BNL', 'BAL', 'BAS', 'BRAS', 'BRASL', 'CALL'];
        if (branchOpcodes.includes(opcodeUpper)) {
          return `分岐先ラベル`;
        }
        // サブルーチンの可能性
        if (opcodeUpper.startsWith('BAS') || opcodeUpper.startsWith('BAL') || opcodeUpper.startsWith('BRAS')) {
          return `サブルーチンラベル`;
        }
        return `コードラベル`;
      }
      return `ラベル`;
    default:
      return '';
  }
}

/**
 * スコープを判定する
 */
function getSymbolScope(line: AssemblyLine): Symbol['scope'] {
  const opcodeUpper = line.opcode?.toUpperCase() || '';
  
  if (opcodeUpper === 'ENTRY' || opcodeUpper === 'EXTRN') {
    return 'external';
  }
  
  return 'internal';
}

/**
 * シンボル（ラベル）を抽出する（精緻化版）
 */
export function extractSymbols(lines: AssemblyLine[]): Map<string, Symbol> {
  const symbols = new Map<string, Symbol>();

  try {
    // シンボル定義を収集
    lines.forEach(line => {
      try {
        if (line.label) {
          const symbolType = getSymbolType(line);
          const scope = getSymbolScope(line);
          
          if (!symbols.has(line.label)) {
            const symbol: Symbol = {
              name: line.label,
              lineNumber: line.lineNumber,
              references: [],
              type: symbolType,
              opcode: line.opcode,
              operands: line.operands,
              scope,
            };
            
            symbol.description = getSymbolDescription(symbol, line);
            
            symbols.set(line.label, symbol);
          } else {
            // 既存のシンボルの場合、より詳細な情報があれば更新
            const existingSymbol = symbols.get(line.label)!;
            if (!existingSymbol.opcode && line.opcode) {
              existingSymbol.opcode = line.opcode;
              existingSymbol.operands = line.operands;
              existingSymbol.type = symbolType;
              existingSymbol.scope = scope;
              existingSymbol.description = getSymbolDescription(existingSymbol, line);
            }
          }
        }
      } catch (error) {
        console.error(`[シンボル解析エラー] 行 ${line.lineNumber} のシンボル処理に失敗しました:`, {
          line: line.rawLine,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    });

    // シンボル参照を収集
    lines.forEach(line => {
      try {
        if (line.operands) {
          // オペランド内のシンボル参照を抽出
          // カンマ、括弧、空白で区切られたトークンをチェック（シングルクォーテーション対応）
          const tokens = splitOperands(line.operands);
          tokens.forEach(token => {
            const trimmedToken = token.trim();
            // シンボルの可能性（数字で始まらない、適切な長さ）
            // レジスタ名（R0-R15、GR0-GR15）を除外
            if (trimmedToken && 
                /^[A-Z@#$_.][A-Z0-9@#$_.]*$/i.test(trimmedToken) && 
                trimmedToken.length <= 8 &&
                !/^[GR]?\d{1,2}$/i.test(trimmedToken)) {
              const symbol = symbols.get(trimmedToken);
              if (symbol && symbol.lineNumber !== line.lineNumber) {
                if (!symbol.references.includes(line.lineNumber)) {
                  symbol.references.push(line.lineNumber);
                }
              }
            }
          });
        }
      } catch (error) {
        console.error(`[シンボル解析エラー] 行 ${line.lineNumber} の参照抽出に失敗しました:`, {
          line: line.rawLine,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    });

    // 参照をソート
    symbols.forEach(symbol => {
      symbol.references.sort((a, b) => a - b);
    });
  } catch (error) {
    console.error('[シンボル解析エラー] シンボル抽出中に予期しないエラーが発生しました:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  }

  return symbols;
}
