// オペコードの日本語説明マッピング

/**
 * オペコードの日本語説明マッピング
 */
export const OPCODE_DESCRIPTIONS: Record<string, string> = {
  // 算術演算
  'A': '加算 (Add)',
  'AR': '加算 (Add Register)',
  'AH': '半語加算 (Add Halfword)',
  'AHI': '即値半語加算 (Add Halfword Immediate)',
  'AL': '論理加算 (Add Logical)',
  'ALR': '論理加算 (Add Logical Register)',
  'S': '減算 (Subtract)',
  'SR': '減算 (Subtract Register)',
  'SH': '半語減算 (Subtract Halfword)',
  'SL': '論理減算 (Subtract Logical)',
  'SLR': '論理減算 (Subtract Logical Register)',
  'M': '乗算 (Multiply)',
  'MR': '乗算 (Multiply Register)',
  'MH': '半語乗算 (Multiply Halfword)',
  'D': '除算 (Divide)',
  'DR': '除算 (Divide Register)',
  'AG': '加算 (Add 64-bit)',
  'AGR': '加算 (Add Register 64-bit)',
  'SG': '減算 (Subtract 64-bit)',
  'SGR': '減算 (Subtract Register 64-bit)',
  'MG': '乗算 (Multiply 64-bit)',
  'MGR': '乗算 (Multiply Register 64-bit)',
  'DG': '除算 (Divide 64-bit)',
  'DGR': '除算 (Divide Register 64-bit)',
  
  // 分岐命令
  'B': '分岐 (Branch)',
  'BC': '条件分岐 (Branch on Condition)',
  'BCR': '条件分岐 (Branch on Condition Register)',
  'BE': '等しい場合に分岐 (Branch if Equal)',
  'BER': '等しい場合に分岐 (Branch if Equal Register)',
  'BNE': '等しくない場合に分岐 (Branch if Not Equal)',
  'BNER': '等しくない場合に分岐 (Branch if Not Equal Register)',
  'BH': '大きい場合に分岐 (Branch if High)',
  'BHR': '大きい場合に分岐 (Branch if High Register)',
  'BL': '小さい場合に分岐 (Branch if Low)',
  'BLR': '小さい場合に分岐 (Branch if Low Register)',
  'BAL': '分岐してリンク (Branch and Link)',
  'BALR': '分岐してリンク (Branch and Link Register)',
  'BAS': '分岐してサブルーチン (Branch and Save)',
  'BASR': '分岐してサブルーチン (Branch and Save Register)',
  'BR': '分岐 (Branch Relative)',
  'BRAS': '相対分岐してリンク (Branch Relative and Save)',
  'BRASL': '相対分岐してリンク (Branch Relative and Save Long)',
  'BRCT': 'カウント分岐 (Branch on Count)',
  'BRCTG': 'カウント分岐 (Branch on Count 64-bit)',
  'BXH': 'インデックス高で分岐 (Branch on Index High)',
  'BXLE': 'インデックス低または等で分岐 (Branch on Index Low or Equal)',
  'BRXH': '相対インデックス高で分岐 (Branch Relative on Index High)',
  'BRXLE': '相対インデックス低または等で分岐 (Branch Relative on Index Low or Equal)',
  'CALL': 'サブルーチン呼び出し (Call)',
  'CALLR': 'サブルーチン呼び出し (Call Register)',
  
  // データ移動
  'L': 'ロード (Load)',
  'LR': 'ロード (Load Register)',
  'LH': '半語ロード (Load Halfword)',
  'LA': 'アドレスロード (Load Address)',
  'LG': 'ロード (Load 64-bit)',
  'LGR': 'ロード (Load Register 64-bit)',
  'ST': 'ストア (Store)',
  'STH': '半語ストア (Store Halfword)',
  'STM': '複数レジスタストア (Store Multiple)',
  'STC': '文字ストア (Store Character)',
  'MVC': '文字移動 (Move Character)',
  'MVCL': '文字移動長 (Move Character Long)',
  'CLC': '文字比較 (Compare Logical Character)',
  'CLCL': '文字比較長 (Compare Logical Character Long)',
  
  // 比較命令
  'C': '比較 (Compare)',
  'CR': '比較 (Compare Register)',
  'CH': '半語比較 (Compare Halfword)',
  'CL': '論理比較 (Compare Logical)',
  'CLR': '論理比較 (Compare Logical Register)',
  'CLI': '即値論理比較 (Compare Logical Immediate)',
  'CLM': '論理文字比較 (Compare Logical under Mask)',
  
  // 論理演算
  'AND': '論理積 (AND)',
  'OR': '論理和 (OR)',
  'X': '排他的論理和 (Exclusive OR)',
  'XR': '排他的論理和 (Exclusive OR Register)',
  'N': '論理積 (AND)',
  'NR': '論理積 (AND Register)',
  'NI': '即値論理積 (AND Immediate)',
  'OI': '即値論理和 (OR Immediate)',
  'XI': '即値排他的論理和 (Exclusive OR Immediate)',
  
  // シフト命令
  'SLA': '算術左シフト (Shift Left Arithmetic)',
  'SLDA': '算術左シフト倍長 (Shift Left Double Arithmetic)',
  'SLL': '論理左シフト (Shift Left Logical)',
  'SRA': '算術右シフト (Shift Right Arithmetic)',
  'SRDA': '算術右シフト倍長 (Shift Right Double Arithmetic)',
  'SRL': '論理右シフト (Shift Right Logical)',
  
  // システム命令
  'SVC': 'スーパーバイザーコール (Supervisor Call)',
  'EX': '実行 (Execute)',
  'EXRL': '相対実行 (Execute Relative Long)',
  'PR': 'プログラム戻り (Program Return)',
  
  // アセンブラ疑似命令
  'DC': 'データ定数 (Define Constant)',
  'DS': 'データストレージ (Define Storage)',
  'EQU': '等価 (Equate)',
  'CSECT': 'コントロールセクション (Control Section)',
  'DSECT': 'データセクション (Dummy Section)',
  'USING': 'ベースレジスタ指定 (Using)',
  'DROP': 'ベースレジスタ破棄 (Drop)',
  'END': '終了 (End)',
  'CNOP': '条件なし操作 (Conditional No Operation)',
  'SPACE': '空白行 (Space)',
  'LTORG': 'リテラルプール (Literal Pool)',
  'ORG': 'オリジン (Origin)',
  'ENTRY': 'エントリーポイント (Entry)',
  'EXTRN': '外部シンボル (External)',
  'AMODE': 'アドレッシングモード (Addressing Mode)',
  'RMODE': '再配置モード (Relocation Mode)',
  
  // その他の命令
  'IC': '文字挿入 (Insert Character)',
  'ICM': '文字マスク挿入 (Insert Characters under Mask)',
  'TM': 'テストマスク (Test under Mask)',
  'TR': '変換 (Translate)',
  'TRE': '変換 (Translate Extended)',
  'TRT': '変換とテスト (Translate and Test)',
  'LTR': 'ロードしてテスト (Load and Test Register)',
  'LCR': '負数ロード (Load Complement Register)',
  'LPR': '正数ロード (Load Positive Register)',
  'LNR': '負数ロード (Load Negative Register)',
  'PACK': 'パック (Pack)',
  'UNPK': 'アンパック (Unpack)',
  'ED': '編集 (Edit)',
  'EDMK': '編集マーク (Edit and Mark)',
  'ZAP': 'ゼロと加算 (Zero and Add Packed)',
  'CVB': '10進数から2進数へ変換 (Convert to Binary)',
  'CVD': '2進数から10進数へ変換 (Convert to Decimal)',
  
  // ループ命令
  'BCT': 'カウント分岐 (Branch on Count)',
  'BCTR': 'カウント分岐 (Branch on Count Register)',
  'BCTG': 'カウント分岐 (Branch on Count 64-bit)',
  'BCTGR': 'カウント分岐 (Branch on Count Register 64-bit)',
  'BXHG': 'インデックス高で分岐 (Branch on Index High 64-bit)',
  'BXLEG': 'インデックス低または等で分岐 (Branch on Index Low or Equal 64-bit)',
  'BRXHG': '相対インデックス高で分岐 (Branch Relative on Index High 64-bit)',
  'BRXLG': '相対インデックス低または等で分岐 (Branch Relative on Index Low or Equal 64-bit)',
};

/**
 * オペコードの説明を取得
 */
export function getOpcodeDescription(opcode: string): string | undefined {
  return OPCODE_DESCRIPTIONS[opcode.toUpperCase()];
}
