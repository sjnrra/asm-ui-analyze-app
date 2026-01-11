// アセンブリソースの型定義

/**
 * アセンブリ命令の行
 */
export interface AssemblyLine {
  /** 行番号 */
  lineNumber: number;
  /** ラベル（シンボル） */
  label?: string;
  /** オペコード */
  opcode?: string;
  /** オペランド */
  operands?: string;
  /** コメント */
  comment?: string;
  /** 元のソース行 */
  rawLine: string;
}

/**
 * シンボル（ラベル）の定義
 */
export interface Symbol {
  /** シンボル名 */
  name: string;
  /** 定義されている行番号 */
  lineNumber: number;
  /** 参照されている行番号のリスト */
  references: number[];
  /** シンボルの種類 */
  type: 'label' | 'csect' | 'dsect' | 'equ' | 'storage' | 'external' | 'entry' | 'unknown';
  /** 定義のオペコード（CSECT、DSECT、EQU、DC、DSなど） */
  opcode?: string;
  /** 定義のオペランド */
  operands?: string;
  /** 説明/コメント */
  description?: string;
  /** スコープ（内部/外部） */
  scope?: 'internal' | 'external';
}

/**
 * オペコードの使用状況
 */
export interface OpcodeUsage {
  /** オペコード名 */
  opcode: string;
  /** 使用回数 */
  count: number;
  /** 使用されている行番号のリスト */
  lineNumbers: number[];
  /** オペコードの説明（日本語） */
  description?: string;
}

/**
 * 制御フローグラフのノード
 */
export interface FlowNode {
  /** ノードID */
  id: string;
  /** 対応する行番号 */
  lineNumber: number;
  /** ノードのラベル（表示用） */
  label: string;
  /** オペコード */
  opcode?: string;
  /** ノードの種類 */
  type: 'start' | 'normal' | 'branch' | 'conditional' | 'enter' | 'exit' | 'end' | 'label';
  /** X座標（グラフ配置用） */
  x?: number;
  /** Y座標（グラフ配置用） */
  y?: number;
}

/**
 * 制御フローグラフのエッジ
 */
export interface FlowEdge {
  /** エッジID */
  id: string;
  /** ソースノードID */
  source: string;
  /** ターゲットノードID */
  target: string;
  /** エッジのラベル（条件分岐など） */
  label?: string;
  /** エッジの種類 */
  type: 'normal' | 'branch' | 'fallthrough';
}

/**
 * 制御フローグラフ
 */
export interface FlowGraph {
  /** ノードのリスト */
  nodes: FlowNode[];
  /** エッジのリスト */
  edges: FlowEdge[];
}

/**
 * レジスタの使用状況
 */
export interface RegisterUsage {
  /** レジスタ名（R0-R15, GR0-GR15など） */
  register: string;
  /** 読み取りが行われる行番号のリスト */
  reads: number[];
  /** 書き込みが行われる行番号のリスト */
  writes: number[];
}

/**
 * ストレージ定義（DS/DC命令）
 */
export interface StorageDefinition {
  /** ラベル名 */
  label: string;
  /** 定義されている行番号 */
  lineNumber: number;
  /** ストレージ型（DS, DCなど） */
  type: string;
  /** ストレージ定義の内容 */
  definition: string;
  /** 長さ（バイト数、推定） */
  length?: number;
}

/**
 * ループ構造
 */
export interface LoopStructure {
  /** ループの開始行番号 */
  startLine: number;
  /** ループの終了行番号 */
  endLine: number;
  /** ループの開始ラベル */
  startLabel?: string;
  /** ループの終了ラベル */
  endLabel?: string;
  /** ループの種類 */
  type: 'while' | 'do-while' | 'for' | 'count-based' | 'index-based' | 'unknown';
  /** ループ命令のオペコード（BCT, BXH, BXLEなど） */
  loopOpcode?: string;
  /** ループ命令の行番号 */
  loopInstructionLine?: number;
  /** ループカウンター/インデックスレジスタ（BCT, BXH, BXLEなどの第1オペランド） */
  counterRegister?: string;
  /** ループ条件レジスタ/値（BXH, BXLEなどの第2オペランド） */
  conditionRegister?: string;
  /** ループの説明 */
  description?: string;
}

/**
 * サブルーチン呼び出し情報
 */
export interface SubroutineCall {
  /** 呼び出し元の行番号 */
  callerLine: number;
  /** 呼び出し先のラベル */
  targetLabel?: string;
  /** 呼び出しオペコード */
  opcode: string;
  /** 呼び出しの種類 */
  callType: 'linkage' | 'program-call' | 'monitor-call' | 'supervisor-call' | 'compression-call' | 'unknown';
  /** リンケージレジスタ（戻りアドレスを保存するレジスタ） */
  linkageRegister?: string;
  /** ベースレジスタ（呼び出し先のベースレジスタ） */
  baseRegister?: string;
  /** 呼び出し方法（直接/間接） */
  callMethod: 'direct' | 'indirect' | 'register' | 'unknown';
  /** オペランドの完全な内容 */
  operands?: string;
  /** 呼び出しの説明 */
  description?: string;
}

/**
 * 未解決の参照（参照先不明）
 */
export interface UnresolvedReference {
  /** 参照されている名前（シンボル名、ラベル名など） */
  name: string;
  /** 参照されている行番号のリスト */
  referenceLines: number[];
  /** 参照の種類 */
  type: 'symbol' | 'storage' | 'subroutine' | 'label';
  /** 参照の説明 */
  description?: string;
}

/**
 * パースされたアセンブリソース
 */
export interface ParsedAssembly {
  /** パースされた行のリスト */
  lines: AssemblyLine[];
  /** シンボルマップ */
  symbols: Map<string, Symbol>;
  /** オペコード使用状況のリスト */
  opcodeUsages: OpcodeUsage[];
  /** 制御フローグラフ */
  flowGraph: FlowGraph;
  /** レジスタ使用状況のリスト */
  registerUsages: RegisterUsage[];
  /** ストレージ定義のリスト */
  storageDefinitions: StorageDefinition[];
  /** ループ構造のリスト */
  loops: LoopStructure[];
  /** サブルーチン呼び出しのリスト */
  subroutineCalls: SubroutineCall[];
  /** 未解決の参照（参照先不明）のリスト */
  unresolvedReferences: UnresolvedReference[];
}
