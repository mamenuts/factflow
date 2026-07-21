import { useState, useCallback, useEffect } from 'react';
import {
  Box, Button, Tooltip, Tabs, Tab, useTheme,
  Select, MenuItem, FormControl,
} from '@mui/material';
import {
  Add, ViewKanban, TableChart, CalendarMonth, Timeline,
  Sort, Pool, Dashboard,
} from '@mui/icons-material';
import {
  DndContext, DragOverlay, PointerSensor,
  useSensor, useSensors, closestCorners,
} from '@dnd-kit/core';
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import {
  SortableContext, arrayMove, horizontalListSortingStrategy,
} from '@dnd-kit/sortable';

import type { Card, Column, SortKey } from '../../types';
import { COLORS, BRUTALIST_BORDER } from '../../styles/theme';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCard } from './KanbanCard';
import CardDetailDrawer from './CardDetailDrawer';
import { AddColumnModal } from './AddColumnModal';
import { BulkActionBar } from './BulkActionBar';
import { TableView } from '../views/TableView';
import { CalendarView } from '../views/CalendarView';
import { TimelineView } from '../views/TimelineView';
import { SwimLaneView } from '../views/SwimLaneView';
import { DashboardView } from '../views/DashboardView';
import { useBoardStore } from '../../store/boardStore';

// ============================================================
// KanbanBoard — ボード全体 + ビュー切替タブ
// ビュー: board / table / calendar / timeline
// ============================================================

type ViewMode = 'board' | 'table' | 'calendar' | 'timeline' | 'swimlane' | 'dashboard';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'none',        label: '並び順: デフォルト' },
  { value: 'dueAsc',      label: '納期: 昇順' },
  { value: 'dueDesc',     label: '納期: 降順' },
  { value: 'priority',    label: '優先度順' },
  { value: 'title',       label: 'タイトル順' },
  { value: 'createdDesc', label: '作成日: 新しい順' },
  { value: 'createdAsc',  label: '作成日: 古い順' },
  { value: 'assignee',    label: '担当者順' },
];

function sortCards(cards: Card[], sortKey: SortKey, users: { id: string; name: string }[]): Card[] {
  if (sortKey === 'none') return cards;
  const PRIORITY_ORDER: Record<string, number> = { urgent: 0, normal: 1, low: 2 };
  const sorted = [...cards];
  switch (sortKey) {
    case 'dueAsc':
      return sorted.sort((a, b) => (a.dueDate ?? '9999') < (b.dueDate ?? '9999') ? -1 : 1);
    case 'dueDesc':
      return sorted.sort((a, b) => (a.dueDate ?? '') > (b.dueDate ?? '') ? -1 : 1);
    case 'priority':
      return sorted.sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9));
    case 'title':
      return sorted.sort((a, b) => a.title.localeCompare(b.title, 'ja'));
    case 'createdDesc':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'createdAsc':
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    case 'assignee':
      return sorted.sort((a, b) => {
        const ua = users.find(u => u.id === a.assigneeId)?.name ?? '';
        const ub = users.find(u => u.id === b.assigneeId)?.name ?? '';
        return ua.localeCompare(ub, 'ja');
      });
    default:
      return sorted;
  }
}

// ===== 完了演出（工具モチーフ） =====
function CompletionEffect({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1800);
    return () => clearTimeout(t);
  }, [onDone]);

  const emojis = ['🔧', '⚙️', '🔩', '🛠️', '✨', '⚡'];
  return (
    <Box sx={{ position: 'fixed', left: x - 60, top: y - 60, width: 120, height: 120, pointerEvents: 'none', zIndex: 9999 }}>
      {emojis.map((em, i) => {
        const angle = (i / emojis.length) * 360;
        const rad = (angle * Math.PI) / 180;
        const tx = Math.cos(rad) * 55;
        const ty = Math.sin(rad) * 55;
        return (
          <Box key={i} sx={{
            position: 'absolute',
            left: '50%', top: '50%',
            fontSize: '1.4rem',
            animation: `ff-burst-${i} 1.6s ease-out forwards`,
            '@keyframes ff-burst-0': { '0%': { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, '100%': { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(1.2) rotate(360deg)`, opacity: 0 } },
            '@keyframes ff-burst-1': { '0%': { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, '100%': { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(1.2) rotate(360deg)`, opacity: 0 } },
            '@keyframes ff-burst-2': { '0%': { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, '100%': { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(1.2) rotate(360deg)`, opacity: 0 } },
            '@keyframes ff-burst-3': { '0%': { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, '100%': { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(1.2) rotate(360deg)`, opacity: 0 } },
            '@keyframes ff-burst-4': { '0%': { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, '100%': { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(1.2) rotate(360deg)`, opacity: 0 } },
            '@keyframes ff-burst-5': { '0%': { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, '100%': { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(1.2) rotate(360deg)`, opacity: 0 } },
          }}>
            {em}
          </Box>
        );
      })}
      <Box sx={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)',
        fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '0.7rem',
        color: '#FFD600', background: '#111', px: 1, py: 0.3,
        border: '2px solid #FFD600',
        animation: 'ff-label 1.6s ease-out forwards',
        '@keyframes ff-label': { '0%': { opacity: 0, transform: 'translate(-50%,-50%) scale(0.5)' }, '20%': { opacity: 1, transform: 'translate(-50%,-50%) scale(1.1)' }, '80%': { opacity: 1 }, '100%': { opacity: 0, transform: 'translate(-50%,-50%) scale(1)' } },
      }}>
        完了！
      </Box>
    </Box>
  );
}

