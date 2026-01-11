// ストレージ定義の解析（DS/DC命令）

import { AssemblyLine, StorageDefinition } from '../types';

/**
 * ストレージ定義を抽出する
 */
export function extractStorageDefinitions(lines: AssemblyLine[]): StorageDefinition[] {
  const storageDefs: StorageDefinition[] = [];

  lines.forEach(line => {
    if (!line.opcode) {
      return;
    }

    const opcodeUpper = line.opcode.toUpperCase();
    
    // DS（Define Storage）またはDC（Define Constant）命令を検出
    if (opcodeUpper === 'DS' || opcodeUpper === 'DC') {
      if (!line.label) {
        return; // ラベルがないストレージ定義は無視
      }

      const definition: StorageDefinition = {
        label: line.label,
        lineNumber: line.lineNumber,
        type: opcodeUpper,
        definition: line.operands || '',
      };

      // 長さを推定（簡易版）
      if (line.operands) {
        // DS F, DS D, DC C'...', DC X'...' などの形式から長さを推定
        const lengthMatch = line.operands.match(/(\d+)\s*[FHPDXCL]/i);
        if (lengthMatch) {
          definition.length = parseInt(lengthMatch[1], 10);
        } else {
          // F=4バイト, D=8バイト, H=2バイト, P=パック10進数, X=16進数, C=文字列
          if (line.operands.includes('F') || line.operands.includes('F\'')) {
            definition.length = 4;
          } else if (line.operands.includes('D') || line.operands.includes('D\'')) {
            definition.length = 8;
          } else if (line.operands.includes('H') || line.operands.includes('H\'')) {
            definition.length = 2;
          } else if (line.operands.match(/C'[^']*'/)) {
            // 文字列の長さを計算
            const strMatch = line.operands.match(/C'([^']*)'/);
            if (strMatch) {
              definition.length = strMatch[1].length;
            }
          } else if (line.operands.match(/X'[^']*'/)) {
            // 16進数の長さを計算（2文字=1バイト）
            const hexMatch = line.operands.match(/X'([^']*)'/);
            if (hexMatch) {
              definition.length = Math.ceil(hexMatch[1].length / 2);
            }
          }
        }
      }

      storageDefs.push(definition);
    }
  });

  return storageDefs.sort((a, b) => a.lineNumber - b.lineNumber);
}
