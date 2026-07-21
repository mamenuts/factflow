import { useState, useRef, useCallback } from 'react';
import {
  Box, Collapse, Divider, IconButton, Paper,
  Tooltip, Typography, LinearProgress, Chip, useTheme,
} from '@mui/material';
import { Archive, Delete, ExpandMore, ExpandLess, Block, ContentCopy } from '@mui/icons-material';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import type { Card } from '../../types';
import { COLORS } from '../../styles/theme';
import { UserAvatar } from '../ui/UserAvatar';
import { ScrewProgress } from '../ui/ScrewProgress';
import { ScrewCheckbox } from '../ui/ScrewCheckbox';
import { BoltCorner } from '../ui/BoltCorner';
import { WrenchIcon } from '../../assets/icons/WrenchIcon';
import { useBoardStore } from '../../store/boardStore';

// ============================================================
// KanbanCard — ネオ・ブルータリズム製造業Kanbanカード
//
// UIルール:
//   ボルト  → カードの4隅（固定点メタファー）
//   ネジ    → 進捗インジケーター + チェックリスト
//   スパナ  → ホバー時の編集・削除アクション
//
// バッジ定位置:
//   左上 = 優先度（斜めストライプ）
//   上部 = カバーバー（coverColor）
//   左下 = 納期・チェックリスト進捗
//   右下 = 担当者アバター
//
// 納期状態色:
//   余裕 = グレー, 3日前 = 黄, 超過 = 赤+アイコン
// ============================================================

interface Props {
  card: Card;
  onOpenDetail?: (cardId: string) => void;
}

// 優先度: 斜めストライプ（工事現場テープ風）
function getPriorityStripeStyle(priority: Card['priority'], isOverdue: boolean, isDone: boolean, isDark: boolean) {
  if (isOverdue) return { background: `repeating-linear-gradient(45deg, ${COLORS.red} 0px, ${COLORS.red} 4px, ${isDark ? '#2A0A0A' : '#fff'} 4px, ${isDark ? '#2A0A0A' : '#fff'} 10px)` };
  if (isDone)    return { background: isDark ? '#1A5A2A' : COLORS.green };
  if (priority === 'urgent') return { background: `repeating-linear-gradient(45deg, ${COLORS.red} 0px, ${COLORS.red} 4px, ${isDark ? '#2A0A0A' : '#fff'} 4px, ${isDark ? '#2A0A0A' : '#fff'} 10px)` };
  if (priority === 'normal') return { background: COLORS.yellow };
  return { background: isDark ? '#1A5A2A' : COLORS.green };
}

// 納期状態
function getDueBadgeStyle(dueDate: string | undefined, isDone: boolean): { color: string; label: string | null; urgent: boolean } {
  if (!dueDate || isDone) return { color: COLORS.grayMid, label: dueDate ?? null, urgent: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0)  return { color: COLORS.red,    label: `⚠ ${dueDate}`, urgent: true };
  if (diffDays <= 3) return { color: '#FF8F00',      label: `🔔 ${dueDate}`, urgent: false };
  return { color: COLORS.grayMid, label: dueDate, urgent: false };
}

