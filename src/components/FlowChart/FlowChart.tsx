// 制御フロー図コンポーネント

import React, { useRef, useEffect, useMemo } from 'react';
import { FlowGraph } from '../../types';
import './FlowChart.css';

interface FlowChartProps {
  flowGraph: FlowGraph;
  onNodeClick?: (lineNumber: number) => void;
  selectedLineNumber?: number;
}

export const FlowChart: React.FC<FlowChartProps> = ({
  flowGraph,
  onNodeClick,
  selectedLineNumber,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // エッジをグループ化（同じソースノードからのエッジをまとめる）
  const edgesBySource = useMemo(() => {
    const grouped = new Map<string, typeof flowGraph.edges>();
    flowGraph.edges.forEach(edge => {
      if (!grouped.has(edge.source)) {
        grouped.set(edge.source, []);
      }
      grouped.get(edge.source)!.push(edge);
    });
    return grouped;
  }, [flowGraph.edges]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) {
      return;
    }

    const svg = svgRef.current;
    const container = containerRef.current;
    
    // ノードとエッジの描画領域を計算（中央揃えを考慮）
    const padding = 50;
    const minNodeX = Math.min(...flowGraph.nodes.map(n => n.x || 0), 0);
    const maxNodeX = Math.max(...flowGraph.nodes.map(n => (n.x || 0) + 400), 0);
    const graphWidth = maxNodeX - minNodeX;
    const svgWidth = Math.max(800, graphWidth + 100);
    const maxY = Math.max(...flowGraph.nodes.map(n => (n.y || 0) + 80), 400);
    
    svg.setAttribute('width', String(svgWidth + padding));
    svg.setAttribute('height', String(maxY + padding));
    container.style.width = `${svgWidth + padding}px`;
    container.style.height = `${maxY + padding}px`;
  }, [flowGraph]);

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'start':
        return '#52c41a'; // 緑
      case 'end':
        return '#ff4d4f'; // 赤
      case 'conditional':
        return '#d4a574'; // 茶色（ダイヤモンド用）
      case 'enter':
        return '#389e0d'; // 濃い緑
      case 'exit':
        return '#cf1322'; // 濃い赤
      case 'branch':
        return '#faad14'; // オレンジ
      case 'label':
        return '#722ed1'; // 紫
      default:
        return '#8c8c8c'; // グレー（通常処理）
    }
  };

  const getEdgeColor = (type: string) => {
    switch (type) {
      case 'branch':
        return '#52c41a'; // 緑（分岐先/true）
      case 'fallthrough':
        return '#ff4d4f'; // 赤（フォールスルー/false）
      default:
        return '#595959'; // 黒（通常フロー）
    }
  };

  const handleNodeClick = (lineNumber: number) => {
    if (onNodeClick) {
      onNodeClick(lineNumber);
    }
  };

  // エッジの接続点を計算（マーメイド風の滑らかな曲線）
  const calculateEdgePath = (
    sourceNode: { x?: number; y?: number; type: string },
    targetNode: { x?: number; y?: number; type: string },
    edgeIndex: number,
    totalEdges: number
  ) => {
    const sourceX = sourceNode.x || 0;
    const sourceY = sourceNode.y || 0;
    const targetX = targetNode.x || 0;
    const targetY = targetNode.y || 0;

    // ソースノードの接続点（下端）
    let x1 = sourceX + 200; // 中央
    let y1 = sourceY + 30;
    
    if (sourceNode.type === 'conditional') {
      y1 = sourceY + 140; // ダイヤモンドの下端（centerY + size = y + 60 + 80）
    } else {
      y1 = sourceY + 60; // 矩形の下端
    }

    // ターゲットノードの接続点（上端）
    let x2 = targetX + 200; // 中央
    let y2 = targetY + 30;
    
    if (targetNode.type === 'conditional') {
      y2 = targetY - 20; // ダイヤモンドの上端（centerY - size = y + 60 - 80）
    } else {
      y2 = targetY + 30; // 矩形の上端
    }

    // 複数エッジがある場合、横方向にオフセット
    const horizontalOffset = totalEdges > 1 ? (edgeIndex - (totalEdges - 1) / 2) * 25 : 0;
    x1 += horizontalOffset;
    x2 += horizontalOffset;

    // マーメイド風の滑らかな曲線を計算
    const dy = y2 - y1;
    const dx = x2 - x1;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // 曲線の高さ（距離に応じて調整、マーメイド風に）
    const curveHeight = Math.max(40, distance * 0.3);
    
    // 複数エッジがある場合、曲線の高さを変える
    const verticalOffset = totalEdges > 1 ? (edgeIndex - (totalEdges - 1) / 2) * 20 : 0;

    // ベジェ曲線の制御点（マーメイド風の滑らかなカーブ）
    const cp1x = x1;
    const cp1y = y1 + curveHeight + verticalOffset;
    const cp2x = x2;
    const cp2y = y2 - curveHeight + verticalOffset;

    return {
      path: `M ${x1} ${y1} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`,
    };
  };

  // 最大幅を計算して中央揃えのオフセットを取得
  const minNodeX = Math.min(...flowGraph.nodes.map(n => n.x || 0), 0);
  const maxNodeX = Math.max(...flowGraph.nodes.map(n => (n.x || 0) + 400), 0);
  const graphWidth = maxNodeX - minNodeX;
  const svgWidth = Math.max(800, graphWidth + 100);
  const centerOffset = (svgWidth - graphWidth) / 2 - minNodeX;

  return (
    <div className="flow-chart">
      <div className="flow-chart-header">
        <h3>制御フロー図</h3>
        <div className="flow-chart-legend">
          <span className="legend-item">
            <span className="legend-color" style={{ background: '#52c41a' }}></span>
            開始
          </span>
          <span className="legend-item">
            <span className="legend-color" style={{ background: '#8c8c8c' }}></span>
            通常
          </span>
          <span className="legend-item">
            <span className="legend-color" style={{ background: '#d4a574' }}></span>
            条件分岐
          </span>
          <span className="legend-item">
            <span className="legend-color" style={{ background: '#389e0d' }}></span>
            サブルーチン開始
          </span>
          <span className="legend-item">
            <span className="legend-color" style={{ background: '#cf1322' }}></span>
            サブルーチン終了
          </span>
          <span className="legend-item">
            <span className="legend-color" style={{ background: '#ff4d4f' }}></span>
            終了
          </span>
        </div>
      </div>
      <div className="flow-chart-container" ref={containerRef}>
        <svg ref={svgRef} className="flow-chart-svg">
          {/* 矢印マーカー */}
          <defs>
            <marker
              id="arrowhead-normal"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="2.5"
              orient="auto"
            >
              <path d="M 0,0 L 8,2.5 L 0,5 Z" fill="#595959" />
            </marker>
            <marker
              id="arrowhead-branch"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="2.5"
              orient="auto"
            >
              <path d="M 0,0 L 8,2.5 L 0,5 Z" fill="#52c41a" />
            </marker>
            <marker
              id="arrowhead-fallthrough"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="2.5"
              orient="auto"
            >
              <path d="M 0,0 L 8,2.5 L 0,5 Z" fill="#ff4d4f" />
            </marker>
          </defs>

          {/* エッジとノードを中央揃えのグループで囲む */}
          <g transform={`translate(${centerOffset}, 0)`}>
            {/* エッジを先に描画（ノードの下に表示） */}
            {Array.from(edgesBySource.entries()).flatMap(([sourceId, edges]) => {
              const sourceNode = flowGraph.nodes.find(n => n.id === sourceId);
              if (!sourceNode) return [];

              return edges.map((edge, index) => {
                const targetNode = flowGraph.nodes.find(n => n.id === edge.target);
                
                if (!targetNode) {
                  return null;
                }

                const { path } = calculateEdgePath(
                  sourceNode,
                  targetNode,
                  index,
                  edges.length
                );

                const edgeColor = getEdgeColor(edge.type);
                const strokeWidth = edge.type === 'branch' || edge.type === 'fallthrough' ? 2 : 1.5;

                const markerId = edge.type === 'branch' ? 'arrowhead-branch' : 
                               edge.type === 'fallthrough' ? 'arrowhead-fallthrough' : 
                               'arrowhead-normal';

                return (
                  <g key={edge.id}>
                    <path
                      d={path}
                      fill="none"
                      stroke={edgeColor}
                      strokeWidth={strokeWidth}
                      markerEnd={`url(#${markerId})`}
                      className="flow-edge"
                    />
                  </g>
                );
              });
            })}

            {/* ノードを描画 */}
            {flowGraph.nodes.map(node => {
              const x = node.x || 0;
              const y = node.y || 0;
              const color = getNodeColor(node.type);

              // 条件分岐はダイヤモンド型
              if (node.type === 'conditional') {
                const size = 80;
                const centerX = x + 200;
                const centerY = y + 60;
                return (
                  <g key={node.id}>
                    <polygon
                      points={`${centerX},${centerY - size} ${centerX + size},${centerY} ${centerX},${centerY + size} ${centerX - size},${centerY}`}
                      fill={color}
                      stroke="#fff"
                      strokeWidth={2}
                      className="flow-node"
                      onClick={() => handleNodeClick(node.lineNumber)}
                      style={{ cursor: 'pointer' }}
                    />
                    <text
                      x={centerX}
                      y={centerY + 4}
                      fill="#000"
                      fontSize="10"
                      textAnchor="middle"
                      fontWeight="500"
                      className="node-text"
                      onClick={() => handleNodeClick(node.lineNumber)}
                      style={{ cursor: 'pointer' }}
                    >
                      {node.label}
                    </text>
                    <text
                      x={centerX}
                      y={centerY + size + 15}
                      fill="rgba(0, 0, 0, 0.6)"
                      fontSize="9"
                      textAnchor="middle"
                      className="node-line-number"
                      onClick={() => handleNodeClick(node.lineNumber)}
                      style={{ cursor: 'pointer' }}
                    >
                      Line {node.lineNumber}
                    </text>
                  </g>
                );
              }

              // その他は矩形型（マーメイド風に角丸を大きく）
              return (
                <g key={node.id}>
                  <rect
                    x={x}
                    y={y}
                    width={400}
                    height={60}
                    fill={color}
                    stroke="#fff"
                    strokeWidth={2}
                    rx={8}
                    ry={8}
                    className="flow-node"
                    onClick={() => handleNodeClick(node.lineNumber)}
                    style={{ cursor: 'pointer' }}
                  />
                  <text
                    x={x + 200}
                    y={y + 25}
                    fill="#000"
                    fontSize="11"
                    textAnchor="middle"
                    fontWeight="500"
                    className="node-text"
                    onClick={() => handleNodeClick(node.lineNumber)}
                    style={{ cursor: 'pointer' }}
                  >
                    {node.label}
                  </text>
                  <text
                    x={x + 200}
                    y={y + 45}
                    fill="rgba(0, 0, 0, 0.7)"
                    fontSize="9"
                    textAnchor="middle"
                    className="node-line-number"
                    onClick={() => handleNodeClick(node.lineNumber)}
                    style={{ cursor: 'pointer' }}
                  >
                    Line {node.lineNumber}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};
