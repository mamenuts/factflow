import { useState } from 'react';
import {
  AppBar, Box, Chip, Toolbar, Typography,
  IconButton, Badge, Tooltip, Avatar,
  Popover, List, ListItem, ListItemText, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  useTheme,
} from '@mui/material';
import {
  Notifications, NotificationsNone,
  PersonAdd,
} from '@mui/icons-material';
import { WrenchIcon } from '../../assets/icons/WrenchIcon';
import { COLORS } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';

// ============================================================
// Header — アプリヘッダー
// スパナロゴ + ボード情報 + 共有メンバー + 共有 + ヘルプ + 通知 + プロフィール
// ============================================================

// ダミー通知データ
const DUMMY_NOTIFICATIONS = [
  { id: 1, text: '#MFG-035 コンベア速度最適化 — 期限が近づいています', time: '10分前', unread: true },
  { id: 2, text: '#MFG-038 溶接ライン自動化 フェーズ2 — 山本 T. がコメントしました', time: '1時間前', unread: true },
  { id: 3, text: '#MFG-039 塗装ブース排気フィルター交換 — 完了しました', time: '3時間前', unread: false },
];

// ヘルプコンテンツ
const HELP_ITEMS = [
  { key: 'ダブルクリック', desc: 'カードの詳細ドロワーを開く' },
  { key: 'Ctrl + Z', desc: '操作を元に戻す（Undo）' },
  { key: 'Ctrl + Y', desc: '操作をやり直す（Redo）' },
  { key: 'Esc', desc: '全フィルターをリセット' },
  { key: 'D&D（カード）', desc: 'カードをカラム間・カラム内で移動' },
  { key: 'D&D（カラム）', desc: 'カラムヘッダーをドラッグして並び替え' },
  { key: 'カラムヘッダー ダブルクリック', desc: 'カラム名をインライン編集' },
];

