// レジスタ使用状況の解析（精緻化版）

import { AssemblyLine, RegisterUsage } from '../types';

/**
 * レジスタ名を正規化する（0→R0, GR0→R0, R0→R0）
 */
function normalizeRegisterName(regName: string): string {
  const upperReg = regName.toUpperCase().trim();
  
  // 数字だけの場合はRプレフィックスを追加
  if (/^\d+$/.test(upperReg)) {
    const num = parseInt(upperReg, 10);
    if (num >= 0 && num <= 15) {
      return `R${num}`;
    }
  }
  
  // GRプレフィックスをRに変換
  if (upperReg.startsWith('GR')) {
    const num = upperReg.substring(2);
    if (/^\d+$/.test(num)) {
      const numValue = parseInt(num, 10);
      if (numValue >= 0 && numValue <= 15) {
        return `R${numValue}`;
      }
    }
  }
  
  // Rプレフィックスがある場合、数字部分をチェック
  if (upperReg.startsWith('R')) {
    const num = upperReg.substring(1);
    if (/^\d+$/.test(num)) {
      const numValue = parseInt(num, 10);
      if (numValue >= 0 && numValue <= 15) {
        return `R${numValue}`;
      }
    }
  }
  
  return upperReg;
}

/**
 * レジスタ名を抽出する（R0-R15, GR0-GR15, 0などの形式）
 * アドレス指定形式（D(X,B)）も考慮
 */
function extractRegisterNames(operands: string | undefined): string[] {
  if (!operands) {
    return [];
  }

  const registers: Set<string> = new Set();
  
  // パターン1: 単独のレジスタ（R0, GR0, 0など）
  // カンマ、空白、括弧の前後でレジスタを検出
  const standalonePattern = /\b([GR]?\d{1,2})\b/gi;
  const standaloneMatches = Array.from(operands.matchAll(standalonePattern));
  
  for (const match of standaloneMatches) {
    const reg = match[1];
    const normalized = normalizeRegisterName(reg);
    if (normalized.startsWith('R') && /^R\d+$/.test(normalized)) {
      const num = parseInt(normalized.substring(1), 10);
      if (num >= 0 && num <= 15) {
        registers.add(normalized);
      }
    }
  }
  
  // パターン2: アドレス指定形式 D(X,B) または (X,B) または (B) からレジスタを抽出
  // 括弧内のレジスタを抽出（XレジスタとBレジスタ）
  const addressPattern = /\(([GR]?\d{1,2})(?:,([GR]?\d{1,2}))?\)/gi;
  const addressMatches = Array.from(operands.matchAll(addressPattern));
  
  for (const match of addressMatches) {
    // Xレジスタ（第1オペランド）
    if (match[1]) {
      const normalized = normalizeRegisterName(match[1]);
      if (normalized.startsWith('R') && /^R\d+$/.test(normalized)) {
        const num = parseInt(normalized.substring(1), 10);
        if (num >= 0 && num <= 15) {
          registers.add(normalized);
        }
      }
    }
    // Bレジスタ（第2オペランド）
    if (match[2]) {
      const normalized = normalizeRegisterName(match[2]);
      if (normalized.startsWith('R') && /^R\d+$/.test(normalized)) {
        const num = parseInt(normalized.substring(1), 10);
        if (num >= 0 && num <= 15) {
          registers.add(normalized);
        }
      }
    }
  }
  
  // パターン3: D(X,B) 形式の前のレジスタ（命令形式による）
  // 例: L R1,0(R2,R3) の場合、R1も検出する必要があるが、これは単独パターンで検出される
  
  return Array.from(registers);
}

/**
 * オペコードがレジスタを読み取るかどうかを判定（精緻化版）
 */
