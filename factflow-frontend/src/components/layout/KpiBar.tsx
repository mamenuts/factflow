import React from 'react';
import { Box, Typography, LinearProgress, Tooltip, Chip, useTheme } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SpeedIcon from '@mui/icons-material/Speed';
import { useBoardStore } from '../../store/boardStore';

const KpiBar: React.FC = () => {
  const kpi = useBoardStore(s => s.kpi);
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const items = [
    {
      label: '完了率',
      value: `${kpi.completionRate}%`,
      sub: `${kpi.done} / ${kpi.total} タスク`,
      color: '#1A7A4A',
      icon: <CheckCircleIcon sx={{ fontSize: 16 }} />,
      bar: kpi.completionRate,
      barColor: '#1A7A4A',
    },
    {
      label: '平均進捗',
      value: `${kpi.avgProgress}%`,
      sub: '全タスク平均',
      color: '#1A3A8A',
      icon: <SpeedIcon sx={{ fontSize: 16 }} />,
      bar: kpi.avgProgress,
      barColor: '#1A3A8A',
    },
    {
      label: '緊急',
      value: kpi.urgent,
      sub: 'タスク',
      color: '#E63329',
      icon: null,
      bar: kpi.total > 0 ? Math.round((kpi.urgent / kpi.total) * 100) : 0,
      barColor: '#E63329',
    },
    {
      label: '期限超過',
      value: kpi.overdueCount,
      sub: 'タスク',
      color: kpi.overdueCount > 0 ? '#E63329' : '#555',
      icon: kpi.overdueCount > 0 ? <WarningAmberIcon sx={{ fontSize: 16 }} /> : null,
      bar: kpi.total > 0 ? Math.round((kpi.overdueCount / kpi.total) * 100) : 0,
      barColor: '#E63329',
    },
  ];

  const statusItems = [
    { label: '未着手', count: kpi.todo,       color: '#888' },
    { label: '作業中', count: kpi.inprogress,  color: '#1A3A8A' },
    { label: 'レビュー', count: kpi.review,   color: '#E6A000' },
    { label: '完了',   count: kpi.done,        color: '#1A7A4A' },
  ];

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'stretch',
        gap: 0,
        borderBottom: `3px solid ${muiTheme.palette.text.primary}`,
        background: isDark ? '#1E1E1E' : '#F5F0E8',
        flexWrap: 'wrap',
      }}
    >
      {items.map((item, idx) => (
        <Tooltip key={idx} title={item.sub} arrow>
          <Box
            sx={{
              flex: '1 1 140px',
              borderRight: '2px solid #111',
              px: 2,
              py: 1.2,
              minWidth: 120,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.3 }}>
              {item.icon && <Box sx={{ color: item.color }}>{item.icon}</Box>}
              <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#555', letterSpacing: 1, textTransform: 'uppercase' }}>
                {item.label}
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '1.4rem', color: item.color, lineHeight: 1 }}>
              {item.value}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={item.bar}
              sx={{
                mt: 0.8,
                height: 6,
                borderRadius: 0,
                border: '1.5px solid #111',
                background: '#ddd',
                '& .MuiLinearProgress-bar': { background: item.barColor, borderRadius: 0 },
              }}
            />
          </Box>
        </Tooltip>
      ))}

      <Box
        sx={{
          flex: '2 1 260px',
          px: 2,
          py: 1.2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 0.5,
        }}
      >
        <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#555', letterSpacing: 1, textTransform: 'uppercase' }}>
          ステータス内訳 — 合計 {kpi.total} タスク
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {statusItems.map(s => (
            <Chip
              key={s.label}
              label={`${s.label} ${s.count}`}
              size="small"
              sx={{
                fontFamily: 'monospace',
                fontWeight: 700,
                fontSize: '0.72rem',
                border: `2px solid ${s.color}`,
                background: 'transparent',
                color: s.color,
                borderRadius: 0,
                height: 22,
              }}
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', height: 8, border: '1.5px solid #111', overflow: 'hidden', mt: 0.3 }}>
          {statusItems.map(s => (
            <Box
              key={s.label}
              sx={{
                flex: s.count,
                background: s.color,
                transition: 'flex 0.4s ease',
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default KpiBar;
