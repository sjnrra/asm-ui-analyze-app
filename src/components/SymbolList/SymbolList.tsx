// シンボル一覧コンポーネント（精緻化版）

import React from 'react';
import { Symbol } from '../../types';
import './SymbolList.css';

interface SymbolListProps {
  symbols: Map<string, Symbol>;
  onSymbolClick?: (symbol: Symbol) => void;
  selectedSymbolName?: string;
}

export const SymbolList: React.FC<SymbolListProps> = ({
  symbols,
  onSymbolClick,
  selectedSymbolName,
}) => {
  const symbolArray = Array.from(symbols.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const handleSymbolClick = (symbol: Symbol) => {
    if (onSymbolClick) {
      onSymbolClick(symbol);
    }
  };

  const getTypeLabel = (type: Symbol['type']): string => {
    switch (type) {
      case 'csect':
        return 'CSECT';
      case 'dsect':
        return 'DSECT';
      case 'equ':
        return 'EQU';
      case 'storage':
        return 'Storage';
      case 'entry':
        return 'Entry';
      case 'external':
        return 'External';
      case 'label':
        return 'Label';
      default:
        return 'Unknown';
    }
  };

  const getTypeClass = (type: Symbol['type']): string => {
    return `symbol-type-${type}`;
  };

  return (
    <div className="symbol-list">
      <div className="symbol-list-header">
        <h3>シンボル一覧</h3>
        <span className="symbol-count">{symbolArray.length} 個</span>
      </div>
      <div className="symbol-list-content">
        {symbolArray.length === 0 ? (
          <div className="symbol-list-empty">シンボルが見つかりません</div>
        ) : (
          <table className="symbol-table">
            <thead>
              <tr>
                <th>シンボル名</th>
                <th>種類</th>
                <th>定義行</th>
                <th>参照数</th>
                <th>説明</th>
              </tr>
            </thead>
            <tbody>
              {symbolArray.map(symbol => (
                <tr
                  key={symbol.name}
                  className={
                    selectedSymbolName === symbol.name ? 'symbol-row selected' : 'symbol-row'
                  }
                  onClick={() => handleSymbolClick(symbol)}
                >
                  <td className="symbol-name">{symbol.name}</td>
                  <td className="symbol-type">
                    <span className={`symbol-type-badge ${getTypeClass(symbol.type)}`}>
                      {getTypeLabel(symbol.type)}
                    </span>
                  </td>
                  <td className="symbol-line">{symbol.lineNumber}</td>
                  <td className="symbol-refs">{symbol.references.length}</td>
                  <td className="symbol-description">{symbol.description || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