function isReadOpcode(opcode: string): boolean {
  const opcodeUpper = opcode.toUpperCase();
  
  // ロード命令（一部を除く）
  if (opcodeUpper.startsWith('L') && opcodeUpper !== 'LA' && opcodeUpper !== 'LR') {
    return true;
  }
  
  // ストア命令（メモリへの書き込みだが、レジスタから読み取り）
  if (opcodeUpper.startsWith('ST')) {
    return true;
  }
  
  // 比較命令
  if (opcodeUpper.startsWith('C') && opcodeUpper !== 'CVD' && opcodeUpper !== 'CVB') {
    return true;
  }
  
  // 算術演算（加算、減算、乗算、除算）
  const arithmeticOps = ['A', 'AR', 'AH', 'AL', 'ALR', 'S', 'SR', 'SH', 'SL', 'SLR',
    'M', 'MR', 'MH', 'ML', 'D', 'DR', 'DH', 'DL', 'AG', 'AGR', 'SG', 'SGR',
    'ALG', 'ALGR', 'SLG', 'SLGR', 'MG', 'MGR', 'DG', 'DGR'];
  if (arithmeticOps.includes(opcodeUpper)) {
    return true;
  }
  
  // 論理演算
  const logicalOps = ['AND', 'OR', 'X', 'XR', 'N', 'NR', 'O', 'OI', 'NI', 'XI'];
  if (logicalOps.includes(opcodeUpper)) {
    return true;
  }
  
  // テスト命令
  if (opcodeUpper.startsWith('TM') || opcodeUpper === 'T' || opcodeUpper === 'TR') {
    return true;
  }
  
  // 分岐命令（レジスタ形式）
  if (opcodeUpper.endsWith('R') && (opcodeUpper.startsWith('B') || opcodeUpper.startsWith('BR'))) {
    return true;
  }
  
  // その他の読み取り命令
  const otherReadOps = ['IC', 'ICM', 'LTR', 'LCR', 'LPR', 'LNR', 'SLL', 'SRL', 'SLA', 'SRA'];
  if (otherReadOps.includes(opcodeUpper)) {
    return true;
  }
  
  return false;
}

/**
 * オペコードがレジスタに書き込むかどうかを判定（精緻化版）
 */
function isWriteOpcode(opcode: string): boolean {
  const opcodeUpper = opcode.toUpperCase();
  
  // ロード命令（レジスタへの書き込み）
  if (opcodeUpper.startsWith('L') && opcodeUpper !== 'LA') {
    return true;
  }
  
  // 算術演算（第1オペランドに書き込み）
  const arithmeticOps = ['A', 'AR', 'AH', 'AL', 'ALR', 'S', 'SR', 'SH', 'SL', 'SLR',
    'M', 'MR', 'MH', 'ML', 'D', 'DR', 'DH', 'DL', 'AG', 'AGR', 'SG', 'SGR',
    'ALG', 'ALGR', 'SLG', 'SLGR', 'MG', 'MGR', 'DG', 'DGR'];
  if (arithmeticOps.includes(opcodeUpper)) {
    return true;
  }
  
  // 論理演算（第1オペランドに書き込み）
  const logicalOps = ['AND', 'OR', 'X', 'XR', 'N', 'NR'];
  if (logicalOps.includes(opcodeUpper)) {
    return true;
  }
  
  // シフト命令
  if (opcodeUpper.startsWith('SLL') || opcodeUpper.startsWith('SRL') || 
      opcodeUpper.startsWith('SLA') || opcodeUpper.startsWith('SRA')) {
    return true;
  }
  
  // リンケージ命令（リンケージレジスタに書き込み）
  if (opcodeUpper.startsWith('BAL') || opcodeUpper.startsWith('BAS')) {
    return true;
  }
  
  // その他の書き込み命令
  const otherWriteOps = ['LTR', 'LCR', 'LPR', 'LNR', 'LR', 'IC', 'ICM'];
  if (otherWriteOps.includes(opcodeUpper)) {
    return true;
  }
  
  return false;
}

/**
 * オペランドからレジスタの読み書きを判定（精緻化版）
 * 第1オペランドは通常書き込み先、第2オペランドは読み取り元
 */
