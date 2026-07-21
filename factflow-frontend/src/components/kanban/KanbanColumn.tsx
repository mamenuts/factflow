import { useState, useEffect, useRef } from 'react';
import {
  Box, Button, IconButton, Paper, Tooltip, Typography, TextField, Chip, useTheme,
} from '@mui/material';
import {
  Add, Assignment, Build, Search, CheckCircle,
  ChevronLeft, ChevronRight, Delete, Edit,
} from '@mui/icons-material';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import type { Card, Column } from '../../types';
import { COLORS } from '../../styles/theme';
import { KanbanCard } from './KanbanCard';
import { DeleteColumnDialog } from './DeleteColumnDialog';
import { useBoardStore } from '../../store/boardStore';

// ============================================================
// KanbanColumn — ネオ・ブルータリズム製造業Kanbanカラム
//
// クイック追加記法:
//   !緊急  → priority: urgent
//   !低    → priority: low
//   @田中  → assigneeId（名前部分一致）
//   #タグ名 → tags
//
// 例: "ポンプ交換 !緊急 @田中 #保全" と入力すると
//     タイトル「ポンプ交換」、優先度「緊急」、担当者「田中」、タグ「保全」で追加
// ============================================================

interface Props {
  column: Column;
  cards: Card[];
  columnIndex?: number;
  totalColumns?: number;
  onOpenDetail?: (cardId: string) => void;
  bulkMode?: boolean;
  selectedIds?: Set<string>;
  onCardSelect?: (cardId: string, selected: boolean) => void;
}

// status→スタイルマップ（ライト用ベース色）
const STATUS_STYLE_LIGHT: Record<Column['status'], {
  headerBg: string;
  headerBorder: string;
  countBg: string;
  countColor: string;
  bodyBg: string;
  icon: React.ReactNode;
}> = {
  todo: {
    headerBg: COLORS.gray,
    headerBorder: COLORS.black,
    countBg: COLORS.black,
    countColor: COLORS.white,
    bodyBg: '#FAFAFA',
    icon: <Assignment sx={{ fontSize: 16, color: COLORS.black }} />,
  },
  inprogress: {
    headerBg: '#FFF8E0',
    headerBorder: '#E6C000',
    countBg: '#E6C000',
    countColor: COLORS.black,
    bodyBg: '#FFFEF5',
    icon: <Build sx={{ fontSize: 16, color: COLORS.black }} />,
  },
  review: {
    headerBg: '#FFF0E6',
    headerBorder: '#FF6B00',
    countBg: '#FF6B00',
    countColor: COLORS.white,
    bodyBg: '#FFFAF5',
    icon: <Search sx={{ fontSize: 16, color: COLORS.black }} />,
  },
  done: {
    headerBg: '#E6F4EC',
    headerBorder: COLORS.green,
    countBg: COLORS.green,
    countColor: COLORS.white,
    bodyBg: '#F5FBF7',
    icon: <CheckCircle sx={{ fontSize: 16, color: COLORS.green }} />,
  },
};

// ダークモード用ステータスカラー
const STATUS_STYLE_DARK: Record<Column['status'], {
  headerBg: string;
  headerBorder: string;
  countBg: string;
  countColor: string;
  bodyBg: string;
  icon: React.ReactNode;
}> = {
  todo: {
    headerBg: '#2A2A2A',
    headerBorder: '#EEEEEE',
    countBg: '#EEEEEE',
    countColor: '#111111',
    bodyBg: '#1E1E1E',
    icon: <Assignment sx={{ fontSize: 16, color: '#EEEEEE' }} />,
  },
  inprogress: {
    headerBg: '#2A2600',
    headerBorder: '#E6C000',
    countBg: '#E6C000',
    countColor: '#111111',
    bodyBg: '#1E1C00',
    icon: <Build sx={{ fontSize: 16, color: '#E6C000' }} />,
  },
  review: {
    headerBg: '#2A1A00',
    headerBorder: '#FF8F00',
    countBg: '#FF8F00',
    countColor: '#111111',
    bodyBg: '#1E1400',
    icon: <Search sx={{ fontSize: 16, color: '#FF8F00' }} />,
  },
  done: {
    headerBg: '#0A2A14',
    headerBorder: '#4CAF50',
    countBg: '#4CAF50',
    countColor: '#111111',
    bodyBg: '#081A0E',
    icon: <CheckCircle sx={{ fontSize: 16, color: '#4CAF50' }} />,
  },
};

