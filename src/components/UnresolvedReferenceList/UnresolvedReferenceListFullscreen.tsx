// 参照先不明一覧全画面表示コンポーネント

import React, { useEffect, useState } from 'react';
import { UnresolvedReferenceList } from './UnresolvedReferenceList';
import { UnresolvedReference } from '../../types';
import './UnresolvedReferenceListFullscreen.css';

export const UnresolvedReferenceListFullscreen: React.FC = () => {
  const [unresolvedReferences, setUnresolvedReferences] = useState<UnresolvedReference[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedData = sessionStorage.getItem('unresolvedReferencesData');
      if (storedData) {
        const parsedReferences: UnresolvedReference[] = JSON.parse(storedData);
        setUnresolvedReferences(parsedReferences);
      } else {
        setError('参照先不明データが見つかりませんでした。');
      }
    } catch (e) {
      console.error('Failed to parse unresolvedReferencesData from sessionStorage', e);
      setError('参照先不明データの読み込み中にエラーが発生しました。');
    }
  }, []);

  useEffect(() => {
    // ページタイトルを設定
    document.title = '参照先不明 - z/OS アセンブリ解析ツール';
  }, []);

  if (error) {
    return <div className="unresolved-reference-fullscreen-error">{error}</div>;
  }

  if (unresolvedReferences.length === 0 && !error) {
    return <div className="unresolved-reference-fullscreen-loading">参照先不明データを読み込み中...</div>;
  }

  return (
    <div className="unresolved-reference-fullscreen-container">
      <div className="unresolved-reference-fullscreen-header">
        <h1>参照先不明</h1>
        <span className="unresolved-reference-fullscreen-count">{unresolvedReferences.length} 個</span>
      </div>
      <div className="unresolved-reference-fullscreen-content">
        <UnresolvedReferenceList
          unresolvedReferences={unresolvedReferences}
          onReferenceClick={undefined}
          selectedReference={undefined}
        />
      </div>
    </div>
  );
};
