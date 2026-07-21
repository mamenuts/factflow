// ============================================================
// 型定義 — 全機能対応版 v2
// ============================================================

export type Priority = 'urgent' | 'normal' | 'low';
export type ColumnStatus = 'todo' | 'inprogress' | 'review' | 'done';
export type ViewMode = 'board' | 'table' | 'calendar';
export type PageMode = 'board' | 'dashboard' | 'notifications' | 'profile' | 'display' | 'help' | 'settings';
export type DensityMode = 'compact' | 'standard' | 'rich';
export type ThemeMode = 'light' | 'dark';

// ===== ラベル（ボード横断で共通化） =====
export interface Label {
  id: string;
  name: string;
  color: string; // hex e.g. '#E63329'
}

// ===== ユーザー =====
export interface User {
  id: string;
  name: string;
  initials: string;
  color?: string;
}

// ===== チェックリスト =====
export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

// ===== コメント =====
export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorColor?: string;
  body: string;
  createdAt: string; // ISO 8601
}

// ===== アクティビティログ =====
export type ActivityType =
  | 'created'
  | 'moved'
  | 'updated'
  | 'commented'
  | 'checklist_done'
  | 'archived'
  | 'unarchived'
  | 'deleted'
  | 'due_changed'
  | 'assignee_changed'
  | 'priority_changed';

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  cardId: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorColor?: string;
  message: string;       // 「未着手 → 作業中 に移動」など
  createdAt: string;     // ISO 8601
}

// ===== カード =====
export interface Card {
  id: string;
  taskId: string;
  title: string;
  description?: string;
  priority: Priority;
  tags: string[];
  labelIds: string[];    // ラベルID参照（Board.labelsから解決）
  coverColor?: string;   // カバーバー色 hex or null
  assigneeId: string;
  startDate?: string;    // "YYYY-MM-DD" タイムライン用
  dueDate?: string;      // "YYYY-MM-DD"
  progress: number;      // 0〜100
  checklist: ChecklistItem[];
  comments: Comment[];
  activity: ActivityEntry[];
  columnId: string;
  order: number;
  createdAt: string;
  archived?: boolean;
  blockedBy?: string[];  // 依存カードID配列（このカードはblockedBy待ち）
  blocks?: string[];     // このカードが完了するまでブロックするカードID配列
  templateId?: string;   // テンプレートから生成された場合のテンプレートID
  customFieldValues?: Record<string, string | number | boolean>; // カスタムフィールド値 {fieldId: value}
}

// ===== カラム =====
export interface Column {
  id: string;
  status: ColumnStatus;
  title: string;
  subtitle: string;
  order: number;
  wipLimit?: number;
  color?: string;
}

// ===== カードテンプレート =====
export interface CardTemplate {
  id: string;
  name: string;
  icon?: string;
  defaults: Partial<Pick<Card, 'title' | 'description' | 'priority' | 'tags' | 'labelIds' | 'checklist'>>;
}

// ===== ボード =====
export interface Board {
  id: string;
  name: string;
  lineName: string;
  sprint: string;
  sprintStartDate?: string; // "YYYY-MM-DD"
  sprintEndDate?: string;   // "YYYY-MM-DD"
  accentColor?: string;     // ボードアクセントカラー
  columns: Column[];
  cards: Card[];
  labels: Label[];          // ボード共通ラベル
  templates: CardTemplate[];// カードテンプレート
  customFields?: CustomFieldDef[]; // カスタムフィールド定義
}

// ===== ボードメタ（一覧用） =====
export interface BoardMeta {
  id: string;
  name: string;
  lineName: string;
  sprint: string;
  accentColor?: string;
  createdAt: string;
}

// ===== フィルター =====
export type DuePreset = 'none' | 'this_week' | 'overdue';

export interface FilterState {
  search: string;
  priorities: Priority[];
  assigneeIds: string[];
  columnStatuses: ColumnStatus[];
  labelIds: string[];
  dueBefore?: string;
  dueAfter?: string;
  tags: string[];
  duePreset?: DuePreset;
  showArchived?: boolean;
}

export const EMPTY_FILTER: FilterState = {
  search: '',
  priorities: [],
  assigneeIds: [],
  columnStatuses: [],
  labelIds: [],
  tags: [],
};

// ===== 保存ビュー =====
export interface SavedView {
  id: string;
  name: string;
  filter: FilterState;
  createdAt: string;
}

// ===== KPI =====
export interface KpiData {
  total: number;
  done: number;
  inprogress: number;
  review: number;
  todo: number;
  urgent: number;
  overdueCount: number;
  avgProgress: number;
  completionRate: number;
}

// ===== カスタムフィールド =====
export type CustomFieldType = 'text' | 'number' | 'select' | 'checkbox' | 'date';

export interface CustomFieldDef {
  id: string;
  name: string;
  type: CustomFieldType;
  options?: string[];  // select型の選択肢
  showOnCard?: boolean;
}

export interface CustomFieldValue {
  fieldId: string;
  value: string | number | boolean;
}

// ===== ソート =====
export type SortKey = 'none' | 'title' | 'dueAsc' | 'dueDesc' | 'createdAsc' | 'createdDesc' | 'priority' | 'assignee';

// ===== ユーザープロフィール設定 =====
export interface UserProfile {
  name: string;
  department: string;
  role: string;
  email: string;
  phone: string;
}

// ===== 通知エントリ =====
export interface NotificationEntry {
  id: string;
  text: string;
  time: string;
  unread: boolean;
  type: 'due' | 'comment' | 'done' | 'moved' | 'mention';
  cardId?: string;
}

// ===== UI設定 =====
export interface UiPrefs {
  density: DensityMode;
  theme: ThemeMode;
  viewMode: ViewMode;
  darkMode?: boolean;  // ダークモードフラグ
  sortKey?: SortKey;   // ソートキー
  activePage?: PageMode; // 現在のナビゲーションページ
  fontSize?: 'small' | 'medium' | 'large'; // フォントサイズ
  language?: 'ja' | 'en'; // 言語設定
  colorThemeId?: string; // カラーテーマID
}

export const DEFAULT_UI_PREFS: UiPrefs = {
  density: 'standard',
  theme: 'light',
  viewMode: 'board',
  darkMode: false,
  sortKey: 'none',
  activePage: 'board',
  fontSize: 'medium',
  language: 'ja',
  colorThemeId: 'factory-yellow',
};
