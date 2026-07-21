import { useState } from 'react';
import {
  Box, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Typography, IconButton, Tooltip,
  Collapse, Divider, useTheme, Badge,
} from '@mui/material';
import {
  Settings, Dashboard, Add, ChevronLeft, ChevronRight,
  ExpandMore, ExpandLess, Delete, Info, Notifications,
  AccountCircle, Tune,
} from '@mui/icons-material';
import { WrenchIcon } from '../../assets/icons/WrenchIcon';
import { COLORS } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';
import AddBoardModal from '../kanban/AddBoardModal';
import type { PageMode } from '../../types';

// ============================================================
// Sidebar — 左サイドバー（折りたたみ/展開を1 DOM構造で制御）
// open=false → width:48px、ラベルは opacity:0 + width:0 で非表示
// open=true  → width:220px、ラベルは opacity:1 で表示
// ジャンクを防ぐため DOM 構造を切り替えない
// ============================================================

const NAV_ITEMS: { icon: React.ReactNode; label: string; page: PageMode }[] = [
  { icon: <Dashboard sx={{ fontSize: 16 }} />,      label: 'ダッシュボード', page: 'dashboard'      },
  { icon: <Notifications sx={{ fontSize: 16 }} />,  label: '通知',          page: 'notifications'  },
  { icon: <AccountCircle sx={{ fontSize: 16 }} />,  label: 'プロフィール',  page: 'profile'        },
  { icon: <Tune sx={{ fontSize: 16 }} />,           label: '表示設定',      page: 'display'        },
  { icon: <Info sx={{ fontSize: 16 }} />,           label: 'ヘルプ',        page: 'help'           },
  { icon: <Settings sx={{ fontSize: 16 }} />,       label: 'システム設定',  page: 'settings'       },
];

