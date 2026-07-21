import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from 'nanoid';
import type {
  Board, Card, Column, Comment, FilterState, SavedView, KpiData,
  Priority, ColumnStatus, BoardMeta, Label, CardTemplate, UiPrefs, ActivityEntry,
  CustomFieldDef, CustomFieldValue, UserProfile, NotificationEntry,
} from '../types';
import { MOCK_BOARD, MOCK_USERS } from './mockData';
import { EMPTY_FILTER, DEFAULT_UI_PREFS } from '../types';
import {
  saveBoards, loadBoards,
  saveActiveBoardId, loadActiveBoardId,
  saveSavedViews, loadSavedViews,
  saveFilter, loadFilter,
  exportBoardsJson, importBoardsJson, clearAll,
} from './storage';

// ===== ユーティリティ =====
const todayStr = () => new Date().toISOString().slice(0, 10);

function getThisWeekRange(): { from: string; to: string } {
  const now = new Date();
  const day = now.getDay();
  const mon = new Date(now);
  mon.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { from: fmt(mon), to: fmt(sun) };
}

function applyFilter(cards: Card[], columns: Board['columns'], f: FilterState): Set<string> {
  const today = todayStr();
  const thisWeek = getThisWeekRange();

  const visible = cards.filter(c => {
    if (c.archived && !f.showArchived) return false;
    if (!c.archived && f.showArchived) return false;
    if (f.search) {
      const q = f.search.toLowerCase();
      if (!c.title.toLowerCase().includes(q) && !c.taskId.toLowerCase().includes(q)) return false;
    }
    if (f.priorities.length > 0 && !f.priorities.includes(c.priority)) return false;
    if (f.assigneeIds.length > 0 && !f.assigneeIds.includes(c.assigneeId)) return false;
    if (f.columnStatuses.length > 0) {
      const col = columns.find(col => col.id === c.columnId);
      if (!col || !f.columnStatuses.includes(col.status)) return false;
    }
    if (f.tags.length > 0 && !f.tags.some(t => c.tags.includes(t))) return false;
    if (f.labelIds && f.labelIds.length > 0 && !f.labelIds.some(id => c.labelIds.includes(id))) return false;

    if (f.duePreset === 'overdue') {
      if (!c.dueDate || c.dueDate >= today) return false;
      const col = columns.find(col => col.id === c.columnId);
      if (col?.status === 'done') return false;
    } else if (f.duePreset === 'this_week') {
      if (!c.dueDate) return false;
      if (c.dueDate < thisWeek.from || c.dueDate > thisWeek.to) return false;
    } else {
      if (f.dueBefore && c.dueDate && c.dueDate > f.dueBefore) return false;
      if (f.dueAfter  && c.dueDate && c.dueDate < f.dueAfter)  return false;
    }
    return true;
  });
  return new Set(visible.map(c => c.id));
}

function calcKpi(cards: Card[], filteredIds: Set<string>, columns: Column[]): KpiData {
  const visible = cards.filter(c => filteredIds.has(c.id));
  const total = visible.length;
  const doneColIds = columns.filter(c => c.status === 'done').map(c => c.id);
  const done = visible.filter(c => doneColIds.includes(c.columnId)).length;
  const inprogress = visible.filter(c => columns.find(col => col.id === c.columnId)?.status === 'inprogress').length;
  const review = visible.filter(c => columns.find(col => col.id === c.columnId)?.status === 'review').length;
  const todo = visible.filter(c => columns.find(col => col.id === c.columnId)?.status === 'todo').length;
  const urgent = visible.filter(c => c.priority === 'urgent').length;
  const overdueCount = visible.filter(
    c => c.dueDate && c.dueDate < todayStr() && !doneColIds.includes(c.columnId)
  ).length;
  const avgProgress = total > 0 ? Math.round(visible.reduce((s, c) => s + c.progress, 0) / total) : 0;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, done, inprogress, review, todo, urgent, overdueCount, avgProgress, completionRate };
}

// ===== Undo/Redo =====
const MAX_HISTORY = 30;
const undoStacks: Record<string, Board[]> = {};
const redoStacks: Record<string, Board[]> = {};
function getUndoStack(boardId: string): Board[] { if (!undoStacks[boardId]) undoStacks[boardId] = []; return undoStacks[boardId]; }
function getRedoStack(boardId: string): Board[] { if (!redoStacks[boardId]) redoStacks[boardId] = []; return redoStacks[boardId]; }
function pushHistory(board: Board) {
  const stack = getUndoStack(board.id);
  stack.push(JSON.parse(JSON.stringify(board)));
  if (stack.length > MAX_HISTORY) stack.shift();
  getRedoStack(board.id).length = 0;
}

// ===== アクティビティ記録ヘルパー =====
function makeActivity(type: ActivityEntry['type'], cardId: string, message: string): ActivityEntry {
  return {
    id: nanoid(),
    type,
    cardId,
    authorId: 'u1',
    authorName: '田中 K.',
    authorInitials: 'TK',
    authorColor: '#FFD600',
    message,
    createdAt: new Date().toISOString(),
  };
}

