// アセンブリパーサーのカスタムフック

import { useMemo, useEffect } from 'react';
import { ParsedAssembly } from '../types';
import { parseAssembly, extractOpcodeUsages } from '../utils/parser';
import { extractSymbols } from '../utils/symbolAnalyzer';
import { buildFlowGraph } from '../utils/flowAnalyzer';
import { extractRegisterUsages } from '../utils/registerAnalyzer';
import { extractStorageDefinitions } from '../utils/storageAnalyzer';
import { detectLoops } from '../utils/loopAnalyzer';
import { extractSubroutineCalls } from '../utils/subroutineAnalyzer';
import { detectUnresolvedReferences } from '../utils/unresolvedReferenceAnalyzer';
import { getOpcodeSet } from '../utils/opcodeDatabase';

/**
 * アセンブリソースをパースするカスタムフック
 */
export function useAssemblyParser(source: string): ParsedAssembly | null {
  // オペコードリストを事前に読み込む
  useEffect(() => {
    getOpcodeSet().catch(err => {
      console.warn('オペコードリストの読み込みに失敗しました:', err);
    });
  }, []);

  return useMemo(() => {
    if (!source.trim()) {
      return null;
    }

    try {
      const lines = parseAssembly(source);
      
      let symbols: Map<string, any>;
      try {
        symbols = extractSymbols(lines);
      } catch (error) {
        console.error('[解析エラー] シンボル抽出に失敗しました:', error);
        symbols = new Map();
      }

      let opcodeUsages: any[];
      try {
        opcodeUsages = extractOpcodeUsages(lines);
      } catch (error) {
        console.error('[解析エラー] オペコード使用状況抽出に失敗しました:', error);
        opcodeUsages = [];
      }

      let flowGraph: any;
      try {
        flowGraph = buildFlowGraph(lines);
      } catch (error) {
        console.error('[解析エラー] 制御フローグラフ構築に失敗しました:', error);
        flowGraph = { nodes: [], edges: [] };
      }

      let registerUsages: any[];
      try {
        registerUsages = extractRegisterUsages(lines);
      } catch (error) {
        console.error('[解析エラー] レジスタ使用状況抽出に失敗しました:', error);
        registerUsages = [];
      }

      let storageDefinitions: any[];
      try {
        storageDefinitions = extractStorageDefinitions(lines);
      } catch (error) {
        console.error('[解析エラー] ストレージ定義抽出に失敗しました:', error);
        storageDefinitions = [];
      }

      let loops: any[];
      try {
        loops = detectLoops(flowGraph, lines);
      } catch (error) {
        console.error('[解析エラー] ループ検出に失敗しました:', error);
        loops = [];
      }

      let subroutineCalls: any[];
      try {
        subroutineCalls = extractSubroutineCalls(lines);
      } catch (error) {
        console.error('[解析エラー] サブルーチン呼び出し抽出に失敗しました:', error);
        subroutineCalls = [];
      }

      let unresolvedReferences: any[];
      try {
        unresolvedReferences = detectUnresolvedReferences(lines, symbols, storageDefinitions, subroutineCalls);
      } catch (error) {
        console.error('[解析エラー] 未解決参照検出に失敗しました:', error);
        unresolvedReferences = [];
      }

      return {
        lines,
        symbols,
        opcodeUsages,
        flowGraph,
        registerUsages,
        storageDefinitions,
        loops,
        subroutineCalls,
        unresolvedReferences,
      };
    } catch (error) {
      console.error('[解析エラー] アセンブリ解析中に予期しないエラーが発生しました:', {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      return null;
    }
  }, [source]);
}