export const KanbanBoard = () => {
  const { board, moveCard, moveColumn, users, uiPrefs, setUiPrefs } = useBoardStore();
  const muiTheme = useTheme();

  const [completionEffect, setCompletionEffect] = useState<{ x: number; y: number } | null>(null);

  // カードURLディープリンク対応
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cardId = params.get('card');
    if (cardId && board.cards.find(c => c.id === cardId)) {
      setDetailCardId(cardId);
    }
  }, [board.id]);

  const handleDetailClose = () => {
    setDetailCardId(null);
    // URLからcardパラメータを削除
    const url = new URL(window.location.href);
    url.searchParams.delete('card');
    window.history.replaceState({}, '', url.toString());
  };

  const [activeCard,    setActiveCard]    = useState<Card | null>(null);
  const [activeColumn,  setActiveColumn]  = useState<Column | null>(null);
  const [detailCardId,  setDetailCardId]  = useState<string | null>(null);
  const [addColOpen,    setAddColOpen]    = useState(false);
  const [viewMode,      setViewMode]      = useState<ViewMode>('board');
  const [selectedIds,   setSelectedIds]   = useState<Set<string>>(new Set());
  const [bulkMode,      setBulkMode]      = useState(false);

  const sortKey = uiPrefs.sortKey ?? 'none';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const id = event.active.id as string;
    if (id.startsWith('column-')) {
      const col = board.columns.find(c => c.id === id.replace('column-', ''));
      setActiveColumn(col ?? null); setActiveCard(null);
    } else {
      const card = board.cards.find(c => c.id === id);
      setActiveCard(card ?? null); setActiveColumn(null);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id as string;
    const overId   = over.id as string;
    if (activeId.startsWith('column-')) return;

    const activeCardObj = board.cards.find(c => c.id === activeId);
    if (!activeCardObj) return;
    const overIsColumn   = board.columns.some(col => col.id === overId);
    const overCard       = board.cards.find(c => c.id === overId);
    const targetColumnId = overIsColumn ? overId : overCard?.columnId ?? activeCardObj.columnId;
    if (activeCardObj.columnId === targetColumnId) return;

    // 完了カラムへのドロップ演出検出
    const targetCol = board.columns.find(c => c.id === targetColumnId);
    const srcCol    = board.columns.find(c => c.id === activeCardObj.columnId);
    if (targetCol?.status === 'done' && srcCol?.status !== 'done') {
      const rect = (event.over?.rect) as { left: number; top: number; width: number; height: number } | undefined;
      if (rect) {
        setCompletionEffect({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    }

    const destCards  = [...board.cards].filter(c => c.columnId === targetColumnId).sort((a, b) => a.order - b.order);
    const overIndex  = overCard ? destCards.findIndex(c => c.id === overId) : destCards.length;
    moveCard(activeId, targetColumnId, Math.max(0, overIndex));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null); setActiveColumn(null);
    if (!over) return;
    const activeId = active.id as string;
    const overId   = over.id as string;
    if (activeId === overId) return;

    if (activeId.startsWith('column-')) {
      const activeColId = activeId.replace('column-', '');
      const overColId   = overId.startsWith('column-') ? overId.replace('column-', '') : null;
      if (!overColId) return;
      const sorted = [...board.columns].sort((a, b) => a.order - b.order);
      const oldIdx = sorted.findIndex(c => c.id === activeColId);
      const newIdx = sorted.findIndex(c => c.id === overColId);
      if (oldIdx < 0 || newIdx < 0) return;
      moveColumn(activeColId, newIdx);
      return;
    }

    const activeCardObj = board.cards.find(c => c.id === activeId);
    const overCard      = board.cards.find(c => c.id === overId);
    if (!activeCardObj || !overCard) return;
    if (activeCardObj.columnId !== overCard.columnId) return;

    const colCards  = [...board.cards].filter(c => c.columnId === activeCardObj.columnId).sort((a, b) => a.order - b.order);
    const oldIndex  = colCards.findIndex(c => c.id === activeId);
    const newIndex  = colCards.findIndex(c => c.id === overId);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(colCards, oldIndex, newIndex);
    reordered.forEach((c, i) => moveCard(c.id, c.columnId, i));
  };

  const getColumnCards = (columnId: string) => {
    const cards = [...board.cards]
      .filter(c => c.columnId === columnId && !c.archived)
      .sort((a, b) => a.order - b.order);
    return sortCards(cards, sortKey, users);
  };

  const handleCardSelect = useCallback((cardId: string, selected: boolean) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (selected) next.add(cardId);
      else next.delete(cardId);
      return next;
    });
  }, []);

  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);
  const columnDndIds  = sortedColumns.map(c => `column-${c.id}`);

  const tabSx = {
    fontFamily: '"Space Mono", monospace',
    fontSize: '0.68rem',
    fontWeight: 700,
    letterSpacing: '0.05em',
    minHeight: 36,
    px: 1.5,
    borderRadius: 0,
    color: muiTheme.palette.text.primary,
    transition: 'none',
    '&.Mui-selected': {
      backgroundColor: muiTheme.palette.primary.main,
      color: muiTheme.palette.primary.contrastText,
    },
    '&:hover:not(.Mui-selected)': {
      backgroundColor: muiTheme.palette.action.hover,
    },
  };

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* ===== ビュー切替タブ + ソート ===== */}
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 0,
        borderBottom: `2.5px solid ${muiTheme.palette.text.primary}`,
        backgroundColor: muiTheme.palette.background.paper,
        px: 2, flexShrink: 0,
      }}>
        <Tabs
          value={viewMode}
          onChange={(_, v) => setViewMode(v as ViewMode)}
          sx={{
            minHeight: 36,
            '& .MuiTabs-indicator': { backgroundColor: muiTheme.palette.primary.main, height: 3 },
          }}
        >
          <Tab value="board"     label="ボード"        icon={<ViewKanban sx={{ fontSize: 14 }} />} iconPosition="start" sx={tabSx} />
          <Tab value="table"     label="テーブル"      icon={<TableChart sx={{ fontSize: 14 }} />} iconPosition="start" sx={tabSx} />
          <Tab value="calendar"  label="カレンダー"    icon={<CalendarMonth sx={{ fontSize: 14 }} />} iconPosition="start" sx={tabSx} />
          <Tab value="timeline"  label="タイムライン"  icon={<Timeline sx={{ fontSize: 14 }} />} iconPosition="start" sx={tabSx} />
          <Tab value="swimlane"  label="スイムレーン"  icon={<Pool sx={{ fontSize: 14 }} />} iconPosition="start" sx={tabSx} />
          <Tab value="dashboard" label="ダッシュボード" icon={<Dashboard sx={{ fontSize: 14 }} />} iconPosition="start" sx={tabSx} />
        </Tabs>

        <Box sx={{ flex: 1 }} />

        {/* 一括操作モード切替 */}
        {viewMode === 'board' && (
          <Tooltip title={bulkMode ? '一括操作モードを終了' : '一括操作モード'}>
            <Button
              size="small"
              onClick={() => { setBulkMode(v => !v); setSelectedIds(new Set()); }}
              sx={{
                border: `2px solid ${bulkMode ? muiTheme.palette.primary.main : muiTheme.palette.text.primary}`,
                borderRadius: 0,
                fontFamily: 'monospace', fontSize: '0.68rem', fontWeight: 700,
                color: bulkMode ? muiTheme.palette.primary.contrastText : muiTheme.palette.text.primary,
                background: bulkMode ? muiTheme.palette.primary.main : 'transparent',
                transition: 'none', px: 1, py: 0.3, mr: 1,
                '&:hover': { background: muiTheme.palette.action.hover },
              }}
            >
              ☑ 一括操作
            </Button>
          </Tooltip>
        )}

        {/* ソート */}
        {viewMode === 'board' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Sort sx={{ fontSize: 16, color: muiTheme.palette.text.secondary }} />
            <FormControl size="small">
              <Select
                value={sortKey}
                onChange={e => setUiPrefs({ sortKey: e.target.value as SortKey })}
                sx={{
                  fontFamily: 'monospace', fontSize: '0.68rem', height: 28,
                  borderRadius: 0,
                  color: muiTheme.palette.text.primary,
                  background: 'transparent',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: muiTheme.palette.text.secondary,
                    borderWidth: 1.5, borderRadius: 0,
                  },
                  '& .MuiSelect-icon': { color: muiTheme.palette.text.secondary },
                }}
              >
                {SORT_OPTIONS.map(opt => (
                  <MenuItem key={opt.value} value={opt.value} sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        )}
      </Box>

      {/* 一括操作バー */}
      {bulkMode && selectedIds.size > 0 && (
        <BulkActionBar
          selectedIds={selectedIds}
          onClear={() => { setSelectedIds(new Set()); }}
        />
      )}

      {/* ===== ビューコンテンツ ===== */}
      {viewMode === 'table'     && <TableView />}
      {viewMode === 'calendar'  && <CalendarView />}
      {viewMode === 'timeline'  && <TimelineView />}
      {viewMode === 'swimlane'  && <SwimLaneView onOpenDetail={(id) => setDetailCardId(id)} />}
      {viewMode === 'dashboard' && <DashboardView />}

      {viewMode === 'board' && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={columnDndIds} strategy={horizontalListSortingStrategy}>
            <Box
              className="board-bg"
              sx={{
                flex: 1, overflowX: 'auto', overflowY: 'hidden',
                p: '20px', display: 'flex', gap: '16px', alignItems: 'stretch',
                '&::-webkit-scrollbar': { height: 6 },
                '&::-webkit-scrollbar-thumb': { background: COLORS.grayMid, borderRadius: 0 },
              }}
            >
              {sortedColumns.map((column, idx) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  cards={getColumnCards(column.id)}
                  columnIndex={idx}
                  totalColumns={sortedColumns.length}
                  onOpenDetail={(id) => setDetailCardId(id)}
                  bulkMode={bulkMode}
                  selectedIds={selectedIds}
                  onCardSelect={handleCardSelect}
                />
              ))}

              {/* カラム追加ボタン */}
              <Tooltip title="新しいカラムを追加">
                <Button
                  onClick={() => setAddColOpen(true)}
                  sx={{
                    minWidth: 48, width: 48, height: 120,
                    border: `2.5px dashed ${COLORS.grayMid}`,
                    borderRadius: 0, color: COLORS.grayMid,
                    display: 'flex', flexDirection: 'column', gap: 0.5, flexShrink: 0,
                    alignSelf: 'flex-start',
                    '&:hover': { border: `2.5px dashed ${COLORS.black}`, color: COLORS.black, backgroundColor: COLORS.gray, boxShadow: `3px 3px 0 ${COLORS.black}` },
                  }}
                >
                  <Add sx={{ fontSize: 22 }} />
                </Button>
              </Tooltip>
            </Box>
          </SortableContext>

          <DragOverlay>
            {activeCard && (
              <Box sx={{ transform: 'rotate(2deg)', boxShadow: `6px 6px 0px ${COLORS.black}`, opacity: 0.9 }}>
                <KanbanCard card={activeCard} />
              </Box>
            )}
            {activeColumn && (
              <Box sx={{ width: 272, height: 80, border: BRUTALIST_BORDER, boxShadow: `6px 6px 0px ${COLORS.black}`, backgroundColor: activeColumn.color ?? COLORS.gray, opacity: 0.85, display: 'flex', alignItems: 'center', px: 2 }}>
                <Box sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.8rem', fontWeight: 700, color: COLORS.black, letterSpacing: '0.06em' }}>
                  {activeColumn.title}
                </Box>
              </Box>
            )}
          </DragOverlay>
        </DndContext>
      )}

      {/* カード詳細ドロワー */}
      <CardDetailDrawer cardId={detailCardId} onClose={handleDetailClose} />

      {/* カラム追加モーダル */}
      <AddColumnModal open={addColOpen} onClose={() => setAddColOpen(false)} />

      {/* 完了演出（工具モチーフ） */}
      {completionEffect && (
        <CompletionEffect
          x={completionEffect.x}
          y={completionEffect.y}
          onDone={() => setCompletionEffect(null)}
        />
      )}
    </Box>
  );
};
