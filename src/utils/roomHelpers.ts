import type { DenominationValue, RoomItem, RoomType, SortMode, VaultCounts } from '../types/hotel';

export const DENOMINATIONS: readonly DenominationValue[] = [500, 200, 100, 50, 20, 10, 5, 1];

export const ROOM_TYPES: readonly RoomType[] = ['3', '4', '5', '6'];

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  '3': 'ثلاثي',
  '4': 'رباعي',
  '5': 'خماسي',
  '6': 'سداسي',
};

export const ROOM_TYPE_FULL_LABELS: Record<RoomType, string> = {
  '3': 'ثلاثي (3)',
  '4': 'رباعي (4)',
  '5': 'خماسي (5)',
  '6': 'سداسي (6)',
};

export function createEmptyVault(): VaultCounts {
  return {
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    5: 0,
    1: 0,
  };
}

export function normalizeDigits(input: string): string {
  const arabicIndic = '٠١٢٣٤٥٦٧٨٩';
  const easternArabic = '۰۱۲۳۴۵۶۷۸۹';
  return input
    .replace(/[٠-٩]/g, (d) => String(arabicIndic.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(easternArabic.indexOf(d)));
}

export function parseRoomNumbersFromText(raw: string): string[] {
  const normalized = normalizeDigits(raw);
  // Extract alphanumeric room tokens containing digits (e.g. 101, 204, A12, 105B)
  const matches = normalized.match(/[a-zA-Z]*\d+[a-zA-Z]*/g);
  if (!matches) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of matches) {
    const clean = item.trim().toUpperCase();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
  }
  return result;
}

const ARABIC_WORD_NUMBERS: Record<string, string> = {
  صفر: '0',
  واحد: '1',
  اثنين: '2',
  اتنين: '2',
  ثلاثة: '3',
  تلاتة: '3',
  أربعة: '4',
  اربعة: '4',
  خمسة: '5',
  ستة: '6',
  سبعة: '7',
  ثمانية: '8',
  تمانية: '8',
  تسعة: '9',
  عشرة: '10',
};

export function parseSpokenArabicRooms(transcript: string): string[] {
  let processed = normalizeDigits(transcript);
  for (const [word, digit] of Object.entries(ARABIC_WORD_NUMBERS)) {
    const regex = new RegExp(`\\b${word}\\b`, 'g');
    processed = processed.replace(regex, digit);
  }
  return parseRoomNumbersFromText(processed);
}

export function sortRooms(rooms: RoomItem[], mode: SortMode): RoomItem[] {
  const copy = [...rooms];
  if (mode === 'newest') {
    return copy.sort((a, b) => b.updatedAt - a.updatedAt);
  }
  return copy.sort((a, b) => {
    const cmp = a.number.localeCompare(b.number, 'en', { numeric: true, sensitivity: 'base' });
    return mode === 'asc' ? cmp : -cmp;
  });
}

export function groupRoomsByType(rooms: RoomItem[], sortMode: SortMode = 'asc'): Record<RoomType, RoomItem[]> {
  const sorted = sortRooms(rooms, sortMode);
  const grouped: Record<RoomType, RoomItem[]> = {
    '3': [],
    '4': [],
    '5': [],
    '6': [],
  };
  for (const room of sorted) {
    grouped[room.type].push(room);
  }
  return grouped;
}

