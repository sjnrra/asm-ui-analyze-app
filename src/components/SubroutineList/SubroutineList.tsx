// サブルーチン呼び出し一覧コンポーネント

import React from 'react';
import { SubroutineCall } from '../../types';
import './SubroutineList.css';

interface SubroutineListProps {
  subroutineCalls: SubroutineCall[];
  onSubroutineClick?: (call: SubroutineCall) => void;
  selectedCall?: SubroutineCall;
}

export const SubroutineList: React.FC<SubroutineListProps> = ({
  subroutineCalls,
  onSubroutineClick,
  selectedCall,
}) => {
  if (subroutineCalls.length === 0) {
    return (
      <div className="subroutine-list">
        <div className="subroutine-list-header">
          <h3>サブルーチン呼び出し</h3>
        </div>
        <div className="subroutine-list-empty">
          <p>サブルーチン呼び出しが見つかりませんでした</p>
        </div>
      </div>
    );
  }

  const handleSubroutineClick = (call: SubroutineCall) => {
    if (onSubroutineClick) {
      onSubroutineClick(call);
    }
  };

  return (
    <div className="subroutine-list">
      <div className="subroutine-list-header">
        <h3>サブルーチン呼び出し</h3>
        <span className="subroutine-list-count">{subroutineCalls.length}個</span>
      </div>
      <div className="subroutine-list-content">
        <table className="subroutine-table">
          <thead>
            <tr>
              <th>行</th>
              <th>オペコード</th>
              <th>種類</th>
              <th>ターゲット</th>
              <th>リンケージ</th>
              <th>方法</th>
            </tr>
          </thead>
          <tbody>
            {subroutineCalls.map((call, index) => {
              const getCallTypeLabel = (type: string) => {
                const labels: Record<string, string> = {
                  'linkage': 'リンケージ',
                  'program-call': 'プログラム',
                  'monitor-call': 'モニター',
                  'supervisor-call': 'スーパバイザー',
                  'compression-call': '圧縮',
                  'unknown': '不明',
                };
                return labels[type] || type;
              };

              const getCallMethodLabel = (method: string) => {
                const labels: Record<string, string> = {
                  'direct': '直接',
                  'indirect': '間接',
                  'register': 'レジスタ',
                  'unknown': '不明',
                };
                return labels[method] || method;
              };

              return (
                <tr
                  key={`${call.callerLine}-${index}`}
                  className={
                    selectedCall &&
                    selectedCall.callerLine === call.callerLine &&
                    selectedCall.targetLabel === call.targetLabel
                      ? 'selected'
                      : ''
                  }
                  onClick={() => handleSubroutineClick(call)}
                  title={call.description}
                >
                  <td className="subroutine-line">{call.callerLine}</td>
                  <td className="subroutine-opcode">{call.opcode}</td>
                  <td className="subroutine-type">
                    <span className={`call-type-badge call-type-${call.callType}`}>
                      {getCallTypeLabel(call.callType)}
                    </span>
                  </td>
                  <td className="subroutine-target">
                    {call.targetLabel || '-'}
                  </td>
                  <td className="subroutine-linkage">
                    {call.linkageRegister || '-'}
                  </td>
                  <td className="subroutine-method">
                    {getCallMethodLabel(call.callMethod)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