// クイック追加記法パーサー
function parseQuickAdd(input: string, users: { id: string; name: string }[]) {
  let title = input;
  let priority: 'urgent' | 'normal' | 'low' = 'normal';
  let assigneeId = '';
  const tags: string[] = [];

  // !緊急 / !urgent → urgent, !低 / !low → low
  title = title.replace(/!緊急|!urgent/gi, () => { priority = 'urgent'; return ''; });
  title = title.replace(/!低|!low/gi,    () => { priority = 'low';    return ''; });

  // @名前 → 担当者（部分一致）
  title = title.replace(/@(\S+)/g, (_, name) => {
    const found = users.find(u => u.name.includes(name));
    if (found) assigneeId = found.id;
    return '';
  });

  // #タグ → タグ
  title = title.replace(/#(\S+)/g, (_, tag) => { tags.push(tag); return ''; });

  return { title: title.trim(), priority, assigneeId, tags };
}

export const KanbanColumn = ({ column, cards, onOpenDetail, bulkMode, selectedIds, onCardSelect }: Props) => {
  const [deleteOpen,    setDeleteOpen]    = useState(false);
  const [collapsed,     setCollapsed]     = useState(false);
  const [editing,       setEditing]       = useState(false);
  const [editTitle,     setEditTitle]     = useState(column.title);
  const [hovered,       setHovered]       = useState(false);
  const [addingCard,    setAddingCard]    = useState(false);
  const [newCardTitle,  setNewCardTitle]  = useState('');
  const addInputRef = useRef<HTMLTextAreaElement>(null);
  const inputRef    = useRef<HTMLInputElement>(null);

  const { updateColumn, board, addCard, users } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const STATUS_STYLE = isDark ? STATUS_STYLE_DARK : STATUS_STYLE_LIGHT;

  const style    = STATUS_STYLE[column.status];
  const headerBg = column.color ?? style.headerBg;
  const cardIds  = cards.map(c => c.id);

  // テーマ対応カラー（muiTheme.paletteから取得）
  const textMain  = muiTheme.palette.text.primary;
  const textSub   = muiTheme.palette.text.secondary;
  const borderCol = isDark ? muiTheme.palette.divider : muiTheme.palette.text.primary;
  const grayMid   = muiTheme.palette.divider;
  const grayLight = muiTheme.palette.background.default;
  const hoverBg   = muiTheme.palette.action.hover;
  const inputBg   = muiTheme.palette.background.paper;

  // WIP制限
  const wipLimit = column.wipLimit ?? 0;
  const wipOver  = wipLimit > 0 && cards.length > wipLimit;
  const wipAt    = wipLimit > 0 && cards.length === wipLimit;

  // スプリント残日数
  let sprintDaysLeft: number | null = null;
  if (board.sprintEndDate) {
    const end   = new Date(board.sprintEndDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    sprintDaysLeft = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  // カラムD&D
  const {
    attributes: colAttrs, listeners: colListeners,
    setNodeRef: setColRef, transform: colTransform,
    transition: colTransition, isDragging: colIsDragging,
  } = useSortable({ id: `column-${column.id}` });

  const colStyle = {
    transform: CSS.Transform.toString(colTransform),
    transition: colTransition,
    opacity: colIsDragging ? 0.5 : 1,
    zIndex: colIsDragging ? 1000 : 'auto',
  };

  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: column.id });

  useEffect(() => {
    if (editing && inputRef.current) { inputRef.current.focus(); inputRef.current.select(); }
  }, [editing]);

  useEffect(() => {
    if (addingCard && addInputRef.current) addInputRef.current.focus();
  }, [addingCard]);

  const commitEdit = () => {
    if (editTitle.trim()) updateColumn(column.id, { title: editTitle.trim() });
    else setEditTitle(column.title);
    setEditing(false);
  };

  const commitAddCard = () => {
    const raw = newCardTitle.trim();
    if (!raw) return;
    const parsed = parseQuickAdd(raw, users);
    if (!parsed.title) return;
    addCard(column.id, {
      title: parsed.title,
      priority: parsed.priority,
      assigneeId: parsed.assigneeId || users[0]?.id || '',
      tags: parsed.tags,
    });
    setNewCardTitle('');
    setAddingCard(false);
  };

  const cancelAddCard = () => { setNewCardTitle(''); setAddingCard(false); };

  // カラム位置（スプリントバナー表示判定用）
  const sortedCols  = [...board.columns].sort((a, b) => a.order - b.order);
  const myIndex     = sortedCols.findIndex(c => c.id === column.id);

  // クイック追加プレビュー
  const preview = newCardTitle.trim() ? parseQuickAdd(newCardTitle, users) : null;
  const previewUser = preview?.assigneeId ? users.find(u => u.id === preview.assigneeId) : null;

  // 折りたたみ表示
  if (collapsed) {
    return (
      <Paper
        ref={setColRef}
        style={colStyle}
        elevation={0}
        sx={{
          width: 40, minWidth: 40, height: '100%',
          border: `2.5px solid ${borderCol}`,
          boxShadow: `4px 4px 0px ${isDark ? muiTheme.palette.divider : muiTheme.palette.text.primary}`,
          backgroundColor: muiTheme.palette.background.paper,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          borderRadius: 0, flexShrink: 0, overflow: 'hidden',
          cursor: 'pointer',
        }}
        onClick={() => setCollapsed(false)}
      >
        <Box sx={{
          width: '100%', py: '10px',
          borderBottom: `2px solid ${borderCol}`,
          backgroundColor: headerBg,
          display: 'flex', justifyContent: 'center',
        }}>
          {style.icon}
        </Box>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography sx={{
            fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase', color: textMain,
            writingMode: 'vertical-rl', transform: 'rotate(180deg)',
          }}>
            {column.title}
          </Typography>
        </Box>
        <Tooltip title="展開" placement="right">
          <IconButton size="small" sx={{ color: textSub, mb: 1, borderRadius: 0 }}>
            <ChevronRight sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Paper>
    );
  }

  return (
    <>
      <Paper
        ref={setColRef}
        style={colStyle}
        elevation={0}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        sx={{
          width: 280, minWidth: 280, height: '100%',
          border: wipOver
            ? `2.5px solid ${COLORS.red}`
            : `2.5px solid ${borderCol}`,
          boxShadow: wipOver
            ? `4px 4px 0px ${COLORS.red}`
            : `4px 4px 0px ${isDark ? muiTheme.palette.divider : muiTheme.palette.text.primary}`,
          backgroundColor: isOver ? grayLight : style.bodyBg,
          display: 'flex', flexDirection: 'column',
          transition: 'background-color 0.15s',
          borderRadius: 0, flexShrink: 0, overflow: 'hidden',
        }}
      >
        {/* ===== 固定ヘッダー ===== */}
        <Box sx={{ flexShrink: 0 }}>
          <Box
            sx={{
              px: '10px', py: '8px',
              borderBottom: `2.5px solid ${column.color ? borderCol : style.headerBorder}`,
              backgroundColor: headerBg,
              display: 'flex', alignItems: 'center', gap: 0.5,
              cursor: 'grab',
            }}
            {...colAttrs}
            {...colListeners}
          >
            <Box sx={{ flexShrink: 0 }}>{style.icon}</Box>

            {/* タイトル（インライン編集） */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {editing ? (
                <input
                  ref={inputRef}
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={e => {
                    if (e.key === 'Enter') commitEdit();
                    if (e.key === 'Escape') { setEditTitle(column.title); setEditing(false); }
                  }}
                  style={{
                    fontFamily: '"Space Mono", monospace', fontSize: '0.72rem', fontWeight: 700,
                    letterSpacing: '0.06em', textTransform: 'uppercase', color: textMain,
                    background: inputBg, border: `2px solid ${borderCol}`,
                    outline: 'none', width: '100%', padding: '1px 4px',
                  }}
                />
              ) : (
                <Tooltip title="ダブルクリックでタイトル編集" placement="top">
                  <Typography
                    onDoubleClick={() => { setEditing(true); setEditTitle(column.title); }}
                    sx={{
                      fontFamily: '"Space Mono", monospace', fontSize: '0.72rem', fontWeight: 700,
                      letterSpacing: '0.06em', textTransform: 'uppercase', color: textMain,
                      lineHeight: 1, cursor: 'text', userSelect: 'none',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}
                  >
                    {column.title}
                  </Typography>
                </Tooltip>
              )}
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.55rem', color: textSub, letterSpacing: '0.08em', mt: '2px' }}>
                {column.subtitle}
              </Typography>
            </Box>

            {/* カード数 + WIPバッジ */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
              <Tooltip title={wipLimit > 0 ? `WIP制限: ${wipLimit}` : 'WIP制限なし'}>
                <Box sx={{
                  backgroundColor: wipOver ? COLORS.red : wipAt ? COLORS.yellow : style.countBg,
                  color: wipOver ? COLORS.white : wipAt ? COLORS.black : style.countColor,
                  fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', fontWeight: 700,
                  px: '7px', py: '1px', minWidth: 24, textAlign: 'center',
                  border: `1.5px solid ${borderCol}`,
                }}>
                  {cards.length}{wipLimit > 0 ? `/${wipLimit}` : ''}
                </Box>
              </Tooltip>
            </Box>

            {/* アクションボタン群（ホバー時） */}
            <Box
              sx={{
                display: 'flex', gap: '2px', flexShrink: 0,
                opacity: hovered && !editing ? 1 : 0,
                transition: 'opacity 0.15s',
                pointerEvents: hovered && !editing ? 'auto' : 'none',
              }}
              onMouseDown={e => e.stopPropagation()}
            >
              <Tooltip title="タイトルを編集">
                <IconButton size="small" onClick={() => { setEditing(true); setEditTitle(column.title); }}
                  sx={{ width: 20, height: 20, borderRadius: 0, border: `1.5px solid ${borderCol}`, color: textMain, '&:hover': { background: COLORS.yellow, color: COLORS.black } }}>
                  <Edit sx={{ fontSize: 11 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="折りたたむ">
                <IconButton size="small" onClick={() => setCollapsed(true)}
                  sx={{ width: 20, height: 20, borderRadius: 0, border: `1.5px solid ${borderCol}`, color: textMain, '&:hover': { background: COLORS.yellow, color: COLORS.black } }}>
                  <ChevronLeft sx={{ fontSize: 11 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="カラムを削除">
                <IconButton size="small" onClick={() => setDeleteOpen(true)}
                  sx={{ width: 20, height: 20, borderRadius: 0, border: `1.5px solid ${borderCol}`, color: textMain, '&:hover': { background: COLORS.red, color: COLORS.white } }}>
                  <Delete sx={{ fontSize: 11 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* WIP超過警告バナー */}
          {wipOver && (
            <Box sx={{ background: COLORS.red, color: COLORS.white, px: 1.5, py: '3px', fontFamily: 'monospace', fontSize: '0.65rem', fontWeight: 700, letterSpacing: 0.5 }}>
              ⚠ WIP制限超過 ({cards.length}/{wipLimit})
            </Box>
          )}

          {/* スプリント残日数バナー（最初のカラムのみ表示） */}
          {myIndex === 0 && sprintDaysLeft !== null && (
            <Box sx={{
              background: sprintDaysLeft < 0 ? COLORS.red : sprintDaysLeft <= 3 ? '#FF8F00' : COLORS.black,
              color: COLORS.white, px: 1.5, py: '3px',
              fontFamily: '"Space Mono", monospace', fontSize: '0.6rem', fontWeight: 700, letterSpacing: 0.5,
              display: 'flex', alignItems: 'center', gap: 0.5,
            }}>
              {sprintDaysLeft < 0
                ? `⚠ スプリント終了 (${Math.abs(sprintDaysLeft)}日超過)`
                : sprintDaysLeft === 0
                  ? '🔔 スプリント最終日'
                  : `🗓 スプリント残 ${sprintDaysLeft}日`}
            </Box>
          )}
        </Box>

        {/* ===== スクロール可能なカードリスト ===== */}
        <Box
          ref={setDropRef}
          sx={{
            flex: 1, overflowY: 'auto', overflowX: 'hidden',
            p: '10px', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: 60,
            '&::-webkit-scrollbar': { width: 4 },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': { background: grayMid, borderRadius: 0 },
            '&::-webkit-scrollbar-thumb:hover': { background: isDark ? '#888' : COLORS.grayDark },
          }}
        >
          <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
            {cards.map(card => (
              <Box key={card.id} sx={{ position: 'relative' }}>
                {bulkMode && (
                  <Box
                    onClick={e => { e.stopPropagation(); onCardSelect?.(card.id, !(selectedIds?.has(card.id))); }}
                    sx={{
                      position: 'absolute', top: 6, left: 6, zIndex: 10,
                      width: 18, height: 18,
                      border: `2px solid ${selectedIds?.has(card.id) ? COLORS.yellow : grayMid}`,
                      background: selectedIds?.has(card.id) ? COLORS.yellow : inputBg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', fontSize: '0.7rem', fontWeight: 900, color: COLORS.black,
                      boxShadow: selectedIds?.has(card.id) ? `2px 2px 0 ${borderCol}` : 'none',
                    }}
                  >
                    {selectedIds?.has(card.id) ? '✓' : ''}
                  </Box>
                )}
                <KanbanCard
                  key={card.id}
                  card={card}
                  onOpenDetail={bulkMode ? undefined : onOpenDetail}
                />
              </Box>
            ))}
          </SortableContext>

          {/* 空状態 */}
          {cards.length === 0 && !addingCard && (
            <Box sx={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              py: 4, opacity: 0.45,
            }}>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '1.8rem', mb: 0.5 }}>
                {column.status === 'todo' ? '📋' : column.status === 'inprogress' ? '🔧' : column.status === 'review' ? '🔍' : '✅'}
              </Typography>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.62rem', color: textSub, textAlign: 'center', letterSpacing: 0.5 }}>
                {column.status === 'todo' ? '部品待ち' : column.status === 'inprogress' ? '作業なし' : column.status === 'review' ? '検査待ちなし' : '完了タスクなし'}
              </Typography>
            </Box>
          )}
        </Box>

        {/* ===== 固定フッター: インラインカード追加 ===== */}
        <Box sx={{ flexShrink: 0, borderTop: `2px solid ${grayLight}`, p: '8px', backgroundColor: style.bodyBg }}>
          {addingCard ? (
            <Box>
              <TextField
                inputRef={addInputRef}
                multiline minRows={2} maxRows={4} fullWidth
                placeholder={'タスク名 (!緊急 @担当者 #タグ)'}
                value={newCardTitle}
                onChange={e => setNewCardTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commitAddCard(); }
                  if (e.key === 'Escape') cancelAddCard();
                }}
                sx={{
                  mb: '4px',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 0, fontFamily: '"Space Mono", monospace', fontSize: '0.78rem',
                    border: `2px solid ${borderCol}`, boxShadow: `2px 2px 0 ${borderCol}`,
                    backgroundColor: inputBg, color: textMain,
                    '& fieldset': { border: 'none' },
                    '&:hover fieldset': { border: 'none' },
                    '&.Mui-focused fieldset': { border: 'none' },
                  },
                }}
              />
              {/* クイック追加プレビュー */}
              {preview && preview.title && (
                <Box sx={{ display: 'flex', gap: '4px', flexWrap: 'wrap', mb: '6px', alignItems: 'center' }}>
                  {preview.priority !== 'normal' && (
                    <Chip label={preview.priority === 'urgent' ? '🔴 緊急' : '🟢 低'} size="small"
                      sx={{ height: 16, fontSize: '0.58rem', borderRadius: 0, border: `1px solid ${borderCol}`, backgroundColor: preview.priority === 'urgent' ? '#3A1010' : '#103A10', color: textMain, '& .MuiChip-label': { px: '4px' } }} />
                  )}
                  {previewUser && (
                    <Chip label={`@${previewUser.name}`} size="small"
                      sx={{ height: 16, fontSize: '0.58rem', borderRadius: 0, border: `1px solid ${borderCol}`, backgroundColor: isDark ? '#102030' : '#E3F2FD', color: textMain, '& .MuiChip-label': { px: '4px' } }} />
                  )}
                  {preview.tags.map(t => (
                    <Chip key={t} label={`#${t}`} size="small"
                      sx={{ height: 16, fontSize: '0.58rem', borderRadius: 0, border: `1px solid ${borderCol}`, backgroundColor: grayLight, color: textMain, '& .MuiChip-label': { px: '4px' } }} />
                  ))}
                </Box>
              )}
              <Box sx={{ display: 'flex', gap: '6px' }}>
                <Button size="small" variant="contained" onClick={commitAddCard} disabled={!newCardTitle.trim()}
                  sx={{ borderRadius: 0, fontFamily: '"Space Mono", monospace', fontSize: '0.68rem', fontWeight: 700, border: `2px solid ${borderCol}`, boxShadow: `2px 2px 0 ${borderCol}`, backgroundColor: COLORS.yellow, color: COLORS.black, '&:hover': { backgroundColor: '#E6C000' }, '&.Mui-disabled': { backgroundColor: grayLight, color: grayMid }, transition: 'none' }}>
                  追加
                </Button>
                <Button size="small" onClick={cancelAddCard}
                  sx={{ borderRadius: 0, fontFamily: '"Space Mono", monospace', fontSize: '0.68rem', fontWeight: 700, border: `2px solid ${grayMid}`, color: textSub, '&:hover': { backgroundColor: hoverBg, borderColor: borderCol }, transition: 'none' }}>
                  キャンセル
                </Button>
              </Box>
            </Box>
          ) : (
            <Button fullWidth startIcon={<Add sx={{ fontSize: '14px !important' }} />} onClick={() => setAddingCard(true)}
              sx={{ border: `2px dashed ${grayMid}`, borderRadius: 0, color: textSub, fontFamily: '"Space Mono", monospace', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.05em', py: '6px', transition: 'none', '&:hover': { border: `2px dashed ${borderCol}`, color: textMain, backgroundColor: hoverBg } }}>
              タスクを追加
            </Button>
          )}
        </Box>
      </Paper>

      <DeleteColumnDialog open={deleteOpen} columnId={column.id} columnTitle={column.title} onClose={() => setDeleteOpen(false)} />
    </>
  );
};