export function formatCurrencySAR(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const FLOORS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function getRoomFloor(roomNumber: string): number | null {
  const digitsOnly = normalizeDigits(roomNumber).replace(/\D/g, '');
  if (!digitsOnly) return null;
  const num = parseInt(digitsOnly, 10);
  if (Number.isNaN(num)) return null;
  if (num >= 100) {
    return Math.floor(num / 100);
  }
  if (num >= 1 && num <= 10) {
    return num;
  }
  return null;
}

const ARABIC_TYPE_WORD_MAP: Array<{ pattern: RegExp; type: RoomType }> = [
  { pattern: /^(?:ثلاثي|ثلاثية|ثلاث)$/, type: '3' },
  { pattern: /^(?:رباعي|رباعية|رباع)$/, type: '4' },
  { pattern: /^(?:خماسي|خماسية|خماس)$/, type: '5' },
  { pattern: /^(?:سداسي|سداسية|سداس)$/, type: '6' },
];

function matchArabicRoomTypeWord(word: string): RoomType | null {
  const clean = word.replace(/[.,،:؛\-()\[\]{}]/g, '').trim();
  for (const entry of ARABIC_TYPE_WORD_MAP) {
    if (entry.pattern.test(clean)) {
      return entry.type;
    }
  }
  return null;
}

export function parseTypedRoomsFromText(
  raw: string,
  defaultType: RoomType
): Array<{ number: string; type: RoomType }> {
  const normalized = normalizeDigits(raw);
  const lines = normalized.split(/\r?\n/);
  const seen = new Set<string>();
  const result: Array<{ number: string; type: RoomType }> = [];

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // Skip obvious total/summary lines
    if (/إجمالي|المجموع|عدد\s+الغرف/.test(trimmedLine)) continue;

    // Tokenize words and alphanumeric room tokens
    const rawTokens = trimmedLine
      .replace(/[,،;؛|\t]+/g, ' ')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);

    type ParsedToken =
      | { kind: 'room'; value: string }
      | { kind: 'type'; value: RoomType }
      | { kind: 'other'; value: string };

    const tokens: ParsedToken[] = [];

    for (const tok of rawTokens) {
      const typeMatch = matchArabicRoomTypeWord(tok);
      if (typeMatch) {
        tokens.push({ kind: 'type', value: typeMatch });
        continue;
      }

      // Handle attached word+number or number+word like "101سداسي"
      const attachedTypeMatch = tok.match(
        /([a-zA-Z]*\d+[a-zA-Z]*).*(ثلاثي|ثلاثية|رباعي|رباعية|خماسي|خماسية|سداسي|سداسية)/
      );
      if (attachedTypeMatch) {
        tokens.push({ kind: 'room', value: attachedTypeMatch[1].toUpperCase() });
        const t = matchArabicRoomTypeWord(attachedTypeMatch[2]);
        if (t) tokens.push({ kind: 'type', value: t });
        continue;
      }

      // Single digit 3..6 right after a room token acts as shorthand room type
      const prev = tokens[tokens.length - 1];
      if (/^[3456]$/.test(tok) && prev?.kind === 'room') {
        tokens.push({ kind: 'type', value: tok as RoomType });
        continue;
      }

      const roomMatches = tok.match(/[a-zA-Z]*\d+[a-zA-Z]*/g);
      if (roomMatches) {
        for (const rm of roomMatches) {
          tokens.push({ kind: 'room', value: rm.toUpperCase() });
        }
      } else {
        tokens.push({ kind: 'other', value: tok });
      }
    }

    // Collect line-wide fallback type if the line contains exactly one type word
    const lineTypes = tokens.filter((t) => t.kind === 'type') as Array<{
      kind: 'type';
      value: RoomType;
    }>;
    const singleLineType = lineTypes.length === 1 ? lineTypes[0].value : null;

    let activeLeadingType: RoomType | null = null;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.kind === 'type') {
        activeLeadingType = tok.value;
        continue;
      }
      if (tok.kind === 'room') {
        const num = tok.value;
        if (seen.has(num)) continue;

        // Priority: 1) type immediately after room, 2) type right before room, 3) single line type, 4) defaultType
        let resolvedType: RoomType = defaultType;
        const nextTok = tokens[i + 1];
        const nextNextTok = tokens[i + 2];
        if (nextTok?.kind === 'type') {
          resolvedType = nextTok.value;
        } else if (nextTok?.kind === 'other' && nextNextTok?.kind === 'type') {
          resolvedType = nextNextTok.value;
        } else if (activeLeadingType) {
          resolvedType = activeLeadingType;
        } else if (singleLineType) {
          resolvedType = singleLineType;
        }

        seen.add(num);
        result.push({ number: num, type: resolvedType });
      }
    }
  }

  return result;
}


