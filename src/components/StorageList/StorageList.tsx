// ストレージ定義一覧コンポーネント

import React from 'react';
import { StorageDefinition } from '../../types';
import './StorageList.css';

interface StorageListProps {
  storageDefinitions: StorageDefinition[];
  onStorageClick?: (label: string, lineNumber: number) => void;
  selectedLabel?: string;
}

export const StorageList: React.FC<StorageListProps> = ({
  storageDefinitions,
  onStorageClick,
  selectedLabel,
}) => {
  if (storageDefinitions.length === 0) {
    return (
      <div className="storage-list">
        <div className="storage-list-header">
          <h3>ストレージ定義</h3>
        </div>
        <div className="storage-list-empty">
          <p>ストレージ定義が見つかりませんでした</p>
        </div>
      </div>
    );
  }

  const handleStorageClick = (label: string, lineNumber: number) => {
    if (onStorageClick) {
      onStorageClick(label, lineNumber);
    }
  };

  return (
    <div className="storage-list">
      <div className="storage-list-header">
        <h3>ストレージ定義</h3>
        <span className="storage-list-count">{storageDefinitions.length}個</span>
      </div>
      <div className="storage-list-content">
        <table className="storage-table">
          <thead>
            <tr>
              <th>ラベル</th>
              <th>型</th>
              <th>定義</th>
              <th>長さ</th>
              <th>行</th>
            </tr>
          </thead>
          <tbody>
            {storageDefinitions.map(storage => (
              <tr
                key={`${storage.label}-${storage.lineNumber}`}
                className={selectedLabel === storage.label ? 'selected' : ''}
                onClick={() => handleStorageClick(storage.label, storage.lineNumber)}
              >
                <td className="storage-label">{storage.label}</td>
                <td className="storage-type">{storage.type}</td>
                <td className="storage-definition">{storage.definition || '-'}</td>
                <td className="storage-length">
                  {storage.length !== undefined ? `${storage.length} bytes` : '-'}
                </td>
                <td className="storage-line">{storage.lineNumber}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
