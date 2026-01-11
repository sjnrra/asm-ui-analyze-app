import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { FlowChartFullscreen } from './components/FlowChart/FlowChartFullscreen';
import { UnresolvedReferenceListFullscreen } from './components/UnresolvedReferenceList/UnresolvedReferenceListFullscreen';
import { FlowGraph } from './types';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

// URLパラメータでページタイプを判定
const urlParams = new URLSearchParams(window.location.search);
const page = urlParams.get('page');

const isFlowchartPage = window.location.pathname === '/flowchart.html' || 
                        page === 'flowchart' ||
                        window.location.hash === '#flowchart';

const isUnresolvedPage = page === 'unresolved' || window.location.hash === '#unresolved';

if (isFlowchartPage) {
  // フローチャートページの場合
  const flowGraphData = sessionStorage.getItem('flowGraphData');
  
  if (!flowGraphData) {
    root.render(
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        flexDirection: 'column',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <h1 style={{ color: '#666', marginBottom: '16px' }}>データが見つかりません</h1>
        <p style={{ color: '#999' }}>メインページから制御フロー図を開いてください。</p>
      </div>
    );
  } else {
    try {
      const flowGraph: FlowGraph = JSON.parse(flowGraphData);
      root.render(
        <React.StrictMode>
          <FlowChartFullscreen flowGraph={flowGraph} />
        </React.StrictMode>
      );
    } catch (error) {
      root.render(
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '100vh',
          flexDirection: 'column',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
          <h1 style={{ color: '#666', marginBottom: '16px' }}>データの読み込みに失敗しました</h1>
          <p style={{ color: '#999' }}>エラー: {error instanceof Error ? error.message : '不明なエラー'}</p>
        </div>
      );
    }
  }
} else if (isUnresolvedPage) {
  // 参照先不明ページの場合
  root.render(
    <React.StrictMode>
      <UnresolvedReferenceListFullscreen />
    </React.StrictMode>
  );
} else {
  // 通常のアプリケーションページ
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