export const Header = () => {
  const { board, users } = useBoardStore();
  const muiTheme = useTheme();
  const headerBg = muiTheme.palette.secondary.main;  // テーマの secondary.main = メインテキスト色
  const headerAccent = muiTheme.palette.primary.main; // アクセント色
  const me = users[0]; // ログインユーザー（田中 K.）

  // 共有メンバー（自分以外の最大4名をダミーで表示）
  const sharedMembers = users.slice(1, 5);

  const [notifAnchor, setNotifAnchor]   = useState<HTMLElement | null>(null);
  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
  const [shareOpen, setShareOpen]       = useState(false);
  const [helpOpen, setHelpOpen]         = useState(false);
  const [readAll, setReadAll]           = useState(false);

  const unreadCount = readAll ? 0 : DUMMY_NOTIFICATIONS.filter(n => n.unread).length;

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: headerBg,
        borderBottom: `3px solid ${headerAccent}`,
        boxShadow: 'none',
        zIndex: 1200,
      }}
    >
      <Toolbar
        sx={{
          minHeight: '52px !important',
          px: '20px !important',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {/* ロゴ */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WrenchIcon sx={{ color: headerAccent, fontSize: 20 }} />
          <Typography
            sx={{
              fontFamily: '"Space Mono", monospace',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: headerAccent,
              letterSpacing: '0.08em',
            }}
          >
            FACTFLOW
          </Typography>
          <Typography
            sx={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.75rem',
              color: muiTheme.palette.text.secondary,
              letterSpacing: '0.06em',
            }}
          >
            / KANBAN
          </Typography>
        </Box>

        {/* 右側: ボード情報 + 共有メンバー + 共有 + ヘルプ + 通知 + プロフィール */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* ボード情報 */}
          <Typography
            sx={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.7rem',
              color: COLORS.grayMid,
              letterSpacing: '0.04em',
            }}
          >
            {board.lineName}
          </Typography>
          <Chip
            label={board.sprint}
            size="small"
            sx={{
              backgroundColor: COLORS.yellow,
              color: COLORS.black,
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.65rem',
              fontWeight: 700,
              borderRadius: 0,
              border: `2px solid ${COLORS.yellow}`,
              height: 22,
              '& .MuiChip-label': { px: '8px' },
            }}
          />
          <Typography
            sx={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.65rem',
              color: COLORS.grayDark,
            }}
          >
            {new Date().toLocaleDateString('ja-JP')}
          </Typography>

          <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.15)', mx: 0.5 }} />

          {/* 共有メンバーアバター群（重ね表示） */}
          <Tooltip
            title={
              <Box>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>
                  共有メンバー ({sharedMembers.length + 1}名)
                </Typography>
                {[me, ...sharedMembers].map(u => (
                  <Typography key={u.id} sx={{ fontFamily: 'monospace', fontSize: '0.68rem' }}>
                    {u.name}{u.id === me.id ? '（あなた）' : ''}
                  </Typography>
                ))}
              </Box>
            }
          >
            <Box
              sx={{ display: 'flex', alignItems: 'center', cursor: 'default' }}
              onClick={() => setShareOpen(true)}
            >
              {[me, ...sharedMembers].map((u, i) => (
                <Avatar
                  key={u.id}
                  sx={{
                    width: 26, height: 26,
                    backgroundColor: u.color ?? COLORS.yellow,
                    color: u.id === 'u1' ? COLORS.black : COLORS.white,
                    fontFamily: '"Space Mono", monospace',
                    fontSize: '0.58rem',
                    fontWeight: 700,
                    borderRadius: 0,
                    border: `2px solid ${COLORS.black}`,
                    ml: i === 0 ? 0 : '-6px',
                    zIndex: sharedMembers.length + 1 - i,
                    cursor: 'pointer',
                    '&:hover': { zIndex: 99 },
                  }}
                >
                  {u.initials}
                </Avatar>
              ))}
            </Box>
          </Tooltip>

          {/* 共有ボタン */}
          <Tooltip title="共有設定">
            <Box
              onClick={() => setShareOpen(true)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                height: 28,
                border: `1.5px solid rgba(255,255,255,0.35)`,
                borderRadius: 0,
                cursor: 'pointer',
                '&:hover': { backgroundColor: 'rgba(255,214,0,0.1)', borderColor: COLORS.yellow },
              }}
            >
              <PersonAdd sx={{ fontSize: 14, color: COLORS.grayMid }} />
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', fontWeight: 700, color: COLORS.grayMid }}>
                共有
              </Typography>
            </Box>
          </Tooltip>

          {/* 通知ベル */}
          <Tooltip title="通知">
            <IconButton
              size="small"
              onClick={e => setNotifAnchor(e.currentTarget)}
              sx={{
                color: unreadCount > 0 ? COLORS.yellow : COLORS.grayMid,
                width: 30, height: 30,
                border: `1.5px solid ${unreadCount > 0 ? COLORS.yellow : 'rgba(255,255,255,0.2)'}`,
                borderRadius: 0,
                '&:hover': { backgroundColor: 'rgba(255,214,0,0.1)', borderColor: COLORS.yellow, color: COLORS.yellow },
              }}
            >
              <Badge
                badgeContent={unreadCount}
                sx={{
                  '& .MuiBadge-badge': {
                    backgroundColor: COLORS.red,
                    color: '#fff',
                    fontFamily: 'monospace',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    minWidth: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: `1.5px solid ${COLORS.black}`,
                  },
                }}
              >
                {unreadCount > 0
                  ? <Notifications sx={{ fontSize: 17 }} />
                  : <NotificationsNone sx={{ fontSize: 17 }} />
                }
              </Badge>
            </IconButton>
          </Tooltip>

          {/* プロフィールアイコン */}
          <Tooltip title={`${me.name} — プロフィール`}>
            <Box
              onClick={e => setProfileAnchor(e.currentTarget)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                height: 34,
                border: `1.5px solid rgba(255,255,255,0.2)`,
                borderRadius: 0,
                cursor: 'pointer',
                '&:hover': { backgroundColor: 'rgba(255,214,0,0.1)', borderColor: COLORS.yellow },
              }}
            >
              <Avatar
                sx={{
                  width: 22, height: 22,
                  backgroundColor: me.color ?? COLORS.yellow,
                  color: COLORS.black,
                  fontFamily: '"Space Mono", monospace',
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  borderRadius: 0,
                  border: `1.5px solid ${COLORS.yellow}`,
                }}
              >
                {me.initials}
              </Avatar>
              <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 700, color: COLORS.white, lineHeight: 1.2 }}>
                  {me.name}
                </Typography>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.58rem', color: COLORS.grayMid, lineHeight: 1.2 }}>
                  製造課 / 班長
                </Typography>
              </Box>
            </Box>
          </Tooltip>
        </Box>
      </Toolbar>

      {/* ===== 通知ポップオーバー ===== */}
      <Popover
        open={Boolean(notifAnchor)}
        anchorEl={notifAnchor}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 0,
              border: `2.5px solid ${COLORS.black}`,
              boxShadow: `4px 4px 0 ${COLORS.black}`,
              minWidth: 320,
              maxWidth: 360,
            },
          },
        }}
      >
        <Box sx={{ px: 2, py: 1, backgroundColor: COLORS.black, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: 1 }}>
            通知 {unreadCount > 0 && `(${unreadCount}件未読)`}
          </Typography>
          {unreadCount > 0 && (
            <Typography
              onClick={() => setReadAll(true)}
              sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: COLORS.grayMid, cursor: 'pointer', '&:hover': { color: COLORS.yellow } }}
            >
              すべて既読
            </Typography>
          )}
        </Box>
        <List dense disablePadding>
          {DUMMY_NOTIFICATIONS.map((n, i) => (
            <Box key={n.id}>
              <ListItem
                sx={{
                  px: 2, py: 1,
                  backgroundColor: (!readAll && n.unread) ? '#FFFDE7' : COLORS.white,
                  borderLeft: (!readAll && n.unread) ? `3px solid ${COLORS.yellow}` : '3px solid transparent',
                  '&:hover': { backgroundColor: COLORS.gray },
                }}
              >
                <ListItemText
                  primary={n.text}
                  secondary={n.time}
                  slotProps={{
                    primary: { sx: { fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: (!readAll && n.unread) ? 700 : 400, color: COLORS.black, lineHeight: 1.4 } },
                    secondary: { sx: { fontFamily: 'monospace', fontSize: '0.62rem', color: COLORS.grayDark } },
                  }}
                />
              </ListItem>
              {i < DUMMY_NOTIFICATIONS.length - 1 && <Divider sx={{ borderColor: COLORS.gray }} />}
            </Box>
          ))}
        </List>
      </Popover>

      {/* ===== プロフィールポップオーバー ===== */}
      <Popover
        open={Boolean(profileAnchor)}
        anchorEl={profileAnchor}
        onClose={() => setProfileAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 0,
              border: `2.5px solid ${COLORS.black}`,
              boxShadow: `4px 4px 0 ${COLORS.black}`,
              minWidth: 200,
            },
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5, backgroundColor: COLORS.black }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              sx={{
                width: 32, height: 32,
                backgroundColor: me.color ?? COLORS.yellow,
                color: COLORS.black,
                fontFamily: '"Space Mono", monospace',
                fontSize: '0.75rem',
                fontWeight: 700,
                borderRadius: 0,
                border: `2px solid ${COLORS.yellow}`,
              }}
            >
              {me.initials}
            </Avatar>
            <Box>
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem', color: COLORS.yellow }}>{me.name}</Typography>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: COLORS.grayMid }}>製造課 / 班長</Typography>
            </Box>
          </Box>
        </Box>
        <Divider sx={{ borderColor: COLORS.yellow, borderWidth: '1.5px' }} />
        {['プロフィール設定', '表示設定', 'ログアウト'].map((label, i) => (
          <Box
            key={label}
            sx={{
              px: 2, py: 1,
              cursor: 'pointer',
              borderBottom: i < 2 ? `1px solid ${COLORS.gray}` : 'none',
              '&:hover': { backgroundColor: COLORS.gray },
            }}
          >
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: i === 2 ? COLORS.red : COLORS.black, fontWeight: i === 2 ? 700 : 500 }}>
              {label}
            </Typography>
          </Box>
        ))}
      </Popover>

      {/* ===== 共有ダイアログ ===== */}
      <Dialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: 0,
              border: `3px solid ${COLORS.black}`,
              boxShadow: `6px 6px 0 ${COLORS.black}`,
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: '"Space Mono", monospace',
            fontWeight: 900,
            fontSize: '0.9rem',
            backgroundColor: COLORS.black,
            color: COLORS.yellow,
            py: 1.5, px: 2,
            display: 'flex', alignItems: 'center', gap: 1,
          }}
        >
          <Box component="span" sx={{ width: 10, height: 10, backgroundColor: COLORS.yellow, display: 'inline-block' }} />
          共有設定 — {board.name}
        </DialogTitle>
        <DialogContent sx={{ pt: '24px !important', pb: 1, px: 3 }}>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, mb: 1.5, color: COLORS.black }}>
            現在の共有メンバー ({sharedMembers.length + 1}名)
          </Typography>
          {[me, ...sharedMembers].map(u => (
            <Box
              key={u.id}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                py: 1, borderBottom: `1px solid ${COLORS.gray}`,
              }}
            >
              <Avatar
                sx={{
                  width: 30, height: 30,
                  backgroundColor: u.color ?? COLORS.yellow,
                  color: u.id === 'u1' ? COLORS.black : COLORS.white,
                  fontFamily: '"Space Mono", monospace',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  borderRadius: 0,
                  border: `2px solid ${COLORS.black}`,
                }}
              >
                {u.initials}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 700 }}>
                  {u.name}{u.id === me.id ? ' （あなた）' : ''}
                </Typography>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: COLORS.grayDark }}>
                  {u.id === me.id ? '管理者' : '編集者'}
                </Typography>
              </Box>
              {u.id !== me.id && (
                <Typography
                  sx={{
                    fontFamily: 'monospace', fontSize: '0.65rem',
                    color: COLORS.red, cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  削除
                </Typography>
              )}
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.5, borderTop: `2px solid ${COLORS.black}`, gap: 1 }}>
          <Button
            onClick={() => setShareOpen(false)}
            sx={{
              fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem',
              border: `2px solid ${COLORS.black}`, borderRadius: 0, color: COLORS.black,
              '&:hover': { backgroundColor: COLORS.gray },
            }}
          >
            閉じる
          </Button>
          <Button
            variant="contained"
            sx={{
              fontFamily: 'monospace', fontWeight: 900, fontSize: '0.8rem',
              backgroundColor: COLORS.yellow, color: COLORS.black,
              border: `2px solid ${COLORS.black}`, borderRadius: 0,
              boxShadow: `3px 3px 0 ${COLORS.black}`,
              '&:hover': { backgroundColor: COLORS.yellowDark },
            }}
          >
            メンバーを招待
          </Button>
        </DialogActions>
      </Dialog>

      {/* ===== ヘルプダイアログ ===== */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: 0,
              border: `3px solid ${COLORS.black}`,
              boxShadow: `6px 6px 0 ${COLORS.black}`,
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: '"Space Mono", monospace',
            fontWeight: 900,
            fontSize: '0.9rem',
            backgroundColor: COLORS.black,
            color: COLORS.yellow,
            py: 1.5, px: 2,
            display: 'flex', alignItems: 'center', gap: 1,
          }}
        >
          <Box component="span" sx={{ width: 10, height: 10, backgroundColor: COLORS.yellow, display: 'inline-block' }} />
          ヘルプ / ショートカット
        </DialogTitle>
        <DialogContent sx={{ pt: '24px !important', pb: 1, px: 3 }}>
          {HELP_ITEMS.map((item, i) => (
            <Box
              key={item.key}
              sx={{
                display: 'flex', alignItems: 'flex-start', gap: 2,
                py: 1,
                borderBottom: i < HELP_ITEMS.length - 1 ? `1px solid ${COLORS.gray}` : 'none',
              }}
            >
              <Box
                sx={{
                  minWidth: 140,
                  backgroundColor: COLORS.black,
                  color: COLORS.yellow,
                  fontFamily: '"Space Mono", monospace',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  px: 1, py: '3px',
                  letterSpacing: 0.5,
                  flexShrink: 0,
                }}
              >
                {item.key}
              </Box>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: COLORS.black, lineHeight: 1.5 }}>
                {item.desc}
              </Typography>
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.5, borderTop: `2px solid ${COLORS.black}` }}>
          <Button
            onClick={() => setHelpOpen(false)}
            sx={{
              fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem',
              border: `2px solid ${COLORS.black}`, borderRadius: 0, color: COLORS.black,
              '&:hover': { backgroundColor: COLORS.gray },
            }}
          >
            閉じる
          </Button>
        </DialogActions>
      </Dialog>
    </AppBar>
  );
};