// ===== 新規ボードのテンプレート =====
function createEmptyBoard(name: string, lineName: string, sprint: string): Board {
  const id = `board-${nanoid()}`;
  return {
    id, name, lineName, sprint,
    labels: [],
    templates: [],
    columns: [
      { id: `${id}-col-todo`,       status: 'todo',       title: '未着手',        subtitle: 'BACKLOG',     order: 0 },
      { id: `${id}-col-inprogress`, status: 'inprogress', title: '作業中',        subtitle: 'IN PROGRESS', order: 1 },
      { id: `${id}-col-review`,     status: 'review',     title: '検査・レビュー', subtitle: 'REVIEW',      order: 2 },
      { id: `${id}-col-done`,       status: 'done',       title: '完了',          subtitle: 'DONE',        order: 3 },
    ],
    cards: [],
  };
}

// ===== localStorage 初期読み込み =====
function loadInitialState() {
  const storedBoards = loadBoards();
  const storedViewId = loadActiveBoardId();
  const storedViews  = loadSavedViews();
  const storedFilter = loadFilter();

  // 旧データ互換: labelIds / activity / labels / templates がない場合は補完
  const boards: Board[] = (storedBoards ?? [MOCK_BOARD]).map(b => ({
    ...b,
    labels:    b.labels    ?? [],
    templates: b.templates ?? [],
    cards: b.cards.map(c => ({
      ...c,
      labelIds: c.labelIds ?? [],
      activity: c.activity ?? [],
    })),
  }));

  const activeBoardId = (storedViewId && boards.find(b => b.id === storedViewId))
    ? storedViewId : boards[0].id;
  const savedViews = storedViews ?? [
    { id: 'view-urgent', name: '緊急タスク',         filter: { ...EMPTY_FILTER, priorities: ['urgent'] }, createdAt: new Date().toISOString() },
    { id: 'view-mine',   name: '自分のタスク (田中)', filter: { ...EMPTY_FILTER, assigneeIds: ['u1'] },  createdAt: new Date().toISOString() },
  ];
  const filter = storedFilter ?? { ...EMPTY_FILTER };
  return { boards, activeBoardId, savedViews, filter };
}

// ===== State型 =====
interface BoardState {
  boards: Board[];
  activeBoardId: string;
  board: Board;
  users: typeof MOCK_USERS;
  filter: FilterState;
  savedViews: SavedView[];
  activeViewId: string | null;
  kpi: KpiData;
  filteredCardIds: Set<string>;
  canUndo: boolean;
  canRedo: boolean;
  uiPrefs: UiPrefs;
  userProfile: UserProfile;
  notifications: NotificationEntry[];

  // ボード管理
  addBoard: (data: { name: string; lineName: string; sprint: string }) => void;
  deleteBoard: (boardId: string) => void;
  switchBoard: (boardId: string) => void;
  updateBoardMeta: (boardId: string, data: Partial<BoardMeta & { sprintStartDate?: string; sprintEndDate?: string }>) => void;

  // ラベル管理
  addLabel: (label: Omit<Label, 'id'>) => void;
  updateLabel: (labelId: string, data: Partial<Label>) => void;
  deleteLabel: (labelId: string) => void;

  // テンプレート管理
  addTemplate: (tpl: Omit<CardTemplate, 'id'>) => void;
  deleteTemplate: (tplId: string) => void;
  addCardFromTemplate: (columnId: string, tplId: string) => void;

