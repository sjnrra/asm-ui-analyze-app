// サブルーチン呼び出しの解析

import { AssemblyLine, SubroutineCall } from '../types';
import { CALL_OPCODES } from './assemblerTypes';
import { splitOperands } from './operandTokenizer';

/**
 * オペランドからレジスタ名を抽出する
 */
function extractRegisterName(operands: string | undefined, position: number = 0): string | null {
  if (!operands) {
    return null;
  }

  // カンマ、空白、括弧で分割（シングルクォーテーション対応）
  const parts = splitOperands(operands);
  
  if (position < parts.length) {
    const reg = parts[position].trim().toUpperCase();
    // レジスタパターン（R0-R15, GR0-GR15など）
    if (/^[GR]?[0-9]{1,2}$/.test(reg)) {
      const numMatch = reg.match(/(\d+)/);
      if (numMatch) {
        const num = parseInt(numMatch[1], 10);
        if (num >= 0 && num <= 15) {
          return reg.startsWith('GR') ? `R${num}` : reg;
        }
      }
    }
  }

  return null;
}

/**
 * オペランドからターゲットラベルを抽出する
 */
function extractTargetLabel(operands: string | undefined, opcode: string): string | null {
  if (!operands) {
    return null;
  }

  const opcodeUpper = opcode.toUpperCase();
  
  // BAL, BAS, BRAS, BRASL, CALL などは第2オペランドがターゲット
  // BALR, BASR, CALLR などはレジスタ形式で、ターゲットはレジスタに格納されている
  if (opcodeUpper.endsWith('R') || opcodeUpper === 'CALLR') {
    // レジスタ形式の場合は、ターゲットラベルは直接指定されない
    return null;
  }

  // 最初のオペランドを取得（シングルクォーテーション対応）
  const parts = splitOperands(operands);
  let firstOperand = parts.length > 0 ? parts[0].trim() : '';
  
  // BAL, BAS, BRAS, BRASL, CALL の場合、第1オペランドはリンケージレジスタ
  // 第2オペランドがターゲット
  if (['BAL', 'BAS', 'BRAS', 'BRASL', 'CALL'].includes(opcodeUpper)) {
    if (parts.length > 1) {
      firstOperand = parts[1].trim();
    }
  }
  
  // ラベルの可能性をチェック
  if (firstOperand && /^[A-Z@#$_.][A-Z0-9@#$_.]*$/i.test(firstOperand) && firstOperand.length <= 8) {
    // レジスタ名でないことを確認
    if (!/^[GR]?[0-9]{1,2}$/i.test(firstOperand)) {
      return firstOperand;
    }
  }

  return null;
}

/**
 * オペコードから呼び出しの種類を判定
 */
function getCallType(opcode: string): SubroutineCall['callType'] {
  const opcodeUpper = opcode.toUpperCase();
  
  if (opcodeUpper === 'SVC' || opcodeUpper === 'SUPERVISORCALL') {
    return 'supervisor-call';
  }
  if (opcodeUpper === 'MC' || opcodeUpper === 'MONITORCALL') {
    return 'monitor-call';
  }
  if (opcodeUpper === 'PC' || opcodeUpper === 'PROGRAMCALL' || opcodeUpper === 'CALL' || opcodeUpper === 'CALLR') {
    return 'program-call';
  }
  if (opcodeUpper === 'COMPRESSIONCALL' || opcodeUpper === 'CCALL') {
    return 'compression-call';
  }
  if (['BAL', 'BALR', 'BAS', 'BASR', 'BRAS', 'BRASL'].includes(opcodeUpper)) {
    return 'linkage';
  }
  
  return 'unknown';
}

/**
 * オペコードから呼び出し方法を判定
 */
function getCallMethod(opcode: string, operands: string | undefined): SubroutineCall['callMethod'] {
  const opcodeUpper = opcode.toUpperCase();
  
  // レジスタ形式（Rサフィックス付き）
  if (opcodeUpper.endsWith('R') || opcodeUpper === 'CALLR') {
    return 'register';
  }
  
  // 間接呼び出し（レジスタが指定されている場合）
  if (operands) {
    const regPattern = /[GR]?[0-9]{1,2}/i;
    if (regPattern.test(operands)) {
      // レジスタとラベルの両方が含まれている場合は直接呼び出し
      const labelPattern = /^[A-Z@#$_.][A-Z0-9@#$_.]*$/i;
      const parts = splitOperands(operands);
      const hasLabel = parts.some(part => 
        labelPattern.test(part.trim()) && part.trim().length <= 8
      );
      if (hasLabel) {
        return 'direct';
      }
      return 'indirect';
    }
    
    // ラベルのみの場合は直接呼び出し
    const labelPattern = /^[A-Z@#$_.][A-Z0-9@#$_.]*$/i;
    if (labelPattern.test(operands.trim()) && operands.trim().length <= 8) {
      return 'direct';
    }
  }
  
  return 'unknown';
}

/**
 * オペコードから説明を取得
 */
function getDescription(opcode: string, callType: SubroutineCall['callType']): string {
  const opcodeUpper = opcode.toUpperCase();
  
  const descriptions: Record<string, string> = {
    'BAL': 'Branch and Link - リンケージレジスタに戻りアドレスを保存して分岐',
    'BALR': 'Branch and Link Register - レジスタ形式のリンケージ呼び出し',
    'BAS': 'Branch and Save - 戻りアドレスを保存して分岐',
    'BASR': 'Branch and Save Register - レジスタ形式の保存呼び出し',
    'BRAS': 'Branch Relative and Save - 相対アドレスでの保存呼び出し',
    'BRASL': 'Branch Relative and Save Long - 長相対アドレスでの保存呼び出し',
    'CALL': 'Program Call - プログラム呼び出し',
    'CALLR': 'Program Call Register - レジスタ形式のプログラム呼び出し',
    'SVC': 'Supervisor Call - スーパバイザー呼び出し',
    'MC': 'Monitor Call - モニター呼び出し',
    'MONITORCALL': 'Monitor Call - モニター呼び出し',
    'PC': 'Program Call - プログラム呼び出し',
    'PROGRAMCALL': 'Program Call - プログラム呼び出し',
    'COMPRESSIONCALL': 'Compression Call - 圧縮呼び出し',
    'CCALL': 'Compression Call - 圧縮呼び出し',
  };
  
  return descriptions[opcodeUpper] || `${opcodeUpper} - サブルーチン呼び出し`;
}

/**
 * サブルーチン呼び出しを抽出する（精緻化版）
 */
export function extractSubroutineCalls(lines: AssemblyLine[]): SubroutineCall[] {
  const calls: SubroutineCall[] = [];

  lines.forEach(line => {
    if (!line.opcode) {
      return;
    }

    const opcodeUpper = line.opcode.toUpperCase();
    
    // サブルーチン呼び出し命令を検出
    if (CALL_OPCODES.includes(opcodeUpper)) {
      const callType = getCallType(opcodeUpper);
      const callMethod = getCallMethod(opcodeUpper, line.operands);
      const targetLabel = extractTargetLabel(line.operands, opcodeUpper);
      
      // リンケージレジスタを抽出
      let linkageRegister: string | undefined;
      if (['BAL', 'BAS', 'BRAS', 'BRASL', 'CALL'].includes(opcodeUpper)) {
        linkageRegister = extractRegisterName(line.operands, 0) || undefined;
      } else if (['BALR', 'BASR', 'CALLR'].includes(opcodeUpper)) {
        linkageRegister = extractRegisterName(line.operands, 0) || undefined;
      }
      
      // ベースレジスタを抽出（第2オペランド）
      let baseRegister: string | undefined;
      if (['BAL', 'BAS', 'BRAS', 'BRASL'].includes(opcodeUpper)) {
        // 第2オペランドがレジスタの場合（シングルクォーテーション対応）
        const parts = line.operands ? splitOperands(line.operands) : [];
        if (parts.length > 1) {
          const secondPart = parts[1].trim();
          if (/^[GR]?[0-9]{1,2}$/i.test(secondPart)) {
            baseRegister = extractRegisterName(line.operands, 1) || undefined;
          }
        }
      }

      calls.push({
        callerLine: line.lineNumber,
        targetLabel: targetLabel || undefined,
        opcode: opcodeUpper,
        callType,
        callMethod,
        linkageRegister,
        baseRegister,
        operands: line.operands,
        description: getDescription(opcodeUpper, callType),
      });
    }
  });

  return calls.sort((a, b) => a.callerLine - b.callerLine);
}
