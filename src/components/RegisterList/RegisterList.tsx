// レジスタ使用状況一覧コンポーネント

import React from 'react';
import { RegisterUsage } from '../../types';
import './RegisterList.css';

interface RegisterListProps {
  registerUsages: RegisterUsage[];
  onRegisterClick?: (register: string, lineNumber: number) => void;
  selectedRegister?: string;
}

export const RegisterList: React.FC<RegisterListProps> = ({
  registerUsages,
  onRegisterClick,
  selectedRegister,
}) => {
  if (registerUsages.length === 0) {
    return (
      <div className="register-list">
        <div className="register-list-header">
          <h3>レジスタ使用状況</h3>
        </div>
        <div className="register-list-empty">
          <p>レジスタの使用が見つかりませんでした</p>
        </div>
      </div>
    );
  }

  const handleRegisterClick = (register: string, lineNumber: number) => {
    if (onRegisterClick) {
      onRegisterClick(register, lineNumber);
    }
  };

  return (
    <div className="register-list">
      <div className="register-list-header">
        <h3>レジスタ使用状況</h3>
        <span className="register-list-count">{registerUsages.length}個</span>
      </div>
      <div className="register-list-content">
        <table className="register-table">
          <thead>
            <tr>
              <th>レジスタ</th>
              <th>読み取り</th>
              <th>書き込み</th>
            </tr>
          </thead>
          <tbody>
            {registerUsages.map(usage => (
              <tr
                key={usage.register}
                className={selectedRegister === usage.register ? 'selected' : ''}
              >
                <td className="register-name">{usage.register}</td>
                <td className="register-reads">
                  {usage.reads.length > 0 ? (
                    <div className="register-lines">
                      {usage.reads.map(lineNum => (
                        <span
                          key={lineNum}
                          className="register-line-number"
                          onClick={() => handleRegisterClick(usage.register, lineNum)}
                          title={`Line ${lineNum}`}
                        >
                          {lineNum}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="register-none">-</span>
                  )}
                </td>
                <td className="register-writes">
                  {usage.writes.length > 0 ? (
                    <div className="register-lines">
                      {usage.writes.map(lineNum => (
                        <span
                          key={lineNum}
                          className="register-line-number"
                          onClick={() => handleRegisterClick(usage.register, lineNum)}
                          title={`Line ${lineNum}`}
                        >
                          {lineNum}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="register-none">-</span>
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
