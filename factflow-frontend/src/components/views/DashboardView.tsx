import { useMemo } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useBoardStore } from '../../store/boardStore';
import { COLORS } from '../../styles/theme';

// ============================================================
// DashboardView — ボード統計ダッシュボード
// ステータス別・担当者別・優先度別の件数グラフ
// リードタイム・スループット分析
// ============================================================

const BAR_HEIGHT = 22;

function BarChart({
  data,
  title,
  isDark,
}: {
  data: { label: string; value: number; color: string }[];
  title: string;
  isDark: boolean;
}) {
  const max = Math.max(...data.map(d => d.value), 1);
  const textColor = isDark ? '#EEEEEE' : '#111';
  const borderColor = isDark ? '#444' : '#ddd';
  const bgCard = isDark ? '#1E1E1E' : '#fff';

  return (
    <Box
      sx={{
        border: `2.5px solid ${isDark ? '#555' : '#111'}`,
        background: bgCard,
        p: 2,
        boxShadow: isDark ? '4px 4px 0 #333' : '4px 4px 0 #111',
        flex: 1,
        minWidth: 220,
      }}
    >
      <Typography
        sx={{
          fontFamily: '"Space Mono", monospace',
          fontWeight: 900,
          fontSize: '0.72rem',
          letterSpacing: 1.5,
          textTransform: 'uppercase',
          color: isDark ? COLORS.yellow : '#111',
          mb: 1.5,
          borderBottom: `2px solid ${isDark ? '#444' : '#111'}`,
          pb: 0.5,
        }}
      >
        {title}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
        {data.map(d => (
          <Box key={d.label}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
              <Typography
                sx={{
                  fontFamily: 'monospace',
                  fontSize: '0.72rem',
                  color: textColor,
                  fontWeight: 600,
                  maxWidth: 120,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {d.label}
              </Typography>
              <Typography
                sx={{
                  fontFamily: '"Space Mono", monospace',
                  fontSize: '0.72rem',
                  fontWeight: 900,
                  color: d.color,
                }}
              >
                {d.value}
              </Typography>
            </Box>
            <Box
              sx={{
                height: BAR_HEIGHT,
                background: isDark ? '#2A2A2A' : '#f5f5f5',
                border: `1.5px solid ${borderColor}`,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '100%',
                  width: `${(d.value / max) * 100}%`,
                  background: d.color,
                  transition: 'width 0.5s ease',
                }}
              />
              {d.value > 0 && (
                <Typography
                  sx={{
                    position: 'absolute',
                    left: 6,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontFamily: '"Space Mono", monospace',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: '#fff',
                    mixBlendMode: 'difference',
                    zIndex: 1,
                  }}
                >
                  {d.value}件
                </Typography>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function StatCard({
  label,
  value,
  sub,
  accent,
  isDark,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent: string;
  isDark: boolean;
}) {
  const bgCard = isDark ? '#1E1E1E' : '#fff';
  const subColor = isDark ? '#888' : '#666';

  return (
    <Box
      sx={{
        border: `2.5px solid ${isDark ? '#555' : '#111'}`,
        background: bgCard,
        p: 2,
        boxShadow: isDark ? `4px 4px 0 ${accent}44` : `4px 4px 0 ${accent}`,
        minWidth: 140,
        flex: 1,
        borderTop: `4px solid ${accent}`,
      }}
    >
      <Typography
        sx={{
          fontFamily: 'monospace',
          fontSize: '0.68rem',
          color: subColor,
          letterSpacing: 1,
          textTransform: 'uppercase',
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: '"Space Mono", monospace',
          fontWeight: 900,
          fontSize: '1.8rem',
          color: accent,
          lineHeight: 1,
          mb: 0.3,
        }}
      >
        {value}
      </Typography>
      {sub && (
        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: subColor }}>
          {sub}
        </Typography>
      )}
    </Box>
  );
}

export const DashboardView = () => {
  const { board, users } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const bgPage = isDark ? '#111' : '#F5F5F0';
  const textColor = isDark ? '#EEEEEE' : '#111';

  const stats = useMemo(() => {
    const active = board.cards.filter(c => !c.archived);
    const total = active.length;
    const done = active.filter(c => {
      const col = board.columns.find(cc => cc.id === c.columnId);
      return col?.status === 'done';
    });
    const overdue = active.filter(c => c.dueDate && c.dueDate < new Date().toISOString().slice(0, 10) && !done.find(d => d.id === c.id));
    const urgent = active.filter(c => c.priority === 'urgent');
    const avgProgress = total > 0 ? Math.round(active.reduce((s, c) => s + c.progress, 0) / total) : 0;

    // ステータス別
    const byStatus = board.columns.map(col => {
      const count = active.filter(c => c.columnId === col.id).length;
      const STATUS_COLORS: Record<string, string> = {
        todo: '#888',
        inprogress: '#1A3A8A',
        review: '#E67E00',
        done: '#1A7A4A',
      };
      return {
        label: col.title,
        value: count,
        color: STATUS_COLORS[col.status] ?? COLORS.yellow,
      };
    });

    // 担当者別
    const byAssignee = users.map(u => ({
      label: u.name,
      value: active.filter(c => c.assigneeId === u.id).length,
      color: u.color ?? '#888',
    })).filter(d => d.value > 0);

    // 優先度別
    const byPriority = [
      { label: '緊急', value: active.filter(c => c.priority === 'urgent').length, color: '#E63329' },
      { label: '通常', value: active.filter(c => c.priority === 'normal').length, color: COLORS.yellow },
      { label: '低優先', value: active.filter(c => c.priority === 'low').length, color: '#1A7A4A' },
    ];

    // ラベル別
    const byLabel = (board.labels ?? []).map(lbl => ({
      label: lbl.name,
      value: active.filter(c => c.labelIds?.includes(lbl.id)).length,
      color: lbl.color ?? '#888',
    })).filter(d => d.value > 0);

    // リードタイム（完了カードの作成日〜完了推定）
    const completedCards = done.filter(c => c.dueDate && c.createdAt);
    const avgLeadDays = completedCards.length > 0
      ? Math.round(
          completedCards.reduce((s, c) => {
            const created = new Date(c.createdAt).getTime();
            const due = new Date(c.dueDate!).getTime();
            return s + (due - created) / (1000 * 60 * 60 * 24);
          }, 0) / completedCards.length
        )
      : null;

    return { total, done: done.length, overdue: overdue.length, urgent: urgent.length, avgProgress, byStatus, byAssignee, byPriority, byLabel, avgLeadDays };
  }, [board, users]);

  return (
    <Box
      sx={{
        flex: 1,
        overflowY: 'auto',
        background: bgPage,
        p: 3,
        '&::-webkit-scrollbar': { width: 6 },
        '&::-webkit-scrollbar-thumb': { background: isDark ? '#444' : '#ccc' },
      }}
    >
      {/* ヘッダー */}
      <Typography
        sx={{
          fontFamily: '"Space Mono", monospace',
          fontWeight: 900,
          fontSize: '0.8rem',
          letterSpacing: 2,
          textTransform: 'uppercase',
          color: isDark ? COLORS.yellow : '#111',
          mb: 2,
          borderBottom: `3px solid ${isDark ? COLORS.yellow : '#111'}`,
          pb: 0.5,
        }}
      >
        ダッシュボード — {board.name}
      </Typography>

      {/* サマリーカード */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <StatCard label="総タスク数" value={stats.total} sub="アーカイブ除く" accent={isDark ? COLORS.yellow : '#111'} isDark={isDark} />
        <StatCard label="完了" value={stats.done} sub={`完了率 ${stats.total > 0 ? Math.round(stats.done / stats.total * 100) : 0}%`} accent="#1A7A4A" isDark={isDark} />
        <StatCard label="期限超過" value={stats.overdue} sub="未完了タスク" accent={stats.overdue > 0 ? '#E63329' : '#888'} isDark={isDark} />
        <StatCard label="緊急タスク" value={stats.urgent} sub="優先度: 緊急" accent={stats.urgent > 0 ? '#E63329' : '#888'} isDark={isDark} />
        <StatCard label="平均進捗" value={`${stats.avgProgress}%`} sub="全タスク平均" accent="#1A3A8A" isDark={isDark} />
        {stats.avgLeadDays !== null && (
          <StatCard label="平均リードタイム" value={`${stats.avgLeadDays}日`} sub="作成〜納期（完了タスク）" accent="#E67E00" isDark={isDark} />
        )}
      </Box>

      {/* グラフ行1: ステータス別・担当者別 */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <BarChart data={stats.byStatus} title="ステータス別" isDark={isDark} />
        <BarChart data={stats.byAssignee.length > 0 ? stats.byAssignee : [{ label: '未割当', value: stats.total, color: '#888' }]} title="担当者別" isDark={isDark} />
      </Box>

      {/* グラフ行2: 優先度別・ラベル別 */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <BarChart data={stats.byPriority} title="優先度別" isDark={isDark} />
        {stats.byLabel.length > 0 && (
          <BarChart data={stats.byLabel} title="ラベル別" isDark={isDark} />
        )}
      </Box>

      {/* 完了率プログレスバー */}
      <Box
        sx={{
          border: `2.5px solid ${isDark ? '#555' : '#111'}`,
          background: isDark ? '#1E1E1E' : '#fff',
          p: 2,
          boxShadow: isDark ? '4px 4px 0 #333' : '4px 4px 0 #111',
          mb: 2,
        }}
      >
        <Typography
          sx={{
            fontFamily: '"Space Mono", monospace',
            fontWeight: 900,
            fontSize: '0.72rem',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            color: isDark ? COLORS.yellow : '#111',
            mb: 1.5,
            borderBottom: `2px solid ${isDark ? '#444' : '#111'}`,
            pb: 0.5,
          }}
        >
          ステータス内訳バー
        </Typography>
        <Box sx={{ display: 'flex', height: 32, border: `2px solid ${isDark ? '#555' : '#111'}`, overflow: 'hidden' }}>
          {stats.byStatus.map((s, i) => {
            const pct = stats.total > 0 ? (s.value / stats.total) * 100 : 0;
            if (pct === 0) return null;
            return (
              <Box
                key={i}
                sx={{
                  width: `${pct}%`,
                  background: s.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  transition: 'width 0.5s ease',
                }}
              >
                {pct > 8 && (
                  <Typography
                    sx={{
                      fontFamily: '"Space Mono", monospace',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {s.label} {s.value}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>
        <Box sx={{ display: 'flex', gap: 2, mt: 1, flexWrap: 'wrap' }}>
          {stats.byStatus.map((s, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 10, height: 10, background: s.color, border: `1.5px solid ${isDark ? '#555' : '#111'}` }} />
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: textColor }}>
                {s.label} ({s.value})
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};
