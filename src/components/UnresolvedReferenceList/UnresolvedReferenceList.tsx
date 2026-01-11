// 未解決参照一覧コンポーネント

import React from 'react';
import { UnresolvedReference } from '../../types';
import './UnresolvedReferenceList.css';

interface UnresolvedReferenceListProps {
  unresolvedReferences: UnresolvedReference[];
  onReferenceClick?: (reference: UnresolvedReference, lineNumber: number) => void;
  selectedReference?: UnresolvedReference;
}

export const UnresolvedReferenceList: React.FC<UnresolvedReferenceListProps> = ({
  unresolvedReferences,
  onReferenceClick,
  selectedReference,
}) => {
  const handleReferenceClick = (reference: UnresolvedReference, lineNumber: number) => {
    if (onReferenceClick) {
      onReferenceClick(reference, lineNumber);
    }
  };

  const getTypeLabel = (type: UnresolvedReference['type']): string => {
    switch (type) {
      case 'symbol':
        return 'シンボル';
      case 'storage':
        return 'ストレージ';
      case 'subroutine':
        return 'サブルーチン';
      case 'label':
        return 'ラベル';
      default:
        return '不明';
    }
  };

  const getTypeClass = (type: UnresolvedReference['type']): string => {
    return `unresolved-type-${type}`;
  };

  if (unresolvedReferences.length === 0) {
    return (
      <div className="unresolved-reference-list">
        <div className="unresolved-reference-list-header">
          <h3>参照先不明</h3>
          <span className="unresolved-reference-count">0 個</span>
        </div>
        <div className="unresolved-reference-list-empty">
          <p>参照先不明の項目はありません</p>
        </div>
      </div>
    );
  }

  return (
    <div className="unresolved-reference-list">
      <div className="unresolved-reference-list-header">
        <h3>参照先不明</h3>
        <span className="unresolved-reference-count">{unresolvedReferences.length} 個</span>
      </div>
      <div className="unresolved-reference-list-content">
        <table className="unresolved-reference-table">
          <thead>
            <tr>
              <th>名前</th>
              <th>種類</th>
              <th>参照行</th>
              <th>説明</th>
            </tr>
          </thead>
          <tbody>
            {unresolvedReferences.map((reference, index) => (
              <tr
                key={`${reference.name}-${index}`}
                className={
                  selectedReference && selectedReference.name === reference.name
                    ? 'unresolved-reference-row selected'
                    : 'unresolved-reference-row'
                }
              >
                <td className="unresolved-reference-name">{reference.name}</td>
                <td className="unresolved-reference-type">
                  <span className={`unresolved-reference-type-badge ${getTypeClass(reference.type)}`}>
                    {getTypeLabel(reference.type)}
                  </span>
                </td>
                <td className="unresolved-reference-lines">
                  {reference.referenceLines.length > 0 ? (
                    <div className="unresolved-reference-lines-list">
                      {reference.referenceLines.map((lineNum) => (
                        <span
                          key={lineNum}
                          className="unresolved-reference-line-number"
                          onClick={() => handleReferenceClick(reference, lineNum)}
                          title={`Line ${lineNum}`}
                        >
                          {lineNum}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="unresolved-reference-none">-</span>
                  )}
                </td>
                <td className="unresolved-reference-description">{reference.description || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