  // カード操作
  moveCard: (cardId: string, toColumnId: string, toIndex: number) => void;
  addCard: (columnId: string, data: Partial<Card>) => void;
  updateCard: (cardId: string, data: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  archiveCard: (cardId: string) => void;
  unarchiveCard: (cardId: string) => void;
  toggleChecklistItem: (cardId: string, itemId: string) => void;
  addChecklistItem: (cardId: string, label: string) => void;
  deleteChecklistItem: (cardId: string, itemId: string) => void;
  addComment: (cardId: string, body: string) => void;
  deleteComment: (cardId: string, commentId: string) => void;
  addActivity: (cardId: string, entry: Omit<ActivityEntry, 'id' | 'createdAt'>) => void;

  // カラム操作
  addColumn: (data: { title: string; subtitle: string; status: ColumnStatus; wipLimit?: number; color?: string }) => void;
  updateColumn: (columnId: string, data: Partial<Column>) => void;
  deleteColumn: (columnId: string) => void;
  moveColumn: (columnId: string, toIndex: number) => void;

  // フィルター
  setFilter: (f: Partial<FilterState>) => void;
  resetFilter: () => void;

  // 保存ビュー
  saveView: (name: string) => void;
  loadView: (viewId: string) => void;
  deleteView: (viewId: string) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;

  // UI設定
  setUiPrefs: (prefs: Partial<UiPrefs>) => void;

  // カードコピー
  copyCard: (cardId: string, toColumnId?: string) => void;

  // 一括操作
  bulkMoveCards: (cardIds: string[], toColumnId: string) => void;
  bulkDeleteCards: (cardIds: string[]) => void;
  bulkArchiveCards: (cardIds: string[]) => void;
  bulkSetAssignee: (cardIds: string[], assigneeId: string) => void;
  bulkSetPriority: (cardIds: string[], priority: Priority) => void;

  // カスタムフィールド
  addCustomField: (def: Omit<CustomFieldDef, 'id'>) => void;
  updateCustomField: (fieldId: string, data: Partial<CustomFieldDef>) => void;
  deleteCustomField: (fieldId: string) => void;
  setCardCustomField: (cardId: string, fieldId: string, value: CustomFieldValue['value']) => void;

  // コメント編集
  updateComment: (cardId: string, commentId: string, body: string) => void;

  // ボード複製
  duplicateBoard: (boardId: string) => void;

  // 別ボードへカードをコピー/移動
  copyCardToBoard: (cardId: string, toBoardId: string, toColumnId: string) => void;
  moveCardToBoard: (cardId: string, toBoardId: string, toColumnId: string) => void;

  // 依存関係設定
  setCardBlockedBy: (cardId: string, blockedByIds: string[]) => void;

  // エクスポート/インポート
  exportJson: () => void;
  importJson: (file: File) => Promise<void>;
  exportCsv: () => void;

  // ユーザープロフィール
  setUserProfile: (profile: Partial<UserProfile>) => void;

  // 通知
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (entry: Omit<NotificationEntry, 'id'>) => void;

  // データリセット
  resetAllData: () => void;
}

// ===== ストア =====
export const useBoardStore = create<BoardState>()(
  immer((set, get) => {
    const recompute = (
      draft: { board: Board; filter: FilterState; kpi: KpiData; filteredCardIds: Set<string>; canUndo: boolean; canRedo: boolean }
    ) => {
      const ids = applyFilter(draft.board.cards, draft.board.columns, draft.filter);
      draft.filteredCardIds = ids;
      draft.kpi = calcKpi(draft.board.cards, ids, draft.board.columns);
      draft.canUndo = getUndoStack(draft.board.id).length > 0;
      draft.canRedo = getRedoStack(draft.board.id).length > 0;
    };

    const syncActiveBoard = (draft: { boards: Board[]; activeBoardId: string; board: Board }) => {
      const idx = draft.boards.findIndex(b => b.id === draft.activeBoardId);
      if (idx >= 0) draft.boards[idx] = draft.board;
    };

    const init = loadInitialState();
    const activeBoard = init.boards.find(b => b.id === init.activeBoardId) ?? init.boards[0];
    const initIds = applyFilter(activeBoard.cards, activeBoard.columns, init.filter);
    const initKpi = calcKpi(activeBoard.cards, initIds, activeBoard.columns);

    return {
      boards: init.boards,
      activeBoardId: init.activeBoardId,
      board: activeBoard,
      users: MOCK_USERS,
      filter: init.filter,
      savedViews: init.savedViews,
      activeViewId: null,
      kpi: initKpi,
      filteredCardIds: initIds,
      canUndo: false,
      canRedo: false,
      uiPrefs: DEFAULT_UI_PREFS,
      userProfile: {
        name: '田中 K.',
        department: '製造課',
        role: '班長',
        email: 'tanaka.k@factflow.jp',
        phone: '090-1234-5678',
      },
      notifications: [
        { id: 'n1', text: '#MFG-035 コンベア速度最適化 — 期限が近づいています', time: '10分前', unread: true, type: 'due' as const },
        { id: 'n2', text: '#MFG-038 溶接ライン自動化 フェーズ2 — 山本 T. がコメントしました', time: '1時間前', unread: true, type: 'comment' as const },
        { id: 'n3', text: '#MFG-039 塗装ブース排気フィルター交換 — 完了しました', time: '3時間前', unread: false, type: 'done' as const },
        { id: 'n4', text: '#MFG-041 設備点検チェックリスト — 鈴木 M. が担当者に設定しました', time: '5時間前', unread: true, type: 'mention' as const },
        { id: 'n5', text: '#MFG-033 プレス機オーバーホール — 「作業中」に移動されました', time: '昨日', unread: false, type: 'moved' as const },
        { id: 'n6', text: '#MFG-040 ベルトコンベア連結部修理 — 期限が超過しました', time: '昨日', unread: true, type: 'due' as const },
      ],

      // ===== ボード管理 =====
      addBoard: (data) => set(state => {
        const newBoard = createEmptyBoard(data.name, data.lineName, data.sprint);
        state.boards.push(newBoard);
        state.activeBoardId = newBoard.id;
        state.board = newBoard;
        state.filter = { ...EMPTY_FILTER };
        state.activeViewId = null;
        recompute(state);
        saveBoards(state.boards as Board[]);
        saveActiveBoardId(state.activeBoardId);
      }),
      deleteBoard: (boardId) => set(state => {
        if (state.boards.length <= 1) return;
        state.boards = state.boards.filter(b => b.id !== boardId);
        if (state.activeBoardId === boardId) {
          const next = state.boards[0];
          state.activeBoardId = next.id;
          state.board = next;
          state.filter = { ...EMPTY_FILTER };
          state.activeViewId = null;
          recompute(state);
        }
        saveBoards(state.boards as Board[]);
        saveActiveBoardId(state.activeBoardId);
      }),
      switchBoard: (boardId) => set(state => {
        const target = state.boards.find(b => b.id === boardId);
        if (!target || target.id === state.activeBoardId) return;
        syncActiveBoard(state);
        state.activeBoardId = boardId;
        state.board = target;
        state.filter = { ...EMPTY_FILTER };
        state.activeViewId = null;
        recompute(state);
        saveActiveBoardId(boardId);
      }),
      updateBoardMeta: (boardId, data) => set(state => {
        const board = state.boards.find(b => b.id === boardId);
        if (!board) return;
        Object.assign(board, data);
        if (state.activeBoardId === boardId) Object.assign(state.board, data);
        saveBoards(state.boards as Board[]);
      }),

      // ===== ラベル管理 =====
      addLabel: (label) => set(state => {
        const newLabel: Label = { id: `lbl-${nanoid()}`, ...label };
        state.board.labels.push(newLabel);
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      updateLabel: (labelId, data) => set(state => {
        const lbl = state.board.labels.find(l => l.id === labelId);
        if (!lbl) return;
        Object.assign(lbl, data);
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      deleteLabel: (labelId) => set(state => {
        state.board.labels = state.board.labels.filter(l => l.id !== labelId);
        state.board.cards.forEach(c => {
          c.labelIds = c.labelIds.filter(id => id !== labelId);
        });
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== テンプレート管理 =====
      addTemplate: (tpl) => set(state => {
        const newTpl: CardTemplate = { id: `tpl-${nanoid()}`, ...tpl };
        state.board.templates.push(newTpl);
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      deleteTemplate: (tplId) => set(state => {
        state.board.templates = state.board.templates.filter(t => t.id !== tplId);
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      addCardFromTemplate: (columnId, tplId) => set(state => {
        const tpl = state.board.templates.find(t => t.id === tplId);
        if (!tpl) return;
        pushHistory(state.board);
        const colCards = state.board.cards.filter(c => c.columnId === columnId);
        const maxOrder = colCards.length > 0 ? Math.max(...colCards.map(c => c.order)) + 1 : 0;
        const allNums = state.board.cards.map(c => parseInt(c.taskId.replace('#MFG-', ''), 10)).filter(n => !isNaN(n));
        const nextNum = allNums.length > 0 ? Math.max(...allNums) + 1 : 100;
        const newCard: Card = {
          id: nanoid(),
          taskId: `#MFG-${String(nextNum).padStart(3, '0')}`,
          title: tpl.defaults.title ?? '新規タスク',
          description: tpl.defaults.description ?? '',
          priority: tpl.defaults.priority ?? 'normal',
          tags: tpl.defaults.tags ?? [],
          labelIds: tpl.defaults.labelIds ?? [],
          assigneeId: state.users[0].id,
          progress: 0,
          checklist: (tpl.defaults.checklist ?? []).map(i => ({ ...i, id: nanoid(), done: false })),
          comments: [],
          activity: [makeActivity('created', '', 'テンプレートからカードを作成しました')],
          columnId,
          order: maxOrder,
          createdAt: new Date().toISOString(),
          archived: false,
          templateId: tplId,
        };
        state.board.cards.push(newCard);
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== カード: ドラッグ&ドロップ =====
      moveCard: (cardId, toColumnId, toIndex) => set(state => {
        pushHistory(state.board);
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        const fromCol = state.board.columns.find(c => c.id === card.columnId);
        const toCol   = state.board.columns.find(c => c.id === toColumnId);
        if (fromCol && toCol && fromCol.id !== toCol.id) {
          card.activity.push(makeActivity('moved', cardId, `${fromCol.title} → ${toCol.title} に移動しました`));
        }
        card.columnId = toColumnId;
        const colCards = [...state.board.cards]
          .filter(c => c.columnId === toColumnId && c.id !== cardId)
          .sort((a, b) => a.order - b.order);
        colCards.splice(toIndex, 0, card);
        colCards.forEach((c, i) => { c.order = i; });
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== カード CRUD =====
      addCard: (columnId, data) => set(state => {
        pushHistory(state.board);
        const colCards = state.board.cards.filter(c => c.columnId === columnId);
        const maxOrder = colCards.length > 0 ? Math.max(...colCards.map(c => c.order)) + 1 : 0;
        const allNums = state.board.cards.map(c => parseInt(c.taskId.replace('#MFG-', ''), 10)).filter(n => !isNaN(n));
        const nextNum = allNums.length > 0 ? Math.max(...allNums) + 1 : 100;
        const newCard: Card = {
          id: nanoid(),
          taskId: `#MFG-${String(nextNum).padStart(3, '0')}`,
          title: data.title ?? '新規タスク',
          description: data.description ?? '',
          priority: (data.priority as Priority) ?? 'normal',
          tags: data.tags ?? [],
          labelIds: data.labelIds ?? [],
          coverColor: data.coverColor,
          assigneeId: data.assigneeId ?? state.users[0].id,
          dueDate: data.dueDate,
          progress: 0,
          checklist: [],
          comments: [],
          activity: [makeActivity('created', '', 'カードを作成しました')],
          columnId,
          order: maxOrder,
          createdAt: new Date().toISOString(),
          archived: false,
        };
        state.board.cards.push(newCard);
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      updateCard: (cardId, data) => set(state => {
        pushHistory(state.board);
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        // アクティビティ記録
        if (data.priority && data.priority !== card.priority) {
          card.activity.push(makeActivity('priority_changed', cardId, `優先度を ${card.priority} → ${data.priority} に変更しました`));
        }
        if (data.assigneeId && data.assigneeId !== card.assigneeId) {
          card.activity.push(makeActivity('assignee_changed', cardId, '担当者を変更しました'));
        }
        if (data.dueDate && data.dueDate !== card.dueDate) {
          card.activity.push(makeActivity('due_changed', cardId, `納期を ${data.dueDate} に変更しました`));
        }
        Object.assign(card, data);
        if (data.checklist !== undefined) {
          const total = card.checklist.length;
          const done  = card.checklist.filter(i => i.done).length;
          card.progress = total > 0 ? Math.round((done / total) * 100) : 0;
        }
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      deleteCard: (cardId) => set(state => {
        pushHistory(state.board);
        state.board.cards = state.board.cards.filter(c => c.id !== cardId);
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== アーカイブ =====
      archiveCard: (cardId) => set(state => {
        pushHistory(state.board);
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        card.archived = true;
        card.activity.push(makeActivity('archived', cardId, 'カードをアーカイブしました'));
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      unarchiveCard: (cardId) => set(state => {
        pushHistory(state.board);
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        card.archived = false;
        card.activity.push(makeActivity('unarchived', cardId, 'アーカイブを解除しました'));
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== チェックリスト =====
      toggleChecklistItem: (cardId, itemId) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        const item = card.checklist.find(i => i.id === itemId);
        if (!item) return;
        item.done = !item.done;
        if (item.done) card.activity.push(makeActivity('checklist_done', cardId, `「${item.label}」を完了しました`));
        const total = card.checklist.length;
        const done  = card.checklist.filter(i => i.done).length;
        card.progress = total > 0 ? Math.round((done / total) * 100) : 0;
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      addChecklistItem: (cardId, label) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        card.checklist.push({ id: nanoid(), label, done: false });
        const total = card.checklist.length;
        const done  = card.checklist.filter(i => i.done).length;
        card.progress = total > 0 ? Math.round((done / total) * 100) : 0;
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      deleteChecklistItem: (cardId, itemId) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        card.checklist = card.checklist.filter(i => i.id !== itemId);
        const total = card.checklist.length;
        const done  = card.checklist.filter(i => i.done).length;
        card.progress = total > 0 ? Math.round((done / total) * 100) : 0;
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== コメント =====
      addComment: (cardId, body) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        const me = state.users[0];
        const comment: Comment = {
          id: nanoid(), authorId: me.id, authorName: me.name,
          authorInitials: me.initials, authorColor: me.color, body,
          createdAt: new Date().toISOString(),
        };
        card.comments.push(comment);
        card.activity.push(makeActivity('commented', cardId, 'コメントを追加しました'));
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      deleteComment: (cardId, commentId) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        card.comments = card.comments.filter(c => c.id !== commentId);
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      addActivity: (cardId, entry) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        card.activity.push({ id: nanoid(), createdAt: new Date().toISOString(), ...entry });
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== カラム CRUD =====
      addColumn: (data) => set(state => {
        pushHistory(state.board);
        const maxOrder = state.board.columns.length > 0
          ? Math.max(...state.board.columns.map(c => c.order)) + 1 : 0;
        const newCol: Column = {
          id: `col-${nanoid()}`, status: data.status, title: data.title,
          subtitle: data.subtitle, order: maxOrder,
          wipLimit: data.wipLimit ?? 0, color: data.color,
        };
        state.board.columns.push(newCol);
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      updateColumn: (columnId, data) => set(state => {
        pushHistory(state.board);
        const col = state.board.columns.find(c => c.id === columnId);
        if (!col) return;
        Object.assign(col, data);
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      deleteColumn: (columnId) => set(state => {
        pushHistory(state.board);
        const sorted = [...state.board.columns].sort((a, b) => a.order - b.order);
        const firstCol = sorted.find(c => c.id !== columnId);
        if (firstCol) {
          state.board.cards.filter(c => c.columnId === columnId).forEach(c => { c.columnId = firstCol.id; });
        } else {
          state.board.cards = state.board.cards.filter(c => c.columnId !== columnId);
        }
        state.board.columns = state.board.columns.filter(c => c.id !== columnId);
        [...state.board.columns].sort((a, b) => a.order - b.order).forEach((c, i) => { c.order = i; });
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      moveColumn: (columnId, toIndex) => set(state => {
        pushHistory(state.board);
        const sorted = [...state.board.columns].sort((a, b) => a.order - b.order);
        const fromIndex = sorted.findIndex(c => c.id === columnId);
        if (fromIndex < 0) return;
        const [moved] = sorted.splice(fromIndex, 1);
        sorted.splice(toIndex, 0, moved);
        sorted.forEach((c, i) => {
          const col = state.board.columns.find(x => x.id === c.id);
          if (col) col.order = i;
        });
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== フィルター =====
      setFilter: (partial) => set(state => {
        state.filter = { ...state.filter, ...partial };
        state.activeViewId = null;
        recompute(state);
        saveFilter(state.filter as FilterState);
      }),
      resetFilter: () => set(state => {
        state.filter = { ...EMPTY_FILTER };
        state.activeViewId = null;
        recompute(state);
        saveFilter(state.filter as FilterState);
      }),

      // ===== 保存ビュー =====
      saveView: (name) => set(state => {
        const view: SavedView = { id: nanoid(), name, filter: { ...state.filter }, createdAt: new Date().toISOString() };
        state.savedViews.push(view);
        state.activeViewId = view.id;
        saveSavedViews(state.savedViews as SavedView[]);
      }),
      loadView: (viewId) => set(state => {
        const view = state.savedViews.find(v => v.id === viewId);
        if (!view) return;
        state.filter = { ...view.filter };
        state.activeViewId = viewId;
        recompute(state);
        saveFilter(state.filter as FilterState);
      }),
      deleteView: (viewId) => set(state => {
        state.savedViews = state.savedViews.filter(v => v.id !== viewId);
        if (state.activeViewId === viewId) state.activeViewId = null;
        saveSavedViews(state.savedViews as SavedView[]);
      }),

      // ===== Undo / Redo =====
      undo: () => set(state => {
        const stack = getUndoStack(state.board.id);
        const prev = stack.pop();
        if (!prev) return;
        getRedoStack(state.board.id).push(JSON.parse(JSON.stringify(state.board)));
        state.board = prev as Board;
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      redo: () => set(state => {
        const stack = getRedoStack(state.board.id);
        const next = stack.pop();
        if (!next) return;
        getUndoStack(state.board.id).push(JSON.parse(JSON.stringify(state.board)));
        state.board = next as Board;
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== UI設定 =====
      setUiPrefs: (prefs) => set(state => {
        state.uiPrefs = { ...state.uiPrefs, ...prefs };
      }),

      // ===== カードコピー =====
      copyCard: (cardId, toColumnId) => set(state => {
        pushHistory(state.board);
        const src = state.board.cards.find(c => c.id === cardId);
        if (!src) return;
        const destColId = toColumnId ?? src.columnId;
        const colCards = state.board.cards.filter(c => c.columnId === destColId);
        const maxOrder = colCards.length > 0 ? Math.max(...colCards.map(c => c.order)) + 1 : 0;
        const allNums = state.board.cards.map(c => parseInt(c.taskId.replace('#MFG-', ''), 10)).filter(n => !isNaN(n));
        const nextNum = allNums.length > 0 ? Math.max(...allNums) + 1 : 100;
        const copy: Card = {
          ...JSON.parse(JSON.stringify(src)),
          id: nanoid(),
          taskId: `#MFG-${String(nextNum).padStart(3, '0')}`,
          columnId: destColId,
          order: maxOrder,
          createdAt: new Date().toISOString(),
          archived: false,
          comments: [],
          activity: [makeActivity('created', '', `「${src.title}」のコピーから作成しました`)],
          progress: src.progress,
          checklist: src.checklist.map(i => ({ ...i, id: nanoid() })),
        };
        state.board.cards.push(copy);
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== 一括操作 =====
      bulkMoveCards: (cardIds, toColumnId) => set(state => {
        pushHistory(state.board);
        const toCol = state.board.columns.find(c => c.id === toColumnId);
        if (!toCol) return;
        const existingInDest = state.board.cards.filter(c => c.columnId === toColumnId && !cardIds.includes(c.id));
        let nextOrder = existingInDest.length > 0 ? Math.max(...existingInDest.map(c => c.order)) + 1 : 0;
        cardIds.forEach(id => {
          const card = state.board.cards.find(c => c.id === id);
          if (!card) return;
          const fromCol = state.board.columns.find(c => c.id === card.columnId);
          if (fromCol && fromCol.id !== toColumnId) {
            card.activity.push(makeActivity('moved', id, `${fromCol.title} → ${toCol.title} に移動しました`));
          }
          card.columnId = toColumnId;
          card.order = nextOrder++;
        });
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      bulkDeleteCards: (cardIds) => set(state => {
        pushHistory(state.board);
        state.board.cards = state.board.cards.filter(c => !cardIds.includes(c.id));
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      bulkArchiveCards: (cardIds) => set(state => {
        pushHistory(state.board);
        cardIds.forEach(id => {
          const card = state.board.cards.find(c => c.id === id);
          if (card) {
            card.archived = true;
            card.activity.push(makeActivity('archived', id, 'カードをアーカイブしました'));
          }
        });
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      bulkSetAssignee: (cardIds, assigneeId) => set(state => {
        pushHistory(state.board);
        cardIds.forEach(id => {
          const card = state.board.cards.find(c => c.id === id);
          if (card) {
            card.activity.push(makeActivity('assignee_changed', id, '担当者を変更しました'));
            card.assigneeId = assigneeId;
          }
        });
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),
      bulkSetPriority: (cardIds, priority) => set(state => {
        pushHistory(state.board);
        cardIds.forEach(id => {
          const card = state.board.cards.find(c => c.id === id);
          if (card) {
            card.activity.push(makeActivity('priority_changed', id, `優先度を ${priority} に変更しました`));
            card.priority = priority;
          }
        });
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== カスタムフィールド =====
      addCustomField: (def) => set(state => {
        if (!state.board.customFields) state.board.customFields = [];
        state.board.customFields.push({ id: `cf-${nanoid()}`, ...def });
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      updateCustomField: (fieldId, data) => set(state => {
        const field = (state.board.customFields ?? []).find(f => f.id === fieldId);
        if (!field) return;
        Object.assign(field, data);
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      deleteCustomField: (fieldId) => set(state => {
        state.board.customFields = (state.board.customFields ?? []).filter(f => f.id !== fieldId);
        state.board.cards.forEach(c => {
          if (c.customFieldValues) {
            delete c.customFieldValues[fieldId];
          }
        });
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),
      setCardCustomField: (cardId, fieldId, value) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        if (!card.customFieldValues) card.customFieldValues = {};
        card.customFieldValues[fieldId] = value;
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== コメント編集 =====
      updateComment: (cardId, commentId, body) => set(state => {
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        const comment = card.comments.find(c => c.id === commentId);
        if (!comment) return;
        comment.body = body;
        syncActiveBoard(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== ボード複製 =====
      duplicateBoard: (boardId) => set(state => {
        const src = state.boards.find(b => b.id === boardId);
        if (!src) return;
        const newId = `board-${nanoid()}`;
        const colIdMap: Record<string, string> = {};
        src.columns.forEach(c => { colIdMap[c.id] = `${newId}-col-${nanoid()}`; });
        const newBoard: Board = {
          ...JSON.parse(JSON.stringify(src)),
          id: newId,
          name: `${src.name} (コピー)`,
          columns: src.columns.map(c => ({ ...c, id: colIdMap[c.id] })),
          cards: src.cards.map(c => ({
            ...c,
            id: nanoid(),
            columnId: colIdMap[c.id] ?? c.columnId,
            comments: [],
            activity: [],
          })),
        };
        state.boards.push(newBoard);
        state.activeBoardId = newId;
        state.board = newBoard;
        state.filter = { ...EMPTY_FILTER };
        state.activeViewId = null;
        recompute(state);
        saveBoards(state.boards as Board[]);
        saveActiveBoardId(newId);
      }),

      // ===== 別ボードへカードをコピー =====
      copyCardToBoard: (cardId, toBoardId, toColumnId) => set(state => {
        const src = state.board.cards.find(c => c.id === cardId);
        if (!src) return;
        const targetBoardIdx = state.boards.findIndex(b => b.id === toBoardId);
        if (targetBoardIdx < 0) return;
        const targetBoard = state.boards[targetBoardIdx];
        const colCards = targetBoard.cards.filter(c => c.columnId === toColumnId);
        const maxOrder = colCards.length > 0 ? Math.max(...colCards.map(c => c.order)) + 1 : 0;
        const allNums = targetBoard.cards.map(c => parseInt(c.taskId.replace('#MFG-', ''), 10)).filter(n => !isNaN(n));
        const nextNum = allNums.length > 0 ? Math.max(...allNums) + 1 : 100;
        const copy: Card = {
          ...JSON.parse(JSON.stringify(src)),
          id: nanoid(),
          taskId: `#MFG-${String(nextNum).padStart(3, '0')}`,
          columnId: toColumnId,
          order: maxOrder,
          createdAt: new Date().toISOString(),
          archived: false,
          comments: [],
          activity: [makeActivity('created', '', `「${src.title}」を別ボードからコピーしました`)],
          checklist: src.checklist.map(i => ({ ...i, id: nanoid() })),
        };
        state.boards[targetBoardIdx].cards.push(copy);
        saveBoards(state.boards as Board[]);
      }),

      // ===== 別ボードへカードを移動 =====
      moveCardToBoard: (cardId, toBoardId, toColumnId) => set(state => {
        const src = state.board.cards.find(c => c.id === cardId);
        if (!src) return;
        const targetBoardIdx = state.boards.findIndex(b => b.id === toBoardId);
        if (targetBoardIdx < 0) return;
        const targetBoard = state.boards[targetBoardIdx];
        const colCards = targetBoard.cards.filter(c => c.columnId === toColumnId);
        const maxOrder = colCards.length > 0 ? Math.max(...colCards.map(c => c.order)) + 1 : 0;
        const allNums = targetBoard.cards.map(c => parseInt(c.taskId.replace('#MFG-', ''), 10)).filter(n => !isNaN(n));
        const nextNum = allNums.length > 0 ? Math.max(...allNums) + 1 : 100;
        const moved: Card = {
          ...JSON.parse(JSON.stringify(src)),
          id: nanoid(),
          taskId: `#MFG-${String(nextNum).padStart(3, '0')}`,
          columnId: toColumnId,
          order: maxOrder,
          createdAt: new Date().toISOString(),
          activity: [...src.activity, makeActivity('moved', src.id, `別ボードへ移動しました`)],
        };
        state.boards[targetBoardIdx].cards.push(moved);
        // 元ボードから削除
        state.board.cards = state.board.cards.filter(c => c.id !== cardId);
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== 依存関係設定 =====
      setCardBlockedBy: (cardId, blockedByIds) => set(state => {
        pushHistory(state.board);
        const card = state.board.cards.find(c => c.id === cardId);
        if (!card) return;
        // 旧依存関係の blocks を解除
        const oldBlockedBy = card.blockedBy ?? [];
        oldBlockedBy.forEach(depId => {
          const dep = state.board.cards.find(c => c.id === depId);
          if (dep) dep.blocks = (dep.blocks ?? []).filter(id => id !== cardId);
        });
        // 新依存関係を設定
        card.blockedBy = blockedByIds;
        blockedByIds.forEach(depId => {
          const dep = state.board.cards.find(c => c.id === depId);
          if (dep) {
            if (!dep.blocks) dep.blocks = [];
            if (!dep.blocks.includes(cardId)) dep.blocks.push(cardId);
          }
        });
        card.activity.push(makeActivity('updated', cardId, `依存関係を更新しました`));
        syncActiveBoard(state);
        recompute(state);
        saveBoards(state.boards as Board[]);
      }),

      // ===== エクスポート/インポート =====
      exportJson: () => {
        const { boards } = get();
        exportBoardsJson(boards);
      },
      importJson: async (file: File) => {
        try {
          const imported = await importBoardsJson(file);
          set(state => {
            state.boards = imported as Board[];
            const first = imported[0];
            state.activeBoardId = first.id;
            state.board = first as Board;
            state.filter = { ...EMPTY_FILTER };
            state.activeViewId = null;
            recompute(state);
            saveBoards(imported as Board[]);
            saveActiveBoardId(first.id);
          });
        } catch (err) {
          console.error('[importJson]', err);
          throw err;
        }
      },

      // ===== CSVエクスポート =====
      exportCsv: () => {
        const { board, users } = get();
        const headers = ['タスクID', 'タイトル', 'ステータス', '優先度', '担当者', '納期', '開始日', '進捗(%)', 'タグ', 'ラベル', '説明', 'アーカイブ', '作成日'];
        const colMap = Object.fromEntries(board.columns.map(c => [c.id, c.title]));
        const labelMap = Object.fromEntries((board.labels ?? []).map(l => [l.id, l.name]));
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]));
        const rows = board.cards.map(c => [
          c.taskId,
          c.title,
          colMap[c.columnId] ?? '',
          c.priority === 'urgent' ? '緊急' : c.priority === 'normal' ? '通常' : '低優先',
          userMap[c.assigneeId] ?? '',
          c.dueDate ?? '',
          c.startDate ?? '',
          String(c.progress),
          c.tags.join(' / '),
          c.labelIds.map(id => labelMap[id] ?? id).join(' / '),
          (c.description ?? '').replace(/\n/g, ' '),
          c.archived ? 'アーカイブ済' : '',
          c.createdAt.slice(0, 10),
        ]);
        const bom = '\uFEFF';
        const csv = bom + [headers, ...rows].map(row =>
          row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
        ).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${board.name}_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      },

      // ===== ユーザープロフィール =====
      setUserProfile: (profile) => set(state => {
        state.userProfile = { ...state.userProfile, ...profile };
      }),

      // ===== 通知管理 =====
      markNotificationRead: (id) => set(state => {
        const n = state.notifications.find(n => n.id === id);
        if (n) n.unread = false;
      }),
      markAllNotificationsRead: () => set(state => {
        state.notifications.forEach(n => { n.unread = false; });
      }),
      addNotification: (entry) => set(state => {
        state.notifications.unshift({ id: nanoid(), ...entry });
      }),

      // ===== データリセット =====
      resetAllData: () => set(state => {
        clearAll();
        const fresh = createEmptyBoard('新規ボード', '未設定', 'Sprint 1');
        state.boards = [fresh];
        state.activeBoardId = fresh.id;
        state.board = fresh;
        state.filter = { ...EMPTY_FILTER };
        state.savedViews = [];
        state.activeViewId = null;
        recompute(state);
      }),
    };
  }),
);
