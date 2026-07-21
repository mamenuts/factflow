import { useState } from 'react';
import {
  Box, Typography, useTheme, Select, MenuItem, FormControl,
  Chip, Avatar,
} from '@mui/material';
import { useBoardStore } from '../../store/boardStore';
import { COLORS } from '../../styles/theme';
import type { Card } from '../../types';

// ============================================================
// SwimLaneView — スイムレーンビュー
// 行軸: 担当者 / 優先度 / ラベル
// 列軸: カラム（ステータス）
// ============================================================

type LaneAxis = 'assignee' | 'priority' | 'label';

const PRIORITY_COLORS: Record<string, string> = { urgent: '#E63329', normal: '#E67E00', low: '#1A7A4A' };

function MiniCard({ card, onOpen, isDark }: { card: Card; onOpen: (id: string) => void; isDark: boolean }) {
  const bgCard = isDark ? '#2A2A2A' : '#fff';
  const textColor = isDark ? '#EEEEEE' : '#111';
  const borderColor = isDark ? '#444' : '#ddd';
  const isOverdue = card.dueDate && card.dueDate < new Date().toISOString().slice(0, 10);

  return (
    <Box
      onDoubleClick={() => onOpen(card.id)}
      sx={{
        border: `1.5px solid ${borderColor}`,
        background: bgCard,
        p: '6px 8px',
        mb: 0.5,
        cursor: 'pointer',
        '&:hover': {
          borderColor: isDark ? COLORS.yellow : '#111',
          background: isDark ? '#333' : '#FFFDE7',
          boxShadow: isDark ? '2px 2px 0 #555' : '2px 2px 0 #111',
        },
        transition: 'none',
      }}
    >
      {/* カバーバー */}
      {card.coverColor && (
        <Box sx={{ height: 4, background: card.coverColor, mx: -1, mt: -0.75, mb: 0.5, borderBottom: `1px solid ${borderColor}` }} />
      )}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 0.5 }}>
        <Typography
          sx={{
            fontFamily: 'monospace',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: textColor,
            lineHeight: 1.4,
            flex: 1,
          }}
        >
          {card.title}
        </Typography>
        <Box
          sx={{
            width: 8, height: 8, borderRadius: '50%', flexShrink: 0, mt: 0.3,
            background: PRIORITY_COLORS[card.priority] ?? '#888',
          }}
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 0.5 }}>
        <Typography
          sx={{
            fontFamily: '"Space Mono", monospace',
            fontSize: '0.62rem',
            color: isDark ? '#666' : '#aaa',
          }}
        >
          {card.taskId}
        </Typography>
        {card.dueDate && (
          <Typography
            sx={{
              fontFamily: 'monospace',
              fontSize: '0.62rem',
              color: isOverdue ? '#E63329' : (isDark ? '#888' : '#888'),
              fontWeight: isOverdue ? 700 : 400,
            }}
          >
            {isOverdue ? '⚠ ' : ''}{card.dueDate}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

interface SwimLaneViewProps {
  onOpenDetail: (cardId: string) => void;
}

export const SwimLaneView = ({ onOpenDetail }: SwimLaneViewProps) => {
  const { board, users } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const [axis, setAxis] = useState<LaneAxis>('assignee');

  const bgPage = isDark ? '#111' : '#F5F5F0';
  const textColor = isDark ? '#EEEEEE' : '#111';
  const borderColor = isDark ? '#444' : '#ddd';
  const headerBg = isDark ? '#1A1A1A' : COLORS.gray;
  const colHeaderBg = isDark ? '#222' : '#111';

  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);
  const activeCards = board.cards.filter(c => !c.archived);

  // レーン定義
  const lanes: { id: string; label: string; color: string; icon?: string }[] = (() => {
    if (axis === 'assignee') {
      const withCards = users.filter(u => activeCards.some(c => c.assigneeId === u.id));
      const unassigned = activeCards.some(c => !c.assigneeId || !users.find(u => u.id === c.assigneeId));
      return [
        ...withCards.map(u => ({ id: u.id, label: u.name, color: u.color ?? '#888' })),
        ...(unassigned ? [{ id: '__unassigned', label: '未割当', color: '#888' }] : []),
      ];
    }
    if (axis === 'priority') {
      return [
        { id: 'urgent', label: '緊急', color: '#E63329', icon: '🔴' },
        { id: 'normal', label: '通常', color: '#E67E00', icon: '🟡' },
        { id: 'low',    label: '低優先', color: '#1A7A4A', icon: '🟢' },
      ];
    }
    // label
    const usedLabels = (board.labels ?? []).filter(lbl =>
      activeCards.some(c => c.labelIds?.includes(lbl.id))
    );
    const noLabel = activeCards.some(c => !c.labelIds || c.labelIds.length === 0);
    return [
      ...usedLabels.map(lbl => ({ id: lbl.id, label: lbl.name, color: lbl.color ?? '#888' })),
      ...(noLabel ? [{ id: '__nolabel', label: 'ラベルなし', color: '#888' }] : []),
    ];
  })();

  // カードをレーンに振り分け
  const getCardsForLane = (laneId: string, columnId: string): Card[] => {
    return activeCards
      .filter(c => c.columnId === columnId)
      .filter(c => {
        if (axis === 'assignee') {
          if (laneId === '__unassigned') return !c.assigneeId || !users.find(u => u.id === c.assigneeId);
          return c.assigneeId === laneId;
        }
        if (axis === 'priority') return c.priority === laneId;
        // label
        if (laneId === '__nolabel') return !c.labelIds || c.labelIds.length === 0;
        return c.labelIds?.includes(laneId) ?? false;
      })
      .sort((a, b) => a.order - b.order);
  };

  const AXIS_OPTIONS: { value: LaneAxis; label: string }[] = [
    { value: 'assignee', label: '担当者' },
    { value: 'priority', label: '優先度' },
    { value: 'label',    label: 'ラベル' },
  ];

  const COL_WIDTH = 200;

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: bgPage }}>
      {/* コントロールバー */}
      <Box
        sx={{
          display: 'flex', alignItems: 'center', gap: 1.5,
          px: 2, py: 1,
          borderBottom: `2px solid ${isDark ? '#444' : '#111'}`,
          background: isDark ? '#1A1A1A' : COLORS.white,
          flexShrink: 0,
        }}
      >
        <Typography
          sx={{
            fontFamily: '"Space Mono", monospace',
            fontWeight: 700,
            fontSize: '0.7rem',
            letterSpacing: 1,
            color: textColor,
          }}
        >
          スイムレーン軸:
        </Typography>
        <FormControl size="small">
          <Select
            value={axis}
            onChange={e => setAxis(e.target.value as LaneAxis)}
            sx={{
              fontFamily: 'monospace', fontSize: '0.75rem', height: 28,
              borderRadius: 0,
              color: textColor,
              background: 'transparent',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: isDark ? '#555' : '#111',
                borderWidth: 1.5, borderRadius: 0,
              },
              '& .MuiSelect-icon': { color: textColor },
            }}
          >
            {AXIS_OPTIONS.map(opt => (
              <MenuItem key={opt.value} value={opt.value} sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: isDark ? '#666' : '#888' }}>
          ダブルクリックでカード詳細を開く
        </Typography>
      </Box>

      {/* スイムレーングリッド */}
      <Box sx={{ flex: 1, overflowX: 'auto', overflowY: 'auto' }}>
        <Box sx={{ display: 'inline-flex', flexDirection: 'column', minWidth: '100%' }}>
          {/* 列ヘッダー */}
          <Box sx={{ display: 'flex', position: 'sticky', top: 0, zIndex: 10 }}>
            {/* 行ヘッダーの幅分のスペーサー */}
            <Box
              sx={{
                width: 140, minWidth: 140, flexShrink: 0,
                background: isDark ? '#1A1A1A' : COLORS.black,
                borderRight: `2px solid ${isDark ? '#444' : '#333'}`,
                borderBottom: `2px solid ${isDark ? '#444' : '#333'}`,
              }}
            />
            {sortedColumns.map(col => (
              <Box
                key={col.id}
                sx={{
                  width: COL_WIDTH, minWidth: COL_WIDTH,
                  background: colHeaderBg,
                  borderRight: `2px solid ${isDark ? '#444' : '#333'}`,
                  borderBottom: `2px solid ${isDark ? '#444' : '#333'}`,
                  px: 1.5, py: 1,
                  display: 'flex', alignItems: 'center', gap: 1,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: '"Space Mono", monospace',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    letterSpacing: 1,
                    color: COLORS.yellow,
                    textTransform: 'uppercase',
                  }}
                >
                  {col.title}
                </Typography>
                <Chip
                  label={activeCards.filter(c => c.columnId === col.id).length}
                  size="small"
                  sx={{
                    height: 16, fontFamily: '"Space Mono", monospace',
                    fontSize: '0.6rem', fontWeight: 700,
                    background: COLORS.yellow, color: '#111', borderRadius: 0,
                  }}
                />
              </Box>
            ))}
          </Box>

          {/* 各レーン行 */}
          {lanes.map(lane => (
            <Box key={lane.id} sx={{ display: 'flex' }}>
              {/* 行ヘッダー */}
              <Box
                sx={{
                  width: 140, minWidth: 140, flexShrink: 0,
                  background: headerBg,
                  borderRight: `2px solid ${borderColor}`,
                  borderBottom: `2px solid ${borderColor}`,
                  px: 1.5, py: 1.5,
                  display: 'flex', alignItems: 'center', gap: 1,
                  position: 'sticky', left: 0, zIndex: 5,
                }}
              >
                {axis === 'assignee' && lane.id !== '__unassigned' ? (
                  <Avatar
                    sx={{
                      width: 22, height: 22,
                      fontSize: '0.6rem',
                      background: lane.color,
                      color: '#111',
                      fontWeight: 700,
                    }}
                  >
                    {lane.label.slice(0, 2)}
                  </Avatar>
                ) : (
                  <Box
                    sx={{
                      width: 10, height: 10,
                      background: lane.color,
                      border: `1.5px solid ${isDark ? '#666' : '#333'}`,
                      flexShrink: 0,
                    }}
                  />
                )}
                <Typography
                  sx={{
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    color: textColor,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {lane.label}
                </Typography>
              </Box>

              {/* 各カラムのセル */}
              {sortedColumns.map(col => {
                const cellCards = getCardsForLane(lane.id, col.id);
                return (
                  <Box
                    key={col.id}
                    sx={{
                      width: COL_WIDTH, minWidth: COL_WIDTH,
                      borderRight: `2px solid ${borderColor}`,
                      borderBottom: `2px solid ${borderColor}`,
                      p: 1,
                      background: isDark ? '#161616' : '#fafafa',
                      minHeight: 80,
                      verticalAlign: 'top',
                    }}
                  >
                    {cellCards.length === 0 ? (
                      <Box
                        sx={{
                          height: 60,
                          border: `1.5px dashed ${isDark ? '#333' : '#ddd'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: isDark ? '#444' : '#ccc' }}>
                          なし
                        </Typography>
                      </Box>
                    ) : (
                      cellCards.map(card => (
                        <MiniCard key={card.id} card={card} onOpen={onOpenDetail} isDark={isDark} />
                      ))
                    )}
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};
