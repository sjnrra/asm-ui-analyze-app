// ループ構造の検出（精緻化版）

import { FlowGraph, LoopStructure, AssemblyLine } from '../types';
import { splitOperandsByComma } from './operandTokenizer';

/**
 * ループ関連のオペコード
 */
const LOOP_OPCODES = {
  COUNT_BASED: ['BCT', 'BCTR', 'BCTG', 'BCTGR', 'BRCT', 'BRCTG', 'BRCTH'],
  INDEX_HIGH: ['BXH', 'BXHG', 'BRXH', 'BRXHG'],
  INDEX_LOW_EQUAL: ['BXLE', 'BXLEG', 'BRXLE', 'BRXLG'],
} as const;

/**
 * オペランドからレジスタ名を抽出
 */
function extractRegisterName(operands: string | undefined, position: number = 0): string | null {
  if (!operands) {
    return null;
  }
  
  // カンマで分割（シングルクォーテーション対応）
  const parts = splitOperandsByComma(operands).map(p => p.trim());
  if (parts.length <= position) {
    return null;
  }
  
  // レジスタ名を抽出（R0-R15, GR0-GR15, または数字のみ）
  const regPart = parts[position];
  const regMatch = regPart.match(/\b([RG]?\d+|R[0-9A-F])\b/i);
  if (regMatch) {
    return regMatch[1].toUpperCase();
  }
  
  // 括弧内のレジスタ（例: D(X,B)）からも抽出を試みる
  const parenMatch = regPart.match(/\(([^,()]+)\)/);
  if (parenMatch) {
    const innerRegMatch = parenMatch[1].match(/\b([RG]?\d+|R[0-9A-F])\b/i);
    if (innerRegMatch) {
      return innerRegMatch[1].toUpperCase();
    }
  }
  
  return null;
}

/**
 * ループ命令から説明を生成
 */
function getLoopDescription(opcode: string, operands: string | undefined): string {
  const opcodeUpper = opcode.toUpperCase();
  
  if (LOOP_OPCODES.COUNT_BASED.includes(opcodeUpper as any)) {
    const counter = extractRegisterName(operands, 0);
    return `カウントベースループ (${counter ? `カウンター: ${counter}` : 'カウンターベース'})`;
  }
  
  if (LOOP_OPCODES.INDEX_HIGH.includes(opcodeUpper as any)) {
    const index = extractRegisterName(operands, 0);
    const limit = extractRegisterName(operands, 1);
    return `インデックス高位分岐ループ (${index ? `インデックス: ${index}` : ''}${limit ? ` 上限: ${limit}` : ''})`;
  }
  
  if (LOOP_OPCODES.INDEX_LOW_EQUAL.includes(opcodeUpper as any)) {
    const index = extractRegisterName(operands, 0);
    const limit = extractRegisterName(operands, 1);
    return `インデックス低位/等値分岐ループ (${index ? `インデックス: ${index}` : ''}${limit ? ` 上限: ${limit}` : ''})`;
  }
  
  return 'ループ構造';
}

/**
 * ループタイプを判定
 */
function getLoopType(opcode: string | undefined, fromNodeType: string, toNodeType: string): LoopStructure['type'] {
  if (!opcode) {
    if (toNodeType === 'conditional') {
      return 'while';
    } else if (fromNodeType === 'conditional') {
      return 'do-while';
    }
    return 'unknown';
  }
  
  const opcodeUpper = opcode.toUpperCase();
  
  if (LOOP_OPCODES.COUNT_BASED.includes(opcodeUpper as any)) {
    return 'count-based';
  }
  
  if (LOOP_OPCODES.INDEX_HIGH.includes(opcodeUpper as any) || 
      LOOP_OPCODES.INDEX_LOW_EQUAL.includes(opcodeUpper as any)) {
    return 'index-based';
  }
  
  if (toNodeType === 'conditional') {
    return 'while';
  } else if (fromNodeType === 'conditional') {
    return 'do-while';
  }
  
  return 'for';
}

/**
 * 制御フローグラフからループ構造を検出する（精緻化版）
 */
export function detectLoops(flowGraph: FlowGraph, lines: AssemblyLine[]): LoopStructure[] {
  const loops: LoopStructure[] = [];
  const nodeMap = new Map(flowGraph.nodes.map(n => [n.id, n]));
  const lineMap = new Map(lines.map(l => [l.lineNumber, l]));
  
  // ノードから後方へのエッジを検出（ループの特徴）
  const backEdges: Array<{ from: string; to: string; edge: typeof flowGraph.edges[0] }> = [];
  
  flowGraph.edges.forEach(edge => {
    const fromNode = nodeMap.get(edge.source);
    const toNode = nodeMap.get(edge.target);
    
    if (!fromNode || !toNode) {
      return;
    }

    // 後方へのエッジ（ループバック）を検出
    if (toNode.y !== undefined && fromNode.y !== undefined && toNode.y <= fromNode.y) {
      backEdges.push({ from: edge.source, to: edge.target, edge });
    }
  });

  // 後方エッジからループ構造を構築
  backEdges.forEach(backEdge => {
    const fromNode = nodeMap.get(backEdge.from);
    const toNode = nodeMap.get(backEdge.to);
    
    if (!fromNode || !toNode) {
      return;
    }

    // ループの開始と終了を決定
    const startLine = Math.min(toNode.lineNumber, fromNode.lineNumber);
    const endLine = Math.max(toNode.lineNumber, fromNode.lineNumber);

    // ループ命令を検出（分岐元ノードのオペコードを確認）
    const loopLine = lineMap.get(fromNode.lineNumber);
    const loopOpcode = loopLine?.opcode?.toUpperCase();
    const loopOperands = loopLine?.operands;
    
    // ループタイプを判定
    const loopType = getLoopType(loopOpcode, fromNode.type, toNode.type);
    
    // ループカウンター/インデックスレジスタを抽出
    let counterRegister: string | undefined;
    let conditionRegister: string | undefined;
    
    if (loopOpcode) {
      counterRegister = extractRegisterName(loopOperands, 0) || undefined;
      if (LOOP_OPCODES.INDEX_HIGH.includes(loopOpcode as any) || 
          LOOP_OPCODES.INDEX_LOW_EQUAL.includes(loopOpcode as any)) {
        conditionRegister = extractRegisterName(loopOperands, 1) || undefined;
      }
    }
    
    // 説明を生成
    const description = loopOpcode ? getLoopDescription(loopOpcode, loopOperands) : undefined;

    // 既存のループと重複していないかチェック
    const isDuplicate = loops.some(
      loop => loop.startLine === startLine && loop.endLine === endLine
    );

    if (!isDuplicate) {
      loops.push({
        startLine,
        endLine,
        startLabel: toNode.label?.match(/^([A-Z0-9_]+):/)?.[1],
        endLabel: fromNode.label?.match(/^([A-Z0-9_]+):/)?.[1],
        type: loopType,
        loopOpcode: loopOpcode,
        loopInstructionLine: fromNode.lineNumber,
        counterRegister,
        conditionRegister,
        description,
      });
    }
  });

  return loops.sort((a, b) => a.startLine - b.startLine);
}
