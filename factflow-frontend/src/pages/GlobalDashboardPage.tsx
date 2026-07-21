import { useMemo } from 'react';
import {
  Box, Typography, useTheme, LinearProgress,
} from '@mui/material';
import {
  Dashboard, CheckCircle, Warning, Speed, People,
} from '@mui/icons-material';
import { useBoardStore } from '../store/boardStore';
import { COLORS } from '../styles/theme';

// ============================================================
// GlobalDashboardPage — 全ボード横断ダッシュボード
// ============================================================

export const GlobalDashboardPage = () => {
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';
  const { boards } = useBoardStore();

  const bg       = isDark ? '#1A1A1A' : COLORS.bg;
  const cardBg   = isDark ? '#2A2A2A' : COLORS.white;
  const border   = isDark ? '#EEEEEE' : COLORS.black;
  const textMain = isDark ? '#EEEEEE' : COLORS.black;
  const textSub  = isDark ? '#888888' : COLORS.grayDark;

  // 全ボード集計
  const stats = useMemo(() => {
    const allCards = boards.flatMap(b => b.cards.filter(c => !c.archived));
    const total = allCards.length;
    const done  = allCards.filter(c => {
      const board = boards.find(b => b.cards.some(bc => bc.id === c.id));
      if (!board) return false;
      const col = board.columns.find(col => col.id === c.columnId);
      return col?.status === 'done';
    }).length;
    const overdue = allCards.filter(c => c.dueDate && new Date(c.dueDate) < new Date() && (() => {
      const board = boards.find(b => b.cards.some(bc => bc.id === c.id));
      if (!board) return false;
      const col = board.columns.find(col => col.id === c.columnId);
      return col?.status !== 'done';
    })()).length;
    const urgent = allCards.filter(c => c.priority === 'urgent').length;

    // ボード別集計
    const byBoard = boards.map(b => {
      const cards = b.cards.filter(c => !c.archived);
      const boardDone = cards.filter(c => {
        const col = b.columns.find(col => col.id === c.columnId);
        return col?.status === 'done';
      }).length;
      const boardOverdue = cards.filter(c => {
        if (!c.dueDate) return false;
        const col = b.columns.find(col => col.id === c.columnId);
        return col?.status !== 'done' && new Date(c.dueDate) < new Date();
      }).length;
      return {
        id: b.id,
        name: b.name,
        total: cards.length,
        done: boardDone,
        overdue: boardOverdue,
        rate: cards.length > 0 ? Math.round((boardDone / cards.length) * 100) : 0,
      };
    });

    // 担当者別集計
    const assigneeMap: Record<string, { name: string; total: number; done: number }> = {};
    boards.forEach(b => {
      b.cards.filter(c => !c.archived && c.assigneeId).forEach(c => {
        const name = c.assigneeId ?? '不明';
        if (!assigneeMap[name]) assigneeMap[name] = { name, total: 0, done: 0 };
        assigneeMap[name].total++;
        const col = b.columns.find(col => col.id === c.columnId);
        if (col?.status === 'done') assigneeMap[name].done++;
      });
    });

    // 優先度別集計
    const byPriority = {
      urgent: allCards.filter(c => c.priority === 'urgent').length,
      normal: allCards.filter(c => c.priority === 'normal').length,
      low:    allCards.filter(c => c.priority === 'low').length,
    };

    return { total, done, overdue, urgent, byBoard, byAssignee: Object.values(assigneeMap), byPriority };
  }, [boards]);

  const kpiCards = [
    { label: '総タスク数',   value: stats.total,   color: COLORS.blue,   icon: <Speed sx={{ fontSize: 18 }} /> },
    { label: '完了タスク',   value: stats.done,    color: COLORS.green,  icon: <CheckCircle sx={{ fontSize: 18 }} /> },
    { label: '期限超過',     value: stats.overdue, color: COLORS.red,    icon: <Warning sx={{ fontSize: 18 }} /> },
    { label: '緊急タスク',   value: stats.urgent,  color: COLORS.yellow, icon: <Warning sx={{ fontSize: 18 }} /> },
  ];

  const sectionCard = (title: string, children: React.ReactNode) => (
    <Box sx={{
      border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
      backgroundColor: cardBg, overflow: 'hidden', mb: 2.5,
    }}>
      <Box sx={{ px: 2.5, py: 1.5, backgroundColor: COLORS.black }}>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: 2.5 }}>
        {children}
      </Box>
    </Box>
  );

  const PRIORITY_COLORS: Record<string, string> = {
    urgent: COLORS.red,
    normal: COLORS.blue,
    low:    COLORS.grayDark,
  };
  const PRIORITY_LABELS: Record<string, string> = {
    urgent: '緊急', normal: '通常', low: '低',
  };

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', backgroundColor: bg, p: 3 }}>
      {/* ヘッダー */}
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 1.5,
        mb: 3, pb: 2, borderBottom: `3px solid ${border}`,
      }}>
        <Box sx={{
          width: 36, height: 36, backgroundColor: COLORS.yellow,
          border: `2.5px solid ${border}`, boxShadow: `3px 3px 0 ${border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Dashboard sx={{ fontSize: 20, color: COLORS.black }} />
        </Box>
        <Box>
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.1rem', color: textMain, letterSpacing: '0.05em' }}>
            ダッシュボード
          </Typography>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub }}>
            全ボード横断サマリー — {boards.length}ボード
          </Typography>
        </Box>
      </Box>

      {/* KPIカード */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 1.5, mb: 2.5 }}>
        {kpiCards.map(k => (
          <Box key={k.label} sx={{
            border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
            backgroundColor: cardBg, p: 2,
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Box sx={{ color: k.color }}>{k.icon}</Box>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.8rem', color: k.color }}>
                {k.value}
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: textSub }}>
              {k.label}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* ボード別進捗 */}
      {sectionCard('ボード別進捗', (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {stats.byBoard.map(b => (
            <Box key={b.id}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain }}>
                  {b.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  {b.overdue > 0 && (
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: COLORS.red }}>
                      期限超過 {b.overdue}件
                    </Typography>
                  )}
                  <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain }}>
                    {b.rate}%
                  </Typography>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub }}>
                    {b.done}/{b.total}件
                  </Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={b.rate}
                sx={{
                  height: 10, borderRadius: 0,
                  border: `1.5px solid ${border}`,
                  backgroundColor: isDark ? '#333' : COLORS.gray,
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: b.rate === 100 ? COLORS.green : b.overdue > 0 ? COLORS.red : COLORS.yellow,
                    borderRadius: 0,
                  },
                }}
              />
            </Box>
          ))}
        </Box>
      ))}

      {/* 担当者別タスク */}
      {stats.byAssignee.length > 0 && sectionCard('担当者別タスク', (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {stats.byAssignee.sort((a, b) => b.total - a.total).map(a => (
            <Box key={a.name} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{
                width: 28, height: 28, borderRadius: '50%',
                border: `2px solid ${border}`,
                backgroundColor: `hsl(${a.name.charCodeAt(0) * 137 % 360}, 60%, 50%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.65rem', color: '#fff' }}>
                  {a.name.slice(0, 2)}
                </Typography>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.78rem', color: textMain }}>
                    {a.name}
                  </Typography>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub }}>
                    {a.done}/{a.total}件
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={a.total > 0 ? Math.round((a.done / a.total) * 100) : 0}
                  sx={{
                    height: 6, borderRadius: 0,
                    border: `1px solid ${border}`,
                    backgroundColor: isDark ? '#333' : COLORS.gray,
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: COLORS.blue, borderRadius: 0,
                    },
                  }}
                />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <People sx={{ fontSize: 14, color: textSub }} />
              </Box>
            </Box>
          ))}
        </Box>
      ))}

      {/* 優先度別分布 */}
      {sectionCard('優先度別分布', (
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {Object.entries(stats.byPriority).map(([key, count]) => (
            <Box key={key} sx={{
              flex: '1 1 120px',
              border: `2px solid ${border}`,
              p: 1.5,
              backgroundColor: isDark ? '#1E1E1E' : COLORS.bgAlt,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5,
            }}>
              <Box sx={{ width: 12, height: 12, backgroundColor: PRIORITY_COLORS[key], border: `1.5px solid ${border}` }} />
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.5rem', color: PRIORITY_COLORS[key] }}>
                {count}
              </Typography>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub }}>
                {PRIORITY_LABELS[key]}
              </Typography>
            </Box>
          ))}
        </Box>
      ))}

      {/* 最近の期限超過タスク */}
      {(() => {
        const overdueCards = boards.flatMap(b =>
          b.cards
            .filter(c => {
              if (!c.dueDate || c.archived) return false;
              const col = b.columns.find(col => col.id === c.columnId);
              return col?.status !== 'done' && new Date(c.dueDate) < new Date();
            })
            .map(c => ({ ...c, boardName: b.name }))
        ).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

        if (overdueCards.length === 0) return null;
        return sectionCard(`期限超過タスク (${overdueCards.length}件)`, (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {overdueCards.slice(0, 10).map(c => (
              <Box key={c.id} sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                p: 1.25, border: `1.5px solid ${COLORS.red}`,
                backgroundColor: isDark ? '#2E1A1A' : '#FFF5F5',
              }}>
                <Box>
                  <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem', color: textMain }}>
                    {c.title}
                  </Typography>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: textSub }}>
                    {c.boardName}
                  </Typography>
                </Box>
                <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.72rem', color: COLORS.red }}>
                  {c.dueDate}
                </Typography>
              </Box>
            ))}
          </Box>
        ));
      })()}
    </Box>
  );
};
