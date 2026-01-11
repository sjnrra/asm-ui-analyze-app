// オペコード一覧コンポーネント

import React from 'react';
import { OpcodeUsage } from '../../types';
import { OPCODE_CATEGORIES } from '../../utils/assemblerTypes';
import { isKnownOpcode } from '../../utils/opcodeDatabase';
import './OpcodeList.css';

interface OpcodeListProps {
  opcodeUsages: OpcodeUsage[];
  onOpcodeClick?: (opcode: OpcodeUsage) => void;
  selectedOpcode?: string;
}

export const OpcodeList: React.FC<OpcodeListProps> = ({
  opcodeUsages,
  onOpcodeClick,
  selectedOpcode,
}) => {
  const getCategory = (opcode: string): string => {
    // OPCODE_CATEGORIESに登録されている場合はそのカテゴリを返す
    if (OPCODE_CATEGORIES[opcode]) {
      return OPCODE_CATEGORIES[opcode];
    }
    // zArch.txtに記載がない（既知のオペコードでない）場合は「不明」
    if (!isKnownOpcode(opcode)) {
      return 'unknown';
    }
    // 既知のオペコードだがカテゴリが未定義の場合は「その他」
    return 'other';
  };

  const getCategoryLabel = (category: string): string => {
    const labels: Record<string, string> = {
      branch: '分岐',
      arithmetic: '算術',
      logical: '論理',
      'data-movement': 'データ移動',
      control: '制御',
      system: 'システム',
      other: 'その他',
      unknown: '不明',
    };
    return labels[category] || category;
  };

  const handleOpcodeClick = (opcode: OpcodeUsage) => {
    if (onOpcodeClick) {
      onOpcodeClick(opcode);
    }
  };

  return (
    <div className="opcode-list">
      <div className="opcode-list-header">
        <h3>オペコード一覧</h3>
        <span className="opcode-count">{opcodeUsages.length} 種類</span>
      </div>
      <div className="opcode-list-content">
        {opcodeUsages.length === 0 ? (
          <div className="opcode-list-empty">オペコードが見つかりません</div>
        ) : (
          <table className="opcode-table">
            <thead>
              <tr>
                <th>オペコード</th>
                <th>カテゴリ</th>
                <th>説明</th>
                <th>使用回数</th>
                <th>使用行数</th>
              </tr>
            </thead>
            <tbody>
              {opcodeUsages.map(opcode => {
                const category = getCategory(opcode.opcode);
                const isSelected = selectedOpcode === opcode.opcode;

                return (
                  <tr
                    key={opcode.opcode}
                    className={isSelected ? 'opcode-row selected' : 'opcode-row'}
                    onClick={() => handleOpcodeClick(opcode)}
                  >
                    <td className="opcode-name">{opcode.opcode}</td>
                    <td className="opcode-category">
                      <span className={`category-badge category-${category}`}>
                        {getCategoryLabel(category)}
                      </span>
                    </td>
                    <td className="opcode-description">{opcode.description || '-'}</td>
                    <td className="opcode-count-cell">{opcode.count}</td>
                    <td className="opcode-lines">
                      {opcode.lineNumbers.length > 5
                        ? `${opcode.lineNumbers.slice(0, 5).join(', ')}, ... (+${
                            opcode.lineNumbers.length - 5
                          })`
                        : opcode.lineNumbers.join(', ')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
