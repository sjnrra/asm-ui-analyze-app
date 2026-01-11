// オペコードデータベース（zArch.txtから抽出した情報を使用）

import { loadOpcodeList } from './opcodeExtractor';

let opcodeCache: Set<string> | null = null;
let loadingPromise: Promise<Set<string>> | null = null;

/**
 * オペコードリストを取得（キャッシュ付き）
 */
export async function getOpcodeSet(): Promise<Set<string>> {
  if (opcodeCache) {
    return opcodeCache;
  }
  
  if (!loadingPromise) {
    loadingPromise = loadOpcodeList().then(set => {
      opcodeCache = set;
      return set;
    });
  }
  
  return loadingPromise;
}

/**
 * 同期的にオペコードリストを取得（キャッシュがある場合のみ）
 */
export function getOpcodeSetSync(): Set<string> | null {
  return opcodeCache;
}

/**
 * トークンがオペコードかどうかを判定（改善版）
 */
export async function isOpcode(token: string): Promise<boolean> {
  const opcodeSet = await getOpcodeSet();
  return opcodeSet.has(token.toUpperCase());
}

/**
 * トークンがオペコードかどうかを同期的に判定（キャッシュがある場合のみ）
 */
export function isOpcodeSync(token: string): boolean {
  const opcodeSet = getOpcodeSetSync();
  if (!opcodeSet) {
    // キャッシュがない場合はフォールバック
    return isLikelyOpcodeFallback(token);
  }
  return opcodeSet.has(token.toUpperCase());
}

/**
 * フォールバック用のオペコード判定（基本的なパターンチェック）
 */
function isLikelyOpcodeFallback(token: string): boolean {
  if (token.length < 1 || token.length > 6) {
    return false;
  }
  return /^[A-Z][A-Z0-9]*$/i.test(token);
}

/**
 * 既知のオペコードセット（同期的に使用可能）
 * z/Architectureおよびz/OSアセンブラで使用される主要なオペコード
 */
