import { useState, useRef, useCallback } from 'react';
import {
  Box, Typography, Tooltip, IconButton, useTheme,
} from '@mui/material';
import TodayIcon from '@mui/icons-material/Today';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useBoardStore } from '../../store/boardStore';
import { COLORS } from '../../styles/theme';
import type { Card } from '../../types';

// ============================================================
// TimelineView — 簡易ガントチャート
// 開始日〜納期をバーで表示。今日線・カラムグループ
// ============================================================

const DAY_WIDTH = 36; // px per day
const ROW_HEIGHT = 44;
const HEADER_HEIGHT = 48;
const LABEL_WIDTH = 180;

function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function getMonthLabel(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const TimelineView: React.FC = () => {
  const { board, filteredCardIds, updateCard } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const today = new Date().toISOString().slice(0, 10);

  // 表示範囲: 今日の2週間前〜8週間後
  const [viewStart, setViewStart] = useState(() => addDays(today, -14));
  const viewDays = 70; // 10週間

  const scrollRef = useRef<HTMLDivElement>(null);

  // 表示対象カード（アーカイブ除外・フィルター適用）
  const visibleCards = board.cards.filter(c =>
    !c.archived && filteredCardIds.has(c.id) && (c.startDate || c.dueDate)
  );

  // カラムグループ
  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);

  // 今日の位置
  const todayOffset = daysBetween(viewStart, today);

  // バー色（優先度・ステータス別）
  function getBarColor(card: Card): string {
    const col = board.columns.find(c => c.id === card.columnId);
    if (col?.status === 'done') return isDark ? '#4CAF50' : COLORS.green;
    if (card.priority === 'urgent') return isDark ? '#FF5252' : COLORS.red;
    if (card.priority === 'normal') return isDark ? '#FFD600' : COLORS.yellow;
    return isDark ? '#4CAF50' : COLORS.green;
  }

  // ドラッグ状態（ローカルプレビュー用）
  const dragRef = useRef<{ cardId: string; startX: number; origStart: string; origDue: string } | null>(null);
  const [dragPreview, setDragPreview] = useState<{ cardId: string; startDate: string; dueDate: string } | null>(null);

  const handleBarMouseDown = useCallback((e: React.MouseEvent, card: Card) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = {
      cardId: card.id,
      startX: e.clientX,
      origStart: card.startDate ?? card.dueDate ?? today,
      origDue: card.dueDate ?? card.startDate ?? today,
    };
  }, [today]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const daysDelta = Math.round(dx / DAY_WIDTH);
    const newStart = addDays(dragRef.current.origStart, daysDelta);
    const newDue   = addDays(dragRef.current.origDue,   daysDelta);
    // ローカルプレビューのみ更新（ストアへの書き込みはmouseUpまで遅延）
    setDragPreview({ cardId: dragRef.current.cardId, startDate: newStart, dueDate: newDue });
  }, []);

  const handleMouseUp = useCallback(() => {
    if (dragRef.current && dragPreview && dragPreview.cardId === dragRef.current.cardId) {
      // mouseUp時にのみストアへ書き込む
      updateCard(dragPreview.cardId, { startDate: dragPreview.startDate, dueDate: dragPreview.dueDate });
    }
    dragRef.current = null;
    setDragPreview(null);
  }, [dragPreview, updateCard]);

  // 週ヘッダー生成
  const weekHeaders: { label: string; start: string; days: number }[] = [];
  let cur = viewStart;
  while (daysBetween(viewStart, cur) < viewDays) {
    const weekEnd = addDays(cur, 6);
    const end = daysBetween(viewStart, weekEnd) < viewDays ? weekEnd : addDays(viewStart, viewDays - 1);
    const days = daysBetween(cur, end) + 1;
    weekHeaders.push({ label: `${formatDate(cur)}〜${formatDate(end)}`, start: cur, days });
    cur = addDays(end, 1);
  }

  // 月ヘッダー生成
  const monthHeaders: { label: string; days: number }[] = [];
  let mCur = viewStart;
  while (daysBetween(viewStart, mCur) < viewDays) {
    const mLabel = getMonthLabel(mCur);
    let count = 0;
    while (daysBetween(viewStart, mCur) < viewDays && getMonthLabel(mCur) === mLabel) {
      count++;
      mCur = addDays(mCur, 1);
    }
    monthHeaders.push({ label: mLabel, days: count });
  }

  const totalWidth = viewDays * DAY_WIDTH;

  const bg = isDark ? '#1A1A1A' : COLORS.bg;
  const border = isDark ? '#444' : COLORS.grayMid;
  const textColor = isDark ? '#EEE' : COLORS.black;
  const subText = isDark ? '#888' : COLORS.grayDark;

  return (
    <Box
      sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: bg }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* ツールバー */}
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 0.8,
        borderBottom: `2px solid ${textColor}`,
        background: isDark ? '#222' : COLORS.white,
        flexShrink: 0,
      }}>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: textColor, letterSpacing: 1 }}>
          TIMELINE
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Tooltip title="前へ">
          <IconButton size="small" onClick={() => setViewStart(s => addDays(s, -14))}
            sx={{ border: `2px solid ${textColor}`, borderRadius: 0, width: 28, height: 28, color: textColor }}>
            <ChevronLeftIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="今日を中央に">
          <IconButton size="small" onClick={() => setViewStart(addDays(today, -14))}
            sx={{ border: `2px solid ${textColor}`, borderRadius: 0, width: 28, height: 28, color: textColor }}>
            <TodayIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="次へ">
          <IconButton size="small" onClick={() => setViewStart(s => addDays(s, 14))}
            sx={{ border: `2px solid ${textColor}`, borderRadius: 0, width: 28, height: 28, color: textColor }}>
            <ChevronRightIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: subText, ml: 1 }}>
          {visibleCards.length}件表示
        </Typography>
      </Box>

      {/* スクロール領域 */}
      <Box ref={scrollRef} sx={{ flex: 1, overflow: 'auto', display: 'flex' }}>
        {/* ラベル列（固定） */}
        <Box sx={{
          width: LABEL_WIDTH, flexShrink: 0,
          borderRight: `2px solid ${textColor}`,
          background: isDark ? '#222' : COLORS.white,
          position: 'sticky', left: 0, zIndex: 10,
        }}>
          {/* ヘッダー空白 */}
          <Box sx={{ height: HEADER_HEIGHT * 2, borderBottom: `2px solid ${textColor}` }} />
          {/* カラムグループ + カード行 */}
          {sortedColumns.map(col => {
            const colCards = visibleCards.filter(c => c.columnId === col.id);
            if (colCards.length === 0) return null;
            return (
              <Box key={col.id}>
                {/* カラムヘッダー */}
                <Box sx={{
                  px: 1.5, py: 0.5,
                  background: isDark ? '#2A2A2A' : COLORS.gray,
                  borderBottom: `1.5px solid ${border}`,
                  borderTop: `1.5px solid ${border}`,
                }}>
                  <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, color: textColor, textTransform: 'uppercase' }}>
                    {col.title}
                  </Typography>
                </Box>
                {/* カード行 */}
                {colCards.map(card => {
                  return (
                    <Box key={card.id} sx={{
                      height: ROW_HEIGHT, display: 'flex', alignItems: 'center',
                      px: 1.5, borderBottom: `1px solid ${border}`,
                      gap: 0.8,
                    }}>
                      <Typography sx={{
                        fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: 700,
                        color: textColor, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        flex: 1,
                      }}>
                        {card.title}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            );
          })}
          {/* 日付なしカード */}
          {(() => {
            const noDates = board.cards.filter(c => !c.archived && filteredCardIds.has(c.id) && !c.startDate && !c.dueDate);
            if (noDates.length === 0) return null;
            return (
              <Box>
                <Box sx={{ px: 1.5, py: 0.5, background: isDark ? '#2A2A2A' : COLORS.gray, borderBottom: `1.5px solid ${border}`, borderTop: `1.5px solid ${border}` }}>
                  <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, color: subText }}>
                    日付未設定
                  </Typography>
                </Box>
                {noDates.map(card => (
                  <Box key={card.id} sx={{ height: ROW_HEIGHT, display: 'flex', alignItems: 'center', px: 1.5, borderBottom: `1px solid ${border}` }}>
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: subText, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {card.title}
                    </Typography>
                  </Box>
                ))}
              </Box>
            );
          })()}
        </Box>

        {/* タイムライン本体 */}
        <Box sx={{ position: 'relative', minWidth: totalWidth, flexShrink: 0 }}>
          {/* 月ヘッダー */}
          <Box sx={{ display: 'flex', height: HEADER_HEIGHT / 2, borderBottom: `1.5px solid ${border}`, background: isDark ? '#222' : COLORS.white, position: 'sticky', top: 0, zIndex: 5 }}>
            {monthHeaders.map((m, i) => (
              <Box key={i} sx={{
                width: m.days * DAY_WIDTH, flexShrink: 0,
                borderRight: `1px solid ${border}`,
                display: 'flex', alignItems: 'center', px: 1,
              }}>
                <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.65rem', color: textColor }}>
                  {m.label}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* 週ヘッダー */}
          <Box sx={{ display: 'flex', height: HEADER_HEIGHT / 2, borderBottom: `2px solid ${textColor}`, background: isDark ? '#1E1E1E' : COLORS.gray, position: 'sticky', top: HEADER_HEIGHT / 2, zIndex: 5 }}>
            {weekHeaders.map((w, i) => (
              <Box key={i} sx={{
                width: w.days * DAY_WIDTH, flexShrink: 0,
                borderRight: `1px solid ${border}`,
                display: 'flex', alignItems: 'center', px: 1,
              }}>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.6rem', color: subText }}>
                  {w.label}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* 今日線 */}
          {todayOffset >= 0 && todayOffset < viewDays && (
            <Box sx={{
              position: 'absolute',
              left: todayOffset * DAY_WIDTH + DAY_WIDTH / 2,
              top: HEADER_HEIGHT,
              bottom: 0,
              width: 2,
              background: COLORS.red,
              zIndex: 4,
              pointerEvents: 'none',
            }}>
              <Box sx={{
                position: 'absolute', top: 0, left: -18,
                background: COLORS.red, color: '#fff',
                fontFamily: 'monospace', fontSize: '0.55rem', fontWeight: 700,
                px: 0.5, py: '1px',
              }}>
                TODAY
              </Box>
            </Box>
          )}

          {/* グリッド + バー */}
          {sortedColumns.map(col => {
            const colCards = visibleCards.filter(c => c.columnId === col.id);
            if (colCards.length === 0) return null;
            return (
              <Box key={col.id}>
                {/* カラムヘッダー行 */}
                <Box sx={{
                  height: ROW_HEIGHT * 0.7,
                  background: isDark ? '#2A2A2A' : COLORS.gray,
                  borderBottom: `1.5px solid ${border}`,
                  borderTop: `1.5px solid ${border}`,
                }} />
                {/* カード行 */}
                {colCards.map(card => {
                  // dragPreview適用（ドラッグ中はローカル値で表示）
                  const preview = dragPreview?.cardId === card.id ? dragPreview : null;
                  const start = (preview?.startDate ?? card.startDate) ?? card.dueDate ?? today;
                  const end   = (preview?.dueDate   ?? card.dueDate)   ?? card.startDate ?? today;
                  const startOff = daysBetween(viewStart, start);
                  const endOff   = daysBetween(viewStart, end);
                  const barLeft  = Math.max(0, startOff) * DAY_WIDTH;
                  const barWidth = Math.max(DAY_WIDTH, (endOff - Math.max(0, startOff) + 1) * DAY_WIDTH);
                  const barColor = getBarColor(card);
                  const isOverdue = card.dueDate && card.dueDate < today && col.status !== 'done';

                  return (
                    <Box key={card.id} sx={{
                      height: ROW_HEIGHT, position: 'relative',
                      borderBottom: `1px solid ${border}`,
                      background: isDark ? '#1A1A1A' : COLORS.bg,
                    }}>
                      {/* 縦グリッド線（週境界） */}
                      {Array.from({ length: Math.ceil(viewDays / 7) }).map((_, wi) => (
                        <Box key={wi} sx={{
                          position: 'absolute', left: wi * 7 * DAY_WIDTH, top: 0, bottom: 0,
                          width: 1, background: border, opacity: 0.5,
                        }} />
                      ))}

                      {/* バー */}
                      {(startOff < viewDays && endOff >= 0) && (
                        <Tooltip title={`${card.title}\n${start} 〜 ${end}`} arrow>
                          <Box
                            onMouseDown={e => handleBarMouseDown(e, card)}
                            sx={{
                              position: 'absolute',
                              left: barLeft,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              width: barWidth,
                              height: 24,
                              background: barColor,
                              border: `2px solid ${isOverdue ? COLORS.red : textColor}`,
                              cursor: 'grab',
                              display: 'flex', alignItems: 'center', px: 0.8,
                              overflow: 'hidden',
                              transition: 'none',
                              '&:hover': { opacity: 0.85 },
                              '&:active': { cursor: 'grabbing' },
                            }}
                          >
                            <Typography sx={{
                              fontFamily: 'monospace', fontSize: '0.62rem', fontWeight: 700,
                              color: barColor === COLORS.yellow ? COLORS.black : '#fff',
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}>
                              {card.title}
                            </Typography>
                          </Box>
                        </Tooltip>
                      )}
                    </Box>
                  );
                })}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
};