export const Sidebar = () => {
  const { boards, activeBoardId, switchBoard, deleteBoard, uiPrefs, setUiPrefs, notifications } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const [open, setOpen]                     = useState(false);
  const [boardsExpanded, setBoardsExpanded] = useState(true);
  const [navExpanded, setNavExpanded]       = useState(true);
  const [addBoardOpen, setAddBoardOpen]     = useState(false);

  const activePage = uiPrefs.activePage ?? 'board';
  const unreadCount = notifications.filter(n => n.unread).length;

  const COLLAPSED_WIDTH = 48;
  const EXPANDED_WIDTH  = 220;

  // テーマ対応カラー（muiTheme.paletteから取得）
  const bg        = muiTheme.palette.background.paper;
  const border    = isDark ? muiTheme.palette.divider : muiTheme.palette.text.primary;
  const textMain  = muiTheme.palette.text.primary;
  const textSub   = muiTheme.palette.text.secondary;
  const sectionBg = muiTheme.palette.background.default;
  const hoverBg   = muiTheme.palette.action.hover;
  const activeBg  = muiTheme.palette.primary.main;
  const activeText = muiTheme.palette.primary.contrastText;
  const divColor  = muiTheme.palette.divider;

  // ラベル・テキストの表示制御（transition で滑らか）
  const labelSx = {
    overflow: 'hidden',
    whiteSpace: 'nowrap' as const,
    opacity: open ? 1 : 0,
    maxWidth: open ? 160 : 0,
    transition: 'opacity 0.18s ease, max-width 0.18s ease',
  };

  const handleNavClick = (page: PageMode) => {
    setUiPrefs({ activePage: page });
  };

  const handleBoardClick = (boardId: string) => {
    switchBoard(boardId);
    setUiPrefs({ activePage: 'board' });
  };

  return (
    <>
      <Box
        component="aside"
        sx={{
          width: open ? EXPANDED_WIDTH : COLLAPSED_WIDTH,
          minWidth: open ? EXPANDED_WIDTH : COLLAPSED_WIDTH,
          borderRight: `2.5px solid ${border}`,
          backgroundColor: bg,
          overflowY: open ? 'auto' : 'hidden',
          overflowX: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.2s ease, min-width 0.2s ease',
          flexShrink: 0,
        }}
      >
        {/* ===== ヘッダー（ロゴ + トグルボタン） ===== */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 40,
            px: 0.5,
            borderBottom: `2px solid ${border}`,
            backgroundColor: COLORS.black,
            flexShrink: 0,
          }}
        >
          {/* ロゴ（展開時のみ表示） */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, pl: open ? 1 : 0, overflow: 'hidden', flex: 1 }}>
            <WrenchIcon sx={{ fontSize: 12, color: COLORS.yellow, flexShrink: 0 }} />
            <Typography sx={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.62rem', fontWeight: 700,
              color: COLORS.yellow, letterSpacing: '0.1em',
              ...labelSx,
            }}>
              FACTFLOW
            </Typography>
          </Box>

          <Tooltip title={open ? 'サイドバーを閉じる' : 'サイドバーを開く'} placement="right">
            <IconButton
              size="small"
              onClick={() => setOpen(v => !v)}
              sx={{ color: COLORS.yellow, width: 28, height: 28, borderRadius: 0, flexShrink: 0, '&:hover': { background: 'rgba(255,214,0,0.15)' } }}
            >
              {open ? <ChevronLeft sx={{ fontSize: 18 }} /> : <ChevronRight sx={{ fontSize: 18 }} />}
            </IconButton>
          </Tooltip>
        </Box>

        {/* ===== ナビゲーションセクション ===== */}
        {/* セクションヘッダー（展開時のみ表示） */}
        <Box
          onClick={() => open && setNavExpanded(v => !v)}
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            px: open ? 2 : 0,
            height: open ? 'auto' : 0,
            py: open ? '7px' : 0,
            overflow: 'hidden',
            backgroundColor: sectionBg,
            borderBottom: open ? `1.5px solid ${border}` : 'none',
            borderTop: open ? `1.5px solid ${border}` : 'none',
            cursor: 'pointer',
            transition: 'height 0.18s ease, padding 0.18s ease',
            '&:hover': open ? { background: hoverBg } : {},
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, ...labelSx }}>
            <Settings sx={{ fontSize: 11, color: textMain, flexShrink: 0 }} />
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: textMain }}>
              ナビゲーション
            </Typography>
          </Box>
          {open && (navExpanded
            ? <ExpandLess sx={{ fontSize: 14, color: textMain }} />
            : <ExpandMore sx={{ fontSize: 14, color: textMain }} />)}
        </Box>

        {/* ナビゲーションアイテム */}
        <Collapse in={!open || navExpanded}>
          <List dense disablePadding>
            {NAV_ITEMS.map(item => {
              const isActive = activePage === item.page;
              const isNotif  = item.page === 'notifications' && unreadCount > 0;
              return (
                <ListItem key={item.label} disablePadding>
                  <Tooltip title={!open ? item.label : ''} placement="right">
                    <ListItemButton
                      selected={isActive}
                      onClick={() => handleNavClick(item.page)}
                      sx={{
                        py: '7px',
                        px: open ? 2 : 0,
                        justifyContent: open ? 'flex-start' : 'center',
                        borderBottom: `1px solid ${isDark ? '#333' : COLORS.gray}`,
                        borderLeft: isActive && open ? `4px solid ${border}` : '4px solid transparent',
                        backgroundColor: isActive ? activeBg : 'transparent',
                        '&.Mui-selected': { backgroundColor: activeBg, '&:hover': { backgroundColor: '#E6C200' } },
                        '&:hover': { backgroundColor: hoverBg },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: open ? 28 : 'auto', color: isActive ? activeText : textMain, justifyContent: 'center' }}>
                        {isNotif ? (
                          <Badge badgeContent={unreadCount} color="error" sx={{ '& .MuiBadge-badge': { fontSize: '0.55rem', minWidth: 14, height: 14, borderRadius: '50%' } }}>
                            {item.icon}
                          </Badge>
                        ) : item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        sx={labelSx}
                        slotProps={{ primary: { sx: { fontSize: '0.78rem', fontWeight: isActive ? 700 : 500, color: isActive ? activeText : textMain, fontFamily: 'monospace' } } }}
                      />
                    </ListItemButton>
                  </Tooltip>
                </ListItem>
              );
            })}
          </List>
        </Collapse>

        {open && <Divider sx={{ borderColor: border, borderWidth: '1.5px' }} />}

        {/* ===== ボード一覧セクション ===== */}
        {/* セクションヘッダー（展開時のみ） */}
        <Box
          onClick={() => open && setBoardsExpanded(v => !v)}
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            px: open ? 2 : 0,
            height: open ? 'auto' : 0,
            py: open ? '7px' : 0,
            overflow: 'hidden',
            backgroundColor: sectionBg,
            borderBottom: open ? `1.5px solid ${border}` : 'none',
            cursor: 'pointer',
            transition: 'height 0.18s ease, padding 0.18s ease',
            '&:hover': open ? { background: hoverBg } : {},
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, ...labelSx }}>
            <WrenchIcon sx={{ fontSize: 11, color: textMain, flexShrink: 0 }} />
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: textMain }}>
              ボード ({boards.length})
            </Typography>
          </Box>
          {open && (boardsExpanded
            ? <ExpandLess sx={{ fontSize: 14, color: textMain }} />
            : <ExpandMore sx={{ fontSize: 14, color: textMain }} />)}
        </Box>

        {/* ボードアイテム（折りたたみ時はアイコンのみ） */}
        <Collapse in={!open || boardsExpanded}>
          <List dense disablePadding>
            {boards.map(b => (
              <ListItem
                key={b.id}
                disablePadding
                secondaryAction={
                  open && boards.length > 1 ? (
                    <Tooltip title="ボードを削除">
                      <IconButton
                        size="small"
                        onClick={e => { e.stopPropagation(); deleteBoard(b.id); }}
                        sx={{ color: textSub, '&:hover': { color: COLORS.red } }}
                      >
                        <Delete sx={{ fontSize: 13 }} />
                      </IconButton>
                    </Tooltip>
                  ) : undefined
                }
              >
                <Tooltip title={!open ? b.name : ''} placement="right">
                  <ListItemButton
                    selected={b.id === activeBoardId && activePage === 'board'}
                    onClick={() => handleBoardClick(b.id)}
                    sx={{
                      py: '8px',
                      px: open ? 2 : 0,
                      pr: open && boards.length > 1 ? 5 : (open ? 2 : 0),
                      justifyContent: open ? 'flex-start' : 'center',
                      borderBottom: `1px solid ${isDark ? '#333' : COLORS.gray}`,
                      borderLeft: b.id === activeBoardId && activePage === 'board' && open ? `4px solid ${border}` : '4px solid transparent',
                      backgroundColor: b.id === activeBoardId && activePage === 'board' ? activeBg : 'transparent',
                      '&.Mui-selected': { backgroundColor: activeBg, '&:hover': { backgroundColor: '#E6C200' } },
                      '&:hover': { backgroundColor: hoverBg },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: open ? 20 : 'auto', justifyContent: 'center' }}>
                      {open ? (
                        <Box sx={{
                          width: 8, height: 8, borderRadius: '50%',
                          border: `2px solid ${border}`,
                          backgroundColor: b.id === activeBoardId && activePage === 'board' ? border : textSub,
                        }} />
                      ) : (
                        <Typography sx={{
                          fontFamily: 'monospace', fontSize: '0.6rem', fontWeight: 700,
                          color: b.id === activeBoardId && activePage === 'board' ? activeText : textMain,
                          background: b.id === activeBoardId && activePage === 'board' ? activeBg : 'transparent',
                          width: 28, height: 28,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          border: b.id === activeBoardId && activePage === 'board' ? `2px solid ${border}` : '2px solid transparent',
                        }}>
                          {b.name.slice(0, 2)}
                        </Typography>
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={b.name}
                      secondary={b.lineName}
                      sx={labelSx}
                      slotProps={{
                        primary: { sx: { fontSize: '0.78rem', fontWeight: b.id === activeBoardId && activePage === 'board' ? 700 : 500, color: b.id === activeBoardId && activePage === 'board' ? activeText : textMain, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                        secondary: { sx: { fontSize: '0.65rem', color: textSub, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                      }}
                    />
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            ))}
          </List>

          {/* 新規ボード追加 */}
          <Tooltip title={!open ? '新規ボード追加' : ''} placement="right">
            <Box
              onClick={() => { if (!open) setOpen(true); setAddBoardOpen(true); }}
              sx={{
                display: 'flex', alignItems: 'center',
                gap: open ? 1 : 0,
                px: open ? 2 : 0,
                py: '8px',
                justifyContent: open ? 'flex-start' : 'center',
                borderBottom: `1px solid ${isDark ? '#333' : COLORS.gray}`,
                borderLeft: '4px solid transparent',
                cursor: 'pointer',
                '&:hover': { backgroundColor: hoverBg, borderLeft: `4px solid ${divColor}` },
              }}
            >
              <Add sx={{ fontSize: 14, color: textSub, flexShrink: 0 }} />
              <Typography sx={{ fontSize: '0.75rem', color: textSub, fontFamily: 'monospace', fontWeight: 500, ...labelSx }}>
                新規ボードを追加
              </Typography>
            </Box>
          </Tooltip>
        </Collapse>
      </Box>

      <AddBoardModal open={addBoardOpen} onClose={() => setAddBoardOpen(false)} />
    </>
  );
};
