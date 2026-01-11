// 制御フロー分析エンジン

import { AssemblyLine, FlowNode, FlowEdge, FlowGraph } from '../types';
import { 
  BRANCH_OPCODES, 
  UNCONDITIONAL_BRANCH_OPCODES, 
  CONDITIONAL_BRANCH_OPCODES,
  CALL_OPCODES,
  RETURN_OPCODES 
} from './assemblerTypes';
import { splitOperands } from './operandTokenizer';

/**
 * オペランドからターゲットラベルを抽出する
 */
function extractTargetLabel(operands: string | undefined): string | null {
  if (!operands) {
    return null;
  }

  // 最初のオペランドを取得（シングルクォーテーション対応）
  const parts = splitOperands(operands);
  const firstOperand = parts.length > 0 ? parts[0].trim() : '';
  
  // ラベルの可能性をチェック
  if (firstOperand && /^[A-Z@#$_.][A-Z0-9@#$_.]*$/i.test(firstOperand) && firstOperand.length <= 8) {
    return firstOperand;
  }

  return null;
}

/**
 * コード行かどうかを判定（コメント行や空行を除外）
 */
function isCodeLine(line: AssemblyLine): boolean {
  // コメントのみの行（*で始まる行）は除外
  if (line.rawLine.trim().startsWith('*')) {
    return false;
  }
  // 空行は除外
  if (!line.rawLine.trim()) {
    return false;
  }
  // オペコードまたはラベルがある行はコード行
  return !!(line.opcode || line.label);
}

/**
 * 次の有効なコード行を取得
 */
function getNextCodeLine(lines: AssemblyLine[], currentIndex: number): AssemblyLine | null {
  for (let i = currentIndex + 1; i < lines.length; i++) {
    if (isCodeLine(lines[i])) {
      return lines[i];
    }
  }
  return null;
}

/**
 * 制御フローグラフを生成する
 */
export function buildFlowGraph(lines: AssemblyLine[]): FlowGraph {
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];
  const labelToNodeId = new Map<string, string>();

  // コード行のみをフィルタリング
  const codeLines = lines.filter(line => isCodeLine(line));

  // ノードIDを生成
  const getNodeId = (lineNumber: number) => `node-${lineNumber}`;

  // コード行のみをノードとして作成
  codeLines.forEach(line => {
    const nodeId = getNodeId(line.lineNumber);
    
    // ノードのラベルを生成
    let label = '';
    if (line.label) {
      label = `${line.label}: `;
    }
    if (line.opcode) {
      label += line.opcode;
      if (line.operands) {
        // オペランドが長すぎる場合は省略
        const operands = line.operands.length > 30 ? line.operands.substring(0, 27) + '...' : line.operands;
        label += ` ${operands}`;
      }
    } else if (!line.label) {
      label = line.rawLine.trim().substring(0, 30) || `Line ${line.lineNumber}`;
    }

    // ノードタイプを判定
    let nodeType: FlowNode['type'] = 'normal';
    if (codeLines.indexOf(line) === 0) {
      // 最初のコード行を開始ノードとする
      nodeType = 'start';
    } else if (line.label && !line.opcode) {
      nodeType = 'label';
    } else if (line.opcode) {
      const opcodeUpper = line.opcode.toUpperCase();
      if (CONDITIONAL_BRANCH_OPCODES.includes(opcodeUpper)) {
        nodeType = 'conditional';
      } else if (CALL_OPCODES.includes(opcodeUpper)) {
        nodeType = 'enter';
      } else if (RETURN_OPCODES.includes(opcodeUpper)) {
        nodeType = 'exit';
      } else if (UNCONDITIONAL_BRANCH_OPCODES.includes(opcodeUpper)) {
        nodeType = 'branch';
      }
    }

    nodes.push({
      id: nodeId,
      lineNumber: line.lineNumber,
      label: label.length > 50 ? label.substring(0, 47) + '...' : label,
      opcode: line.opcode,
      type: nodeType,
    });

    // ラベルとノードIDのマッピング
    if (line.label) {
      labelToNodeId.set(line.label, nodeId);
    }
  });

  // エッジを生成（コード行のみを処理）
  for (let i = 0; i < codeLines.length; i++) {
    const line = codeLines[i];
    const currentNodeId = getNodeId(line.lineNumber);
    
    // 現在の行の元の行番号から、次のコード行を探す
    const currentOriginalIndex = lines.findIndex(l => l.lineNumber === line.lineNumber);
    const nextCodeLine = getNextCodeLine(lines, currentOriginalIndex);

    // 分岐命令の処理
    if (line.opcode && BRANCH_OPCODES.includes(line.opcode.toUpperCase())) {
      const targetLabel = extractTargetLabel(line.operands);
      const opcodeUpper = line.opcode.toUpperCase();
      const isUnconditional = UNCONDITIONAL_BRANCH_OPCODES.includes(opcodeUpper);
      const isConditional = CONDITIONAL_BRANCH_OPCODES.includes(opcodeUpper);

      // 分岐先へのエッジ（条件分岐の場合はtrue、無条件分岐の場合は分岐先）
      if (targetLabel && labelToNodeId.has(targetLabel)) {
        const targetNodeId = labelToNodeId.get(targetLabel)!;
        edges.push({
          id: `edge-${line.lineNumber}-to-${targetLabel}`,
          source: currentNodeId,
          target: targetNodeId,
          label: undefined,
          type: isConditional ? 'branch' : 'branch',
        });
      }

      // 無条件分岐の場合は次の行へのエッジは作成しない
      if (isUnconditional) {
        continue;
      }

      // 条件分岐の場合、フォールスルー（次のコード行）へのエッジも追加（false側）
      if (isConditional && nextCodeLine) {
        const nextNodeId = getNodeId(nextCodeLine.lineNumber);
        edges.push({
          id: `edge-${line.lineNumber}-fallthrough`,
          source: currentNodeId,
          target: nextNodeId,
          label: undefined,
          type: 'fallthrough',
        });
      }
    } else {
      // 通常の命令の場合、次のコード行へのエッジを作成
      if (nextCodeLine) {
        const nextNodeId = getNodeId(nextCodeLine.lineNumber);
        edges.push({
          id: `edge-${line.lineNumber}-to-${nextCodeLine.lineNumber}`,
          source: currentNodeId,
          target: nextNodeId,
          type: 'normal',
        });
      }
    }
  }

  // ノードの配置を計算（上から下へのフロー）
  layoutNodes(nodes, edges);

  return { nodes, edges };
}

