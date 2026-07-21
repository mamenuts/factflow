import { useState } from 'react';
import { Box, Typography, IconButton, Tooltip, Chip } from '@mui/material';
import { ChevronLeft, ChevronRight, Today } from '@mui/icons-material';
import { COLORS, BRUTALIST_BORDER } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';
import type { Card } from '../../types';

// ============================================================
// CalendarView — 月表示カレンダービュー（納期ベース）
// ============================================================

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

const PRIORITY_COLOR: Record<string, string> = {
  urgent: COLORS.red,
  normal: '#E6C000',
  low:    COLORS.green,
};

const getDueState = (dueDate: string): 'overdue' | 'soon' | 'ok' => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due   = new Date(dueDate);
  const diff  = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0)  return 'overdue';
  if (diff <= 3) return 'soon';
  return 'ok';
};

export const CalendarView = () => {
  const { board, updateCard } = useBoardStore();
  const today = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed
  const [draggingCard, setDraggingCard] = useState<Card | null>(null);
  const [dragOverDate,  setDragOverDate]  = useState<string | null>(null);

  // 月の日付グリッドを生成
  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay(); // 0=日
  const totalDays = lastDay.getDate();

  // 前月の末尾日数
  const prevLastDay = new Date(year, month, 0).getDate();

  // グリッドセル（6週 × 7日 = 42マス）
  const cells: { date: Date | null; isCurrentMonth: boolean }[] = [];
  for (let i = 0; i < startDow; i++) {
    cells.push({ date: new Date(year, month - 1, prevLastDay - startDow + 1 + i), isCurrentMonth: false });
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ date: new Date(year, month, d), isCurrentMonth: true });
  }
  while (cells.length < 42) {
    cells.push({ date: new Date(year, month + 1, cells.length - totalDays - startDow + 1), isCurrentMonth: false });
  }

  // 日付文字列 → カードのマップ
  const cardsByDate: Record<string, Card[]> = {};
  board.cards.filter(c => !c.archived && c.dueDate).forEach(card => {
    const key = card.dueDate!;
    if (!cardsByDate[key]) cardsByDate[key] = [];
    cardsByDate[key].push(card);
  });

  const toDateStr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const todayStr  = toDateStr(today);

  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };
  const goToday   = () => { setYear(today.getFullYear()); setMonth(today.getMonth()); };

  // ドラッグ&ドロップで納期変更
  const handleDragStart = (card: Card) => setDraggingCard(card);
  const handleDragOver  = (e: React.DragEvent, dateStr: string) => { e.preventDefault(); setDragOverDate(dateStr); };
  const handleDrop      = (dateStr: string) => {
    if (draggingCard) { updateCard(draggingCard.id, { dueDate: dateStr }); }
    setDraggingCard(null);
    setDragOverDate(null);
  };
  const handleDragEnd   = () => { setDraggingCard(null); setDragOverDate(null); };

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', p: 2 }}>
      {/* ヘッダー */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, flexShrink: 0 }}>
        <IconButton size="small" onClick={prevMonth} sx={{ borderRadius: 0, border: BRUTALIST_BORDER, '&:hover': { backgroundColor: COLORS.yellow }, transition: 'none' }}>
          <ChevronLeft sx={{ fontSize: 18 }} />
        </IconButton>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.1rem', letterSpacing: '-0.01em', minWidth: 140, textAlign: 'center' }}>
          {year}年 {month + 1}月
        </Typography>
        <IconButton size="small" onClick={nextMonth} sx={{ borderRadius: 0, border: BRUTALIST_BORDER, '&:hover': { backgroundColor: COLORS.yellow }, transition: 'none' }}>
          <ChevronRight sx={{ fontSize: 18 }} />
        </IconButton>
        <Tooltip title="今日に戻る">
          <IconButton size="small" onClick={goToday} sx={{ borderRadius: 0, border: BRUTALIST_BORDER, '&:hover': { backgroundColor: COLORS.yellow }, transition: 'none' }}>
            <Today sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', color: COLORS.grayMid, ml: 1 }}>
          カードを日付セルにドラッグすると納期を変更できます
        </Typography>
      </Box>

      {/* 曜日ヘッダー */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderTop: BRUTALIST_BORDER, borderLeft: BRUTALIST_BORDER, flexShrink: 0 }}>
        {WEEKDAYS.map((wd, i) => (
          <Box key={wd} sx={{
            borderRight: BRUTALIST_BORDER, borderBottom: BRUTALIST_BORDER,
            py: '4px', textAlign: 'center',
            backgroundColor: COLORS.black,
            fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', fontWeight: 700,
            color: i === 0 ? '#FF6B6B' : i === 6 ? '#6BB5FF' : COLORS.yellow,
          }}>
            {wd}
          </Box>
        ))}
      </Box>

      {/* カレンダーグリッド */}
      <Box sx={{
        flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
        gridTemplateRows: 'repeat(6, 1fr)',
        borderLeft: BRUTALIST_BORDER,
        overflow: 'hidden',
      }}>
        {cells.map((cell, idx) => {
          if (!cell.date) return null;
          const dateStr   = toDateStr(cell.date);
          const isToday   = dateStr === todayStr;
          const isDragOver = dragOverDate === dateStr;
          const dayCards  = cardsByDate[dateStr] ?? [];
          const dow       = cell.date.getDay();
          const isWeekend = dow === 0 || dow === 6;

          return (
            <Box
              key={idx}
              onDragOver={e => handleDragOver(e, dateStr)}
              onDrop={() => handleDrop(dateStr)}
              sx={{
                borderRight: BRUTALIST_BORDER, borderBottom: BRUTALIST_BORDER,
                backgroundColor: isDragOver
                  ? '#FFFDE7'
                  : isToday
                    ? '#FFF8E0'
                    : !cell.isCurrentMonth
                      ? '#F5F5F5'
                      : isWeekend
                        ? '#FAFAFA'
                        : COLORS.white,
                display: 'flex', flexDirection: 'column',
                overflow: 'hidden', p: '3px',
                transition: 'background-color 0.1s',
                outline: isDragOver ? `2px dashed ${COLORS.yellow}` : 'none',
              }}
            >
              {/* 日付番号 */}
              <Typography sx={{
                fontFamily: '"Space Mono", monospace',
                fontSize: '0.65rem',
                fontWeight: isToday ? 900 : 400,
                color: isToday
                  ? COLORS.black
                  : !cell.isCurrentMonth
                    ? COLORS.grayMid
                    : dow === 0
                      ? '#E53935'
                      : dow === 6
                        ? '#1565C0'
                        : COLORS.black,
                lineHeight: 1,
                mb: '2px',
                ...(isToday && {
                  backgroundColor: COLORS.yellow,
                  border: `1.5px solid ${COLORS.black}`,
                  width: 20, height: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }),
              }}>
                {cell.date.getDate()}
              </Typography>

              {/* カードチップ */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                {dayCards.slice(0, 3).map(card => {
                  const dueState = getDueState(dateStr);
                  const col = board.columns.find(c => c.id === card.columnId);
                  return (
                    <Chip
                      key={card.id}
                      label={card.title}
                      size="small"
                      draggable
                      onDragStart={() => handleDragStart(card)}
                      onDragEnd={handleDragEnd}
                      sx={{
                        height: 16,
                        borderRadius: 0,
                        fontFamily: '"Space Mono", monospace',
                        fontSize: '0.52rem',
                        fontWeight: 700,
                        border: `1.5px solid ${COLORS.black}`,
                        backgroundColor: dueState === 'overdue' ? '#FFEBEE' : dueState === 'soon' ? '#FFF8E0' : col?.color ?? COLORS.gray,
                        borderLeft: `3px solid ${PRIORITY_COLOR[card.priority] ?? COLORS.grayMid}`,
                        cursor: 'grab',
                        '& .MuiChip-label': { px: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' },
                        '&:active': { cursor: 'grabbing' },
                        maxWidth: '100%',
                      }}
                    />
                  );
                })}
                {dayCards.length > 3 && (
                  <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.5rem', color: COLORS.grayMid, pl: '2px' }}>
                    +{dayCards.length - 3}件
                  </Typography>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
