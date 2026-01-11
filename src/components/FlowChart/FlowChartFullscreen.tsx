// 制御フロー図全画面表示コンポーネント

import React, { useEffect } from 'react';
import { FlowChart } from './FlowChart';
import { FlowGraph } from '../../types';
import './FlowChartFullscreen.css';

interface FlowChartFullscreenProps {
  flowGraph: FlowGraph;
}

export const FlowChartFullscreen: React.FC<FlowChartFullscreenProps> = ({ flowGraph }) => {
  useEffect(() => {
    // ページタイトルを設定
    document.title = '制御フロー図 - z/OS アセンブリ解析ツール';
  }, []);

  return (
    <div className="FlowChartFullscreen">
      <div className="FlowChartFullscreen-header">
        <h1>制御フロー図</h1>
      </div>
      <div className="FlowChartFullscreen-content">
        <FlowChart
          flowGraph={flowGraph}
          onNodeClick={undefined}
          selectedLineNumber={undefined}
        />
      </div>
    </div>
  );
};
