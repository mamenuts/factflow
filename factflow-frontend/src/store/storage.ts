// ============================================================
// storage.ts — データ永続化モジュール
//
// 設計方針:
//   - localStorage を使ったシンプルな永続化
//   - debounce 300ms で書き込みを間引く
//   - save/load の実装を差し替えるだけで API 連携に移行可能
//   - エラー時は console.warn のみ（アプリをクラッシュさせない）
// ============================================================

import type { Board, SavedView, FilterState } from '../types';

const STORAGE_KEYS = {
  BOARDS:       'factflow:boards',
  ACTIVE_BOARD: 'factflow:activeBoardId',
  SAVED_VIEWS:  'factflow:savedViews',
  FILTER:       'factflow:filter',
} as const;

// ===== debounce ユーティリティ =====
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounce<T extends (...args: any[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return ((...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { fn(...args); timer = null; }, ms);
  }) as T;
}

// ===== 汎用シリアライズ/デシリアライズ =====
function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('[storage] save failed:', key, e);
  }
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn('[storage] load failed:', key, e);
    return fallback;
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn('[storage] remove failed:', key, e);
  }
}

// ===== ボード =====
export const saveBoards = debounce((boards: Board[]) => {
  save(STORAGE_KEYS.BOARDS, boards);
}, 300);

export function loadBoards(): Board[] | null {
  const raw = localStorage.getItem(STORAGE_KEYS.BOARDS);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Board[];
  } catch {
    return null;
  }
}

export const saveActiveBoardId = debounce((id: string) => {
  save(STORAGE_KEYS.ACTIVE_BOARD, id);
}, 300);

export function loadActiveBoardId(): string | null {
  return load<string | null>(STORAGE_KEYS.ACTIVE_BOARD, null);
}

// ===== 保存ビュー =====
export const saveSavedViews = debounce((views: SavedView[]) => {
  save(STORAGE_KEYS.SAVED_VIEWS, views);
}, 300);

export function loadSavedViews(): SavedView[] | null {
  const raw = localStorage.getItem(STORAGE_KEYS.SAVED_VIEWS);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SavedView[];
  } catch {
    return null;
  }
}

// ===== フィルター =====
export const saveFilter = debounce((filter: FilterState) => {
  save(STORAGE_KEYS.FILTER, filter);
}, 300);

export function loadFilter(): FilterState | null {
  const raw = localStorage.getItem(STORAGE_KEYS.FILTER);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as FilterState;
  } catch {
    return null;
  }
}

// ===== 全データクリア =====
export function clearAll(): void {
  Object.values(STORAGE_KEYS).forEach(remove);
}

// ===== JSON エクスポート =====
export function exportBoardsJson(boards: Board[]): void {
  const json = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), boards }, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `factflow-export-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// ===== JSON インポート =====
export function importBoardsJson(file: File): Promise<Board[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        // version 1 形式
        if (parsed.boards && Array.isArray(parsed.boards)) {
          resolve(parsed.boards as Board[]);
        } else if (Array.isArray(parsed)) {
          // 生配列形式にも対応
          resolve(parsed as Board[]);
        } else {
          reject(new Error('不正なJSONフォーマットです'));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('ファイルの読み込みに失敗しました'));
    reader.readAsText(file);
  });
}