const KNOWN_OPCODES = new Set([
  // 算術演算
  'A', 'AR', 'AH', 'AHI', 'AL', 'ALR', 'AY', 'AGR', 'AGHI', 'AGF', 'AGFR',
  'S', 'SR', 'SH', 'SHI', 'SL', 'SLR', 'SY', 'SGR', 'SGF', 'SGFR',
  'M', 'MR', 'MH', 'MHI', 'ML', 'MLR', 'MY', 'MGR', 'MGHI',
  'D', 'DR', 'DH', 'DL', 'DLR', 'DY', 'DGR', 'DSG', 'DSGR',
  'ALC', 'ALCG', 'ALGF', 'ALGFR', 'ALGSI', 'ALHSI',
  'SLB', 'SLBG', 'SLGF', 'SLGFR', 'SLBSI', 'SLHSI',
  'MS', 'MSG', 'MSGF', 'MSGFR', 'MSR', 'MSGR',
  'DSG', 'DSGF', 'DSGFR',
  // 論理演算
  'AND', 'ANDR', 'ANDI', 'ANDY', 'N', 'NR', 'NI', 'NY', 'NGR',
  'OR', 'ORR', 'ORI', 'ORY', 'O', 'OC', 'OCM', 'OG', 'OGR',
  'X', 'XR', 'XI', 'XY', 'XG', 'XGR', 'XC', 'XCL',
  // データ移動（ロード）
  'L', 'LR', 'LH', 'LHI', 'LHY', 'LG', 'LGR', 'LGF', 'LGFR',
  'LA', 'LAY', 'LARL', 'LRL', 'LLGF', 'LLGFR', 'LLGTR', 'LLGT',
  'LLC', 'LLCH', 'LLGC', 'LLGCR', 'LLGH', 'LLGHR',
  'LM', 'LMG', 'LMH', 'LMY',
  'LAM', 'LAMY', 'LRV', 'LRVG', 'LRVH', 'LRVGR',
  'LTR', 'LTGR', 'LCR', 'LCGR', 'LPR', 'LPGR', 'LNR', 'LNGR',
  'LZER', 'LZDR', 'LZERF', 'LZRF',
  // データ移動（ストア）
  'ST', 'STR', 'STH', 'STHY', 'STG', 'STGR',
  'STC', 'STCY', 'STCM', 'STCMY', 'STCMH',
  'STM', 'STMG', 'STMH', 'STMY',
  'STAM', 'STAMY', 'STRV', 'STRVG', 'STRVH', 'STRVGR',
  // データ移動（移動）
  'MVC', 'MVCIN', 'MVCL', 'MVCLE', 'MVCLU',
  'MVN', 'MVO', 'MVZ', 'MVST',
  'MVHI', 'MVHHI', 'MVGHI', 'MVI', 'MVIY',
  // 比較
  'C', 'CR', 'CH', 'CHI', 'CHY', 'CG', 'CGR', 'CGF', 'CGFR',
  'CL', 'CLR', 'CLI', 'CLIY', 'CLG', 'CLGR', 'CLGF', 'CLGFR',
  'CLC', 'CLCL', 'CLCLE', 'CLCLU', 'CLM', 'CLMH', 'CLMY',
  'CLFHSI', 'CLGHSI',
  'CKSM',
  // 分岐命令
  'B', 'BR', 'BC', 'BCR', 'BCI', 'BIC',
  'BE', 'BER', 'BH', 'BHR', 'BL', 'BLR', 'BM', 'BMR',
  'BNE', 'BNER', 'BNH', 'BNHR', 'BNL', 'BNLR', 'BNM', 'BNMR',
  'BNO', 'BNOR', 'BNP', 'BNPR', 'BNZ', 'BNZR', 'BO', 'BOR',
  'BP', 'BPR', 'BZ', 'BZR',
  'J', 'JL', 'JG', 'JLE', 'JGE',
  'BAL', 'BALR', 'BAS', 'BASR', 'BRAS', 'BRASL',
  'BRC', 'BRCL', 'BRCT', 'BRCTG', 'BRCTH', 'BRSL',
  'BRXH', 'BRXLE', 'BXH', 'BXLE', 'BXHG', 'BXLEG',
  'CALL', 'CALLR',
  // システム命令
  'SVC', 'EX', 'EXRL', 'PR', 'SCK', 'STCK', 'STCKE', 'STCKF',
  'SIGP', 'SSM', 'STNSM', 'STOSM', 'STIDP', 'STIDC', 'STFL',
  'SIE', 'RSCH', 'STSCH', 'TSCH', 'TPI', 'SAL', 'SSCH',
  // アセンブラ疑似命令
  'DC', 'DS', 'EQU', 'USING', 'DROP', 'CSECT', 'DSECT', 'RSECT', 'COM',
  'END', 'CNOP', 'SPACE', 'LTORG', 'ORG', 'ENTRY', 'EXTRN',
  'AMODE', 'RMODE', 'ICTL', 'ISEQ', 'TITLE', 'EJECT', 'PRINT',
  'PUNCH', 'PUSH', 'POP', 'REPRO', 'SETC', 'GBLA', 'GBLB', 'GBLC',
  'LCLA', 'LCLB', 'LCLC', 'SETA', 'SETB', 'SETC', 'MACRO', 'MEND',
  'MEXIT', 'MNOTE', 'AGO', 'AIF', 'ACTR', 'ANOP', 'AIFB', 'AIFNB',
  // その他
  'IC', 'ICM', 'ICMH', 'ICMY',
  'TM', 'TMI', 'TMY', 'TMLH', 'TMLL', 'TMHH', 'TMHL',
  'TS', 'TSCH',
  'TR', 'TRE', 'TROO', 'TROT', 'TRTO', 'TRTT',
  'TRT', 'TRTE', 'TRTR',
  'TRACE', 'PACK', 'UNPK', 'ED', 'EDMK', 'ZAP',
  'SRP', 'MVO', 'MVN', 'MVZ',
  'SLA', 'SLDA', 'SLL', 'SLLG', 'SLLK',
  'SRA', 'SRDA', 'SRL', 'SRLG', 'SRLK',
  'RLL', 'RLLG',
  'SLLK', 'SRLK', 'SLAK', 'SRAK',
  'RISBGN', 'RISBG', 'RISBHG', 'RISBLG',
  'SELFHR', 'SELGR', 'SELR',
]);

/**
 * 同期的にオペコードかどうかを判定（既知のオペコードセットを使用）
 */
export function isKnownOpcode(token: string): boolean {
  return KNOWN_OPCODES.has(token.toUpperCase());
}
