// ループ構造一覧コンポーネント

import React from 'react';
import { LoopStructure } from '../../types';
import './LoopList.css';

interface LoopListProps {
  loops: LoopStructure[];
  onLoopClick?: (loop: LoopStructure) => void;
  selectedLoop?: LoopStructure;
}

export const LoopList: React.FC<LoopListProps> = ({
  loops,
  onLoopClick,
  selectedLoop,
}) => {
  if (loops.length === 0) {
    return (
      <div className="loop-list">
        <div className="loop-list-header">
          <h3>ループ構造</h3>
        </div>
        <div className="loop-list-empty">
          <p>ループ構造が見つかりませんでした</p>
        </div>
      </div>
    );
  }

  const handleLoopClick = (loop: LoopStructure) => {
    if (onLoopClick) {
      onLoopClick(loop);
    }
  };

  const getLoopTypeLabel = (type: LoopStructure['type']) => {
    switch (type) {
      case 'while':
        return 'While';
      case 'do-while':
        return 'Do-While';
      case 'for':
        return 'For';
      case 'count-based':
        return 'Count';
      case 'index-based':
        return 'Index';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="loop-list">
      <div className="loop-list-header">
        <h3>ループ構造</h3>
        <span className="loop-list-count">{loops.length}個</span>
      </div>
      <div className="loop-list-content">
        <table className="loop-table">
          <thead>
            <tr>
              <th>開始行</th>
              <th>終了行</th>
              <th>命令</th>
              <th>種類</th>
              <th>カウンター</th>
              <th>説明</th>
            </tr>
          </thead>
          <tbody>
            {loops.map((loop, index) => (
              <tr
                key={`${loop.startLine}-${loop.endLine}-${index}`}
                className={
                  selectedLoop &&
                  selectedLoop.startLine === loop.startLine &&
                  selectedLoop.endLine === loop.endLine
                    ? 'selected'
                    : ''
                }
                onClick={() => handleLoopClick(loop)}
                title={loop.description}
              >
                <td className="loop-start">{loop.startLine}</td>
                <td className="loop-end">{loop.endLine}</td>
                <td className="loop-opcode">
                  {loop.loopOpcode ? (
                    <span className="loop-opcode-badge">{loop.loopOpcode}</span>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="loop-type">
                  <span className={`loop-type-badge loop-type-${loop.type}`}>
                    {getLoopTypeLabel(loop.type)}
                  </span>
                </td>
                <td className="loop-counter">
                  {loop.counterRegister ? (
                    <span className="loop-register">{loop.counterRegister}</span>
                  ) : (
                    '-'
                  )}
                  {loop.conditionRegister && (
                    <span className="loop-condition"> / {loop.conditionRegister}</span>
                  )}
                </td>
                <td className="loop-description" title={loop.description}>
                  {loop.description ? (
                    <span className="loop-desc-text">{loop.description}</span>
                  ) : (
                    '-'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