function analyzeRegisterAccess(
  opcode: string,
  operands: string | undefined
): { reads: string[]; writes: string[] } {
  const registers = extractRegisterNames(operands);
  const reads: string[] = [];
  const writes: string[] = [];

  if (registers.length === 0) {
    return { reads, writes };
  }

  const opcodeUpper = opcode.toUpperCase();
  
  // ストア命令は第1オペランド（メモリアドレス、レジスタを含む可能性）、第2オペランド（レジスタ）から読み取り
  if (opcodeUpper.startsWith('ST')) {
    // ストア命令の場合、アドレス指定のレジスタ（X, B）は読み取り
    // 第2オペランドのレジスタも読み取り
    reads.push(...registers);
  }
  // ロード命令は第1オペランドに書き込み（レジスタ）、第2オペランドから読み取り（メモリまたはレジスタ、アドレス指定レジスタ）
  else if (opcodeUpper.startsWith('L') && opcodeUpper !== 'LA') {
    if (registers.length > 0) {
      // 第1オペランドは書き込み先（レジスタ）
      writes.push(registers[0]);
      // 第2オペランド以降（アドレス指定のレジスタを含む）は読み取り元
      if (registers.length > 1) {
        reads.push(...registers.slice(1));
      }
    }
  }
  // LA（Load Address）は第1オペランドに書き込み、第2オペランド（アドレス）から読み取り
  else if (opcodeUpper === 'LA') {
    if (registers.length > 0) {
      writes.push(registers[0]);
      if (registers.length > 1) {
        reads.push(...registers.slice(1));
      }
    }
  }
  // 算術・論理演算は第1オペランドに書き込み、第2オペランドから読み取り
  else if (isWriteOpcode(opcodeUpper) && !opcodeUpper.startsWith('ST')) {
    if (registers.length > 0) {
      writes.push(registers[0]); // 第1オペランドは書き込み先
      if (registers.length > 1) {
        reads.push(...registers.slice(1)); // 第2オペランド以降は読み取り元
      }
    }
  }
  // 比較命令は両方読み取り
  else if (opcodeUpper.startsWith('C') && opcodeUpper !== 'CVD' && opcodeUpper !== 'CVB') {
    reads.push(...registers);
  }
  // 分岐命令（レジスタ形式）は読み取り
  else if (opcodeUpper.endsWith('R') && (opcodeUpper.startsWith('B') || opcodeUpper.startsWith('BR'))) {
    reads.push(...registers);
  }
  // リンケージ命令（BAL, BASなど）は第1オペランド（リンケージレジスタ）に書き込み
  else if (opcodeUpper.startsWith('BAL') || opcodeUpper.startsWith('BAS')) {
    if (registers.length > 0) {
      writes.push(registers[0]);
    }
  }
  // テスト命令は読み取り
  else if (opcodeUpper.startsWith('TM') || opcodeUpper === 'T' || opcodeUpper === 'TR') {
    reads.push(...registers);
  }
  // その他の読み取り命令
  else if (isReadOpcode(opcodeUpper)) {
    reads.push(...registers);
  }

  return { reads, writes };
}

/**
 * レジスタ使用状況を抽出する（精緻化版）
 */
export function extractRegisterUsages(lines: AssemblyLine[]): RegisterUsage[] {
  const registerMap = new Map<string, RegisterUsage>();

  lines.forEach(line => {
    if (!line.opcode) {
      return;
    }

    const { reads, writes } = analyzeRegisterAccess(line.opcode, line.operands);

    // 読み取りレジスタを記録（正規化済み）
    reads.forEach(reg => {
      if (!registerMap.has(reg)) {
        registerMap.set(reg, {
          register: reg,
          reads: [],
          writes: [],
        });
      }
      const usage = registerMap.get(reg)!;
      if (!usage.reads.includes(line.lineNumber)) {
        usage.reads.push(line.lineNumber);
      }
    });

    // 書き込みレジスタを記録（正規化済み）
    writes.forEach(reg => {
      if (!registerMap.has(reg)) {
        registerMap.set(reg, {
          register: reg,
          reads: [],
          writes: [],
        });
      }
      const usage = registerMap.get(reg)!;
      if (!usage.writes.includes(line.lineNumber)) {
        usage.writes.push(line.lineNumber);
      }
    });
  });

  return Array.from(registerMap.values()).sort((a, b) => {
    // R0, R1, R2...の順にソート
    const aNum = parseInt(a.register.replace(/\D/g, ''), 10);
    const bNum = parseInt(b.register.replace(/\D/g, ''), 10);
    return aNum - bNum;
  });
}
