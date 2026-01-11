// zArch.txtからオペコード情報を抽出するユーティリティ

/**
 * zArch.txtファイルからオペコードを抽出
 * ファイルは実行時に読み込まれるため、ここでは空のリストを返す
 * 実際の抽出はbuild時に実行されるスクリプトで行う
 */
export async function loadOpcodeList(): Promise<Set<string>> {
  try {
    const response = await fetch('/zArch.txt');
    if (!response.ok) {
      console.warn('zArch.txtが見つかりません。デフォルトのオペコードリストを使用します。');
      return getDefaultOpcodeSet();
    }
    
    const text = await response.text();
    return extractOpcodesFromText(text);
  } catch (error) {
    console.warn('zArch.txtの読み込みに失敗しました。デフォルトのオペコードリストを使用します。', error);
    return getDefaultOpcodeSet();
  }
}

/**
 * テキストからオペコードを抽出
 */
function extractOpcodesFromText(text: string): Set<string> {
  const opcodes = new Set<string>();
  const lines = text.split('\n');
  
  // パターン1: 行頭に大文字1-6文字、その後に空白と点が続く
  // 例: "ADD . . . . . . . . . . . . . . . . . . . . . 7-16"
  const opcodePattern1 = /^([A-Z]{1,6})\s+\./;
  
  // パターン2: 括弧内にオペコードが記載されている場合
  // 例: "ADD HALFWORD (AH) . . . . . . . . . . A-7"
  const opcodePattern2 = /\(([A-Z]{1,6})\)/;
  
  for (const line of lines) {
    // パターン1を試す
    let match = line.match(opcodePattern1);
    if (match && match[1]) {
      const opcode = match[1].toUpperCase();
      // 一般的なオペコードの長さチェック（1-6文字）
      if (opcode.length >= 1 && opcode.length <= 6 && /^[A-Z]+$/.test(opcode)) {
        opcodes.add(opcode);
      }
    }
    
    // パターン2を試す
    match = line.match(opcodePattern2);
    if (match && match[1]) {
      const opcode = match[1].toUpperCase();
      if (opcode.length >= 1 && opcode.length <= 6 && /^[A-Z]+$/.test(opcode)) {
        opcodes.add(opcode);
      }
    }
  }
  
  // デフォルトセットとマージ
  const defaultSet = getDefaultOpcodeSet();
  defaultSet.forEach(op => opcodes.add(op));
  
  return opcodes;
}

/**
 * デフォルトのオペコードセット（zArch.txtが読み込めない場合のフォールバック）
 */
function getDefaultOpcodeSet(): Set<string> {
  return new Set([
    // 分岐命令
    'B', 'BC', 'BCR', 'BE', 'BER', 'BH', 'BHR', 'BL', 'BLR', 'BM', 'BMR',
    'BNE', 'BNER', 'BNH', 'BNHR', 'BNL', 'BNLR', 'BNM', 'BNMR', 'BNO', 'BNOR',
    'BNP', 'BNPR', 'BNZ', 'BNZR', 'BO', 'BOR', 'BP', 'BPR', 'BZ', 'BZR',
    'J', 'JL', 'BAL', 'BALR', 'BAS', 'BASR', 'BR', 'BRAS', 'BRASL',
    'BRC', 'BRCL', 'BRCT', 'BRCTG', 'BRCTH', 'BRSL', 'BRXH', 'BRXLE',
    'BXH', 'BXLE', 'CALL', 'CALLR', 'EX', 'EXRL', 'SVC',
    // 算術演算
    'A', 'AR', 'AH', 'AHI', 'AL', 'ALR', 'S', 'SR', 'SH', 'SL', 'SLR',
    'M', 'MR', 'MH', 'ML', 'D', 'DR', 'DH', 'DL',
    // 論理演算
    'AND', 'OR', 'X', 'XR', 'N', 'NR', 'O', 'OR', 'XI', 'OI', 'NI',
    // データ移動
    'L', 'LR', 'LH', 'LM', 'LA', 'LG', 'LGR', 'LLGF', 'LLGT',
    'ST', 'STH', 'STM', 'STC', 'STG', 'STGR',
    'MVC', 'MVN', 'MVO', 'MVZ',
    // 比較
    'C', 'CR', 'CH', 'CL', 'CLR', 'CLC', 'CLI',
    // その他
    'IC', 'ICM', 'LTR', 'LCR', 'LPR', 'LNR',
    'TM', 'TS', 'TST',
    // システム
    'SVC', 'EX', 'EXRL',
  ]);
}