/**
 * ノードを階層的に配置する（上から下へのフロー）
 */
function layoutNodes(nodes: FlowNode[], edges: FlowEdge[]): void {
  // ノードIDからノードへのマッピング
  const nodeMap = new Map<string, FlowNode>();
  nodes.forEach(node => nodeMap.set(node.id, node));
  
  // 各ノードの階層を計算（BFS、上から下へ）
  const nodeLevels = new Map<string, number>();
  const startNode = nodes.find(n => n.type === 'start') || nodes[0];
  
  if (!startNode) {
    return;
  }
  
  const visited = new Set<string>();
  const queue: { nodeId: string; level: number }[] = [{ nodeId: startNode.id, level: 0 }];
  
  // BFSで階層を計算（通常フローを優先）
  while (queue.length > 0) {
    const { nodeId, level } = queue.shift()!;
    if (visited.has(nodeId)) {
      continue;
    }
    visited.add(nodeId);
    
    // 既に設定されている階層より小さい場合は更新
    const currentLevel = nodeLevels.get(nodeId);
    if (currentLevel === undefined || level < currentLevel) {
      nodeLevels.set(nodeId, level);
    }

    // このノードから出るエッジを処理
    const outgoingEdges = edges.filter(e => e.source === nodeId);
    
    // 通常フロー（normal, fallthrough）を先に処理
    const normalEdges = outgoingEdges.filter(e => e.type === 'normal' || e.type === 'fallthrough');
    const branchEdges = outgoingEdges.filter(e => e.type === 'branch');
    
    // 通常フローを先に処理（次の階層）
    normalEdges.forEach(edge => {
      if (!visited.has(edge.target)) {
        queue.push({ nodeId: edge.target, level: level + 1 });
      }
    });
    
    // 分岐エッジも処理（同じ階層または次の階層）
    branchEdges.forEach(edge => {
      const targetLevel = level + 1;
      if (!visited.has(edge.target)) {
        queue.push({ nodeId: edge.target, level: targetLevel });
      }
    });
  }
  
  // すべてのノードに階層を割り当て（到達できないノードも含む）
  nodes.forEach(node => {
    if (!nodeLevels.has(node.id)) {
      // 到達できないノードは最後の階層+1に配置
      const maxLevel = Math.max(...Array.from(nodeLevels.values()), -1);
      nodeLevels.set(node.id, maxLevel + 1);
    }
  });

  // 各階層のノードを収集
  const levelNodes = new Map<number, FlowNode[]>();
  nodes.forEach(node => {
    const level = nodeLevels.get(node.id) || 0;
    if (!levelNodes.has(level)) {
      levelNodes.set(level, []);
    }
    levelNodes.get(level)!.push(node);
  });

  // ノードを配置（上から下へ、各階層で横方向に配置、中央揃え）
  const NODE_WIDTH = 400;
  const NODE_HEIGHT = 60;
  const HORIZONTAL_SPACING = 450; // ノード間の横方向の間隔
  const VERTICAL_SPACING = 120; // ノード間の縦方向の間隔
  
  // 階層をソート（上から下へ）
  const sortedLevels = Array.from(levelNodes.keys()).sort((a, b) => a - b);
  
  // 最大階層幅を計算
  let maxLevelWidth = 0;
  sortedLevels.forEach(level => {
    const levelNodeList = levelNodes.get(level)!;
    const levelWidth = levelNodeList.length * HORIZONTAL_SPACING;
    if (levelWidth > maxLevelWidth) {
      maxLevelWidth = levelWidth;
    }
  });
  
  sortedLevels.forEach(level => {
    const levelNodeList = levelNodes.get(level)!;
    
    // 階層内でノードを行番号順にソート（左から右へ）
    levelNodeList.sort((a, b) => a.lineNumber - b.lineNumber);
    
    // 階層の幅を計算
    const levelWidth = levelNodeList.length * HORIZONTAL_SPACING;
    // 中央揃えのためのオフセット
    const levelOffset = (maxLevelWidth - levelWidth) / 2;
    
    levelNodeList.forEach((node, index) => {
      // 階層内で中央揃え
      const startX = levelWidth > HORIZONTAL_SPACING 
        ? (levelWidth - HORIZONTAL_SPACING) / 2 
        : 0;
      
      node.x = levelOffset + startX - (levelNodeList.length - 1 - index) * HORIZONTAL_SPACING;
      node.y = 50 + level * VERTICAL_SPACING;
    });
  });
}
