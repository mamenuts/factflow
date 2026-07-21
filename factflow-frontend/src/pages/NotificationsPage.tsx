import { useState } from 'react';
import {
  Box, Typography, IconButton, Tooltip, Chip, Divider,
  useTheme,
} from '@mui/material';
import {
  NotificationsActive, CheckCircleOutlined,
  Schedule, ChatBubbleOutlined, TaskAlt, MoveDown, AlternateEmail,
} from '@mui/icons-material';
import { useBoardStore } from '../store/boardStore';
import { COLORS } from '../styles/theme';
import type { NotificationEntry } from '../types';

// ============================================================
// NotificationsPage — 通知一覧画面
// ============================================================

const TYPE_CONFIG: Record<NotificationEntry['type'], { icon: React.ReactNode; label: string; color: string }> = {
  due:     { icon: <Schedule sx={{ fontSize: 14 }} />,            label: '期限',     color: '#FF6F00' },
  comment: { icon: <ChatBubbleOutlined sx={{ fontSize: 14 }} />,   label: 'コメント', color: '#1A3A8A' },
  done:    { icon: <TaskAlt sx={{ fontSize: 14 }} />,             label: '完了',     color: '#1A7A4A' },
  moved:   { icon: <MoveDown sx={{ fontSize: 14 }} />,            label: '移動',     color: '#7B1FA2' },
  mention: { icon: <AlternateEmail sx={{ fontSize: 14 }} />,      label: 'メンション', color: '#E63329' },
};

type FilterType = 'all' | NotificationEntry['type'];

export const NotificationsPage = () => {
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';
  const { notifications, markNotificationRead, markAllNotificationsRead } = useBoardStore();
  const [filter, setFilter] = useState<FilterType>('all');

  const unreadCount = notifications.filter(n => n.unread).length;
  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.type === filter);

  const bg        = isDark ? '#1A1A1A' : COLORS.bg;
  const cardBg    = isDark ? '#2A2A2A' : COLORS.white;
  const border    = isDark ? '#EEEEEE' : COLORS.black;
  const textMain  = isDark ? '#EEEEEE' : COLORS.black;
  const textSub   = isDark ? '#888888' : COLORS.grayDark;
  const hoverBg   = isDark ? '#333333' : COLORS.gray;

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', backgroundColor: bg, p: 3 }}>
      {/* ヘッダー */}
      <Box sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        mb: 3, pb: 2, borderBottom: `3px solid ${border}`,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            width: 36, height: 36, backgroundColor: COLORS.yellow,
            border: `2.5px solid ${border}`, boxShadow: `3px 3px 0 ${border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <NotificationsActive sx={{ fontSize: 20, color: COLORS.black }} />
          </Box>
          <Box>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.1rem', color: textMain, letterSpacing: '0.05em' }}>
              通知
            </Typography>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub }}>
              {unreadCount > 0 ? `${unreadCount}件の未読通知があります` : 'すべて既読です'}
            </Typography>
          </Box>
        </Box>
        {unreadCount > 0 && (
          <Tooltip title="すべて既読にする">
            <IconButton
              onClick={markAllNotificationsRead}
              sx={{
                border: `2px solid ${border}`, borderRadius: 0,
                color: textMain, fontSize: '0.75rem',
                fontFamily: 'monospace', fontWeight: 700,
                px: 1.5, py: 0.5,
                '&:hover': { backgroundColor: COLORS.yellow, color: COLORS.black },
              }}
            >
              <CheckCircleOutlined sx={{ fontSize: 16, mr: 0.5 }} />
              すべて既読
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* フィルターチップ */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        {(['all', 'due', 'comment', 'done', 'moved', 'mention'] as FilterType[]).map(t => {
          const cfg = t === 'all' ? null : TYPE_CONFIG[t as NotificationEntry['type']];
          const isActive = filter === t;
          return (
            <Chip
              key={t}
              label={t === 'all' ? 'すべて' : cfg?.label}
              icon={cfg ? <Box sx={{ color: 'inherit !important' }}>{cfg.icon}</Box> : undefined}
              onClick={() => setFilter(t)}
              sx={{
                fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem',
                borderRadius: 0, border: `2px solid ${border}`,
                backgroundColor: isActive ? COLORS.yellow : cardBg,
                color: isActive ? COLORS.black : textMain,
                boxShadow: isActive ? `2px 2px 0 ${border}` : 'none',
                '&:hover': { backgroundColor: isActive ? COLORS.yellow : hoverBg },
                '& .MuiChip-icon': { color: isActive ? COLORS.black : textMain },
              }}
            />
          );
        })}
      </Box>

      {/* 通知リスト */}
      <Box sx={{
        border: `2.5px solid ${border}`,
        boxShadow: `4px 4px 0 ${border}`,
        backgroundColor: cardBg,
        overflow: 'hidden',
      }}>
        {filtered.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.85rem', color: textSub }}>
              通知はありません
            </Typography>
          </Box>
        ) : (
          filtered.map((n, i) => {
            const cfg = TYPE_CONFIG[n.type];
            return (
              <Box key={n.id}>
                <Box
                  onClick={() => n.unread && markNotificationRead(n.id)}
                  sx={{
                    display: 'flex', alignItems: 'flex-start', gap: 2,
                    px: 2.5, py: 1.5,
                    backgroundColor: n.unread ? (isDark ? '#2D2A1A' : '#FFFDE7') : 'transparent',
                    borderLeft: n.unread ? `4px solid ${COLORS.yellow}` : '4px solid transparent',
                    cursor: n.unread ? 'pointer' : 'default',
                    transition: 'background-color 0.15s',
                    '&:hover': { backgroundColor: n.unread ? (isDark ? '#333320' : '#FFF9C4') : hoverBg },
                  }}
                >
                  {/* タイプアイコン */}
                  <Box sx={{
                    mt: 0.25, width: 28, height: 28, flexShrink: 0,
                    backgroundColor: cfg.color, border: `2px solid ${border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff',
                  }}>
                    {cfg.icon}
                  </Box>

                  {/* テキスト */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{
                      fontFamily: 'monospace', fontSize: '0.8rem',
                      fontWeight: n.unread ? 700 : 400,
                      color: textMain, lineHeight: 1.5,
                    }}>
                      {n.text}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <Chip
                        label={cfg.label}
                        size="small"
                        sx={{
                          fontFamily: 'monospace', fontSize: '0.6rem', fontWeight: 700,
                          borderRadius: 0, height: 18,
                          backgroundColor: cfg.color, color: '#fff',
                          border: 'none',
                        }}
                      />
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: textSub }}>
                        {n.time}
                      </Typography>
                      {n.unread && (
                        <Box sx={{
                          width: 6, height: 6, borderRadius: '50%',
                          backgroundColor: COLORS.yellow, border: `1px solid ${border}`,
                        }} />
                      )}
                    </Box>
                  </Box>

                  {/* 既読ボタン */}
                  {n.unread && (
                    <Tooltip title="既読にする">
                      <IconButton
                        size="small"
                        onClick={e => { e.stopPropagation(); markNotificationRead(n.id); }}
                        sx={{ color: textSub, '&:hover': { color: COLORS.green } }}
                      >
                        <CheckCircleOutlined sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
                {i < filtered.length - 1 && <Divider sx={{ borderColor: isDark ? '#333' : COLORS.gray }} />}
              </Box>
            );
          })
        )}
      </Box>
    </Box>
  );
};