export const KanbanCard = ({ card, onOpenDetail }: Props) => {
  const [hovered, setHovered]             = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const { toggleChecklistItem, deleteCard, archiveCard, copyCard, users, filteredCardIds, board, uiPrefs } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const clickCountRef   = useRef(0);
  const clickTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mouseDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggedRef    = useRef(false);

  const isVisible = filteredCardIds.has(card.id);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? transition : undefined,
    opacity: isDragging ? 0.4 : isVisible ? 1 : 0.15,
    zIndex: isDragging ? 999 : 'auto',
    pointerEvents: isDragging ? 'none' as const : isVisible ? 'auto' as const : 'none' as const,
  };

  const doneCount  = card.checklist.filter(i => i.done).length;
  const totalCount = card.checklist.length;
  const assignee   = users.find(u => u.id === card.assigneeId);

  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = !!(card.dueDate && card.dueDate < today && card.columnId !== 'col-done');
  const isDone    = board.columns.find(c => c.id === card.columnId)?.status === 'done';

  // 依存関係: blockedByのカードが未完了かチェック
  const isBlocked = (card.blockedBy ?? []).some(depId => {
    const depCard = board.cards.find(c => c.id === depId);
    if (!depCard) return false;
    const depCol = board.columns.find(c => c.id === depCard.columnId);
    return depCol?.status !== 'done';
  });

  // ラベル解決（labelIds → Label）
  const labels = (card.labelIds ?? [])
    .map(id => board.labels.find(l => l.id === id))
    .filter(Boolean) as { id: string; name: string; color: string }[];

  const dueBadge = getDueBadgeStyle(card.dueDate, isDone);

  // テーマ対応カラー（muiTheme.paletteから取得）
  const textMain  = muiTheme.palette.text.primary;
  const textSub   = muiTheme.palette.text.secondary;
  const borderCol = isDark ? muiTheme.palette.divider : muiTheme.palette.text.primary;
  const grayMid   = muiTheme.palette.divider;
  const grayLight = muiTheme.palette.background.paper;
  const cardBg    = isBlocked
    ? (isDark ? '#2A2200' : '#FFFBF0')
    : isOverdue
      ? (isDark ? '#2A0A0A' : '#FFF0EE')
      : isDone
        ? (isDark ? '#0A2A14' : '#F1F8E9')
        : muiTheme.palette.background.paper;

  const shadowColor = isDark ? muiTheme.palette.divider : muiTheme.palette.text.primary;
  const SHADOW_NORMAL = `3px 3px 0px ${shadowColor}`;
  const SHADOW_HOVER  = `4px 4px 0px ${shadowColor}`;

  const isHoverActive = hovered && !isDragging;
  const isCompact     = uiPrefs.density === 'compact';
  const isRich        = uiPrefs.density === 'rich';

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    mouseDownPosRef.current = { x: e.clientX, y: e.clientY };
    isDraggedRef.current = false;
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!mouseDownPosRef.current) return;
    const dx = Math.abs(e.clientX - mouseDownPosRef.current.x);
    const dy = Math.abs(e.clientY - mouseDownPosRef.current.y);
    if (dx > 5 || dy > 5) isDraggedRef.current = true;
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (isDraggedRef.current) return;
    if ((e.target as HTMLElement).closest('button')) return;
    clickCountRef.current += 1;
    if (clickCountRef.current === 1) {
      clickTimerRef.current = setTimeout(() => { clickCountRef.current = 0; }, 300);
    } else if (clickCountRef.current >= 2) {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickCountRef.current = 0;
      onOpenDetail?.(card.id);
    }
  }, [card.id, onOpenDetail]);

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      elevation={0}
      sx={{
        position: 'relative',
        border: isOverdue
          ? `2.5px solid ${COLORS.red}`
          : isDone
            ? `2.5px solid ${isDark ? '#4CAF50' : COLORS.green}`
            : isBlocked
              ? `2.5px solid #FF8F00`
              : `2.5px solid ${borderCol}`,
        boxShadow: isHoverActive ? SHADOW_HOVER : SHADOW_NORMAL,
        transform: isDragging
          ? (CSS.Transform.toString(transform) ?? undefined)
          : isHoverActive
            ? 'translateY(-2px)'
            : undefined,
        transition: isDragging ? transition : 'box-shadow 0.12s ease, transform 0.12s ease',
        cursor: isDragging ? 'grabbing' : 'grab',
        backgroundColor: cardBg,
        overflow: 'hidden',
        borderRadius: 0,
        opacity: isBlocked ? 0.75 : style.opacity,
      }}
    >
      {/* ===== カバーバー（上部カラーバー） ===== */}
      {card.coverColor && (
        <Box sx={{
          height: isCompact ? 4 : 8,
          background: card.coverColor,
          borderBottom: `2px solid ${borderCol}`,
        }} />
      )}

      {/* ===== 優先度バー（左端・斜めストライプ） ===== */}
      <Box
        sx={{
          position: 'absolute',
          left: 0, top: 0, bottom: 0,
          width: 5,
          ...getPriorityStripeStyle(card.priority, isOverdue, isDone, isDark),
          borderRight: `1px solid ${borderCol}`,
        }}
      />

      {/* ===== 期限切れバナー ===== */}
      {isOverdue && (
        <Box sx={{
          background: COLORS.red, color: '#fff',
          fontFamily: 'monospace', fontSize: '0.6rem', fontWeight: 700,
          letterSpacing: 1, px: 1, py: '2px',
          display: 'flex', alignItems: 'center', gap: 0.5,
        }}>
          ⚠ 期限超過
        </Box>
      )}

      {/* ===== ブロック中バナー ===== */}
      {isBlocked && !isOverdue && (
        <Box sx={{
          background: '#FF8F00', color: '#fff',
          fontFamily: 'monospace', fontSize: '0.6rem', fontWeight: 700,
          letterSpacing: 1, px: 1, py: '2px',
          display: 'flex', alignItems: 'center', gap: 0.5,
        }}>
          <Block sx={{ fontSize: 10 }} /> 依存タスク待ち
        </Box>
      )}

      {/* ===== ボルト: 4隅 ===== */}
      {!isCompact && (
        <>
          <BoltCorner top={5}    left={8}  />
          <BoltCorner top={5}    right={5} />
          <BoltCorner bottom={5} left={8}  />
          <BoltCorner bottom={5} right={5} />
        </>
      )}

      {/* ===== カード本体 ===== */}
      <Box sx={{ pl: '12px', pr: '8px', pt: isCompact ? '5px' : '8px', pb: isCompact ? '5px' : '8px' }}>

        {/* ===== 上段: タスクID + 納期バッジ ===== */}
        {!isCompact && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '3px' }}>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.58rem', color: grayMid, letterSpacing: '0.05em' }}>
              {card.taskId}
            </Typography>
            {dueBadge.label && (
              <Typography sx={{
                fontFamily: '"Space Mono", monospace', fontSize: '0.58rem',
                color: dueBadge.color, fontWeight: dueBadge.urgent ? 700 : 400,
              }}>
                {dueBadge.label}
              </Typography>
            )}
          </Box>
        )}

        {/* ===== タイトル ===== */}
        <Typography sx={{
          fontSize: isCompact ? '0.75rem' : '0.82rem',
          fontWeight: 700, lineHeight: 1.35,
          mb: isCompact ? '4px' : '7px',
          color: isDone ? textSub : textMain,
          textDecoration: isDone ? 'line-through' : 'none',
        }}>
          {card.title}
        </Typography>

        {/* ===== ラベルバー（labelIds → 色帯） ===== */}
        {labels.length > 0 && (
          <Box sx={{ display: 'flex', gap: '3px', mb: '5px', flexWrap: 'wrap' }}>
            {labels.map(lbl => (
              <Tooltip key={lbl.id} title={lbl.name}>
                <Box sx={{
                  height: 6, minWidth: 28, flex: '0 0 auto',
                  backgroundColor: lbl.color,
                  border: `1px solid ${borderCol}`,
                  borderRadius: 0,
                  cursor: 'default',
                }} />
              </Tooltip>
            ))}
          </Box>
        )}

        {/* ===== タグ行（richモードのみ） ===== */}
        {isRich && card.tags.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '3px', mb: '6px' }}>
            {card.tags.map(tag => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                sx={{
                  height: 16, fontSize: '0.6rem', fontWeight: 700,
                  borderRadius: 0, border: `1px solid ${borderCol}`,
                  backgroundColor: grayLight, color: textMain,
                  '& .MuiChip-label': { px: '5px' },
                }}
              />
            ))}
          </Box>
        )}

        {/* ===== カスタムフィールド（showOnCard） ===== */}
        {isRich && (board.customFields ?? []).filter(f => f.showOnCard).length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '3px', mb: '5px' }}>
            {(board.customFields ?? []).filter(f => f.showOnCard).map(field => {
              const val = (card.customFieldValues ?? {})[field.id];
              if (val === undefined || val === '' || val === false) return null;
              return (
                <Tooltip key={field.id} title={field.name}>
                  <Chip
                    label={field.type === 'checkbox' ? `${field.name}: ✓` : `${field.name}: ${val}`}
                    size="small"
                    sx={{
                      height: 16, fontSize: '0.6rem', fontWeight: 700,
                      borderRadius: 0, border: `1px solid ${isDark ? '#5C9BFF' : COLORS.blue}`,
                      backgroundColor: isDark ? '#0A1A3A' : '#E3F0FF',
                      color: isDark ? '#5C9BFF' : COLORS.blue,
                      '& .MuiChip-label': { px: '5px' },
                    }}
                  />
                </Tooltip>
              );
            })}
          </Box>
        )}

        {/* ===== 進捗バー（チェックリストあり時） ===== */}
        {totalCount > 0 && !isCompact && (
          <LinearProgress
            variant="determinate"
            value={card.progress}
            sx={{
              mb: '6px', height: 4, borderRadius: 0,
              border: `1px solid ${grayMid}`,
              background: grayLight,
              '& .MuiLinearProgress-bar': {
                background: card.progress === 100 ? (isDark ? '#4CAF50' : COLORS.green) : card.progress >= 70 ? (isDark ? '#5C9BFF' : COLORS.blue) : COLORS.yellow,
                borderRadius: 0,
              },
            }}
          />
        )}

        {/* ===== フッター ===== */}
        {!isCompact && <Divider sx={{ borderColor: grayLight, borderWidth: '1.5px', mb: '6px' }} />}

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* 左下: 納期（compact時）+ チェックリスト進捗 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isCompact && dueBadge.label && (
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.58rem', color: dueBadge.color, fontWeight: dueBadge.urgent ? 700 : 400 }}>
                {dueBadge.label}
              </Typography>
            )}
            {totalCount > 0 && (
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.6rem', color: grayMid }}>
                ☑ {doneCount}/{totalCount}
              </Typography>
            )}
          </Box>

          {/* 右下: 担当者アバター + ネジ進捗 + チェックリスト展開 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {assignee && <UserAvatar user={assignee} size={isCompact ? 18 : 22} />}
            <ScrewProgress progress={card.progress} size={isCompact ? 14 : 18} />
            {totalCount > 0 && !isCompact && (
              <Tooltip title={`チェックリスト ${doneCount}/${totalCount}`}>
                <IconButton
                  size="small"
                  onClick={e => { e.stopPropagation(); setChecklistOpen(v => !v); }}
                  sx={{
                    width: 20, height: 20, border: `1.5px solid ${grayMid}`,
                    borderRadius: 0, color: textSub,
                    '&:hover': { backgroundColor: grayLight, borderColor: borderCol },
                  }}
                >
                  {checklistOpen ? <ExpandLess sx={{ fontSize: 12 }} /> : <ExpandMore sx={{ fontSize: 12 }} />}
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>

        {/* ===== チェックリスト（折りたたみ） ===== */}
        {totalCount > 0 && !isCompact && (
          <Collapse in={checklistOpen}>
            <Box sx={{ mt: '7px', pt: '7px', borderTop: `1.5px solid ${grayLight}`, display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {card.checklist.map(item => (
                <ScrewCheckbox key={item.id} label={item.label} done={item.done} onChange={() => toggleChecklistItem(card.id, item.id)} />
              ))}
            </Box>
          </Collapse>
        )}
      </Box>

      {/* ===== ホバーアクションボタン（absolute重ね表示） ===== */}
      <Box sx={{
        position: 'absolute', top: card.coverColor ? (isCompact ? 12 : 16) : 6, right: 6,
        display: 'flex', gap: '2px',
        opacity: isHoverActive ? 1 : 0,
        pointerEvents: isHoverActive ? 'auto' : 'none',
        transition: 'opacity 0.12s ease',
      }}>
        <Tooltip title="詳細を開く">
          <IconButton size="small" onClick={e => { e.stopPropagation(); onOpenDetail?.(card.id); }}
            sx={{ width: 22, height: 22, border: `2px solid ${borderCol}`, borderRadius: 0, backgroundColor: cardBg, color: textMain, boxShadow: `2px 2px 0px ${borderCol}`, transition: 'none', '&:hover': { backgroundColor: COLORS.yellow, color: COLORS.black, borderColor: COLORS.black } }}>
            <WrenchIcon sx={{ fontSize: 11 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="コピー">
          <IconButton size="small" onClick={e => { e.stopPropagation(); copyCard(card.id); }}
            sx={{ width: 22, height: 22, border: `2px solid ${borderCol}`, borderRadius: 0, backgroundColor: cardBg, color: textMain, boxShadow: `2px 2px 0px ${borderCol}`, transition: 'none', '&:hover': { backgroundColor: COLORS.yellow, color: COLORS.black, borderColor: COLORS.black } }}>
            <ContentCopy sx={{ fontSize: 11 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="アーカイブ">
          <IconButton size="small" onClick={e => { e.stopPropagation(); archiveCard(card.id); }}
            sx={{ width: 22, height: 22, border: `2px solid ${borderCol}`, borderRadius: 0, backgroundColor: cardBg, color: textMain, boxShadow: `2px 2px 0px ${borderCol}`, transition: 'none', '&:hover': { backgroundColor: COLORS.yellow, color: COLORS.black, borderColor: COLORS.black } }}>
            <Archive sx={{ fontSize: 11 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="削除">
          <IconButton size="small" onClick={e => { e.stopPropagation(); deleteCard(card.id); }}
            sx={{ width: 22, height: 22, border: `2px solid ${borderCol}`, borderRadius: 0, backgroundColor: cardBg, color: textMain, boxShadow: `2px 2px 0px ${borderCol}`, transition: 'none', '&:hover': { backgroundColor: COLORS.red, color: '#fff', borderColor: COLORS.red } }}>
            <Delete sx={{ fontSize: 11 }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Paper>
  );
};
