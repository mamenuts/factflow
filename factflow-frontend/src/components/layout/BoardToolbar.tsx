import React, { useRef, useState, useEffect } from 'react';
import {
  Box, IconButton, Tooltip, Typography, Divider, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  List, ListItem, ListItemText,
} from '@mui/material';
import { Undo, Redo, Keyboard, DarkMode, LightMode, Label, ViewModule, Tune, ContentCopy } from '@mui/icons-material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import ArchiveIcon from '@mui/icons-material/Archive';
import UnarchiveIcon from '@mui/icons-material/Unarchive';
import TableViewIcon from '@mui/icons-material/TableView';
import { COLORS, BRUTALIST_SHADOW_SM, COLOR_THEMES } from '../../styles/theme';
import type { ColorThemeId } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';
import { LabelManagerModal } from '../kanban/LabelManagerModal';
import { TemplateManagerModal } from '../kanban/TemplateManagerModal';
import { CustomFieldManagerModal } from '../kanban/CustomFieldManagerModal';

// ============================================================
// BoardToolbar — ボード上部ツールバー
// Undo/Redo + ダークモードトグル + ラベル管理 + エクスポート/インポート + アーカイブ
// ============================================================

export const BoardToolbar = () => {
  const { board, undo, redo, canUndo, canRedo, unarchiveCard, deleteCard, exportJson, importJson, exportCsv, duplicateBoard, uiPrefs, setUiPrefs, updateBoardMeta } = useBoardStore();
  const importRef = useRef<HTMLInputElement>(null);
  const [archiveOpen,          setArchiveOpen]          = useState(false);
  const [labelManagerOpen,     setLabelManagerOpen]     = useState(false);
  const [templateManagerOpen,  setTemplateManagerOpen]  = useState(false);
  const [customFieldOpen,      setCustomFieldOpen]      = useState(false);
  const darkMode = uiPrefs?.darkMode ?? false;
  const colorThemeId = (uiPrefs?.colorThemeId ?? 'factory-yellow') as ColorThemeId;
  const [editingName, setEditingName] = useState(false);
  const [editName, setEditName] = useState(board.name);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [editingName]);

  const commitNameEdit = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== board.name) updateBoardMeta(board.id, { name: trimmed });
    else setEditName(board.name);
    setEditingName(false);
  };

  const archivedCards = board.cards.filter(c => c.archived);

  const handleExport = () => exportJson();
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importJson(file).catch(() => alert('インポートに失敗しました。'));
    e.target.value = '';
  };

  const shortcutList = [
    { key: 'Ctrl/⌘ + Z',       desc: 'Undo（元に戻す）' },
    { key: 'Ctrl/⌘ + Y',       desc: 'Redo（やり直し）' },
    { key: 'Ctrl/⌘ + Shift+Z', desc: 'Redo（Mac）' },
    { key: 'Esc',               desc: 'フィルターリセット' },
    { key: 'ダブルクリック',     desc: 'カード詳細を開く' },
  ];

  const shortcutTooltip = (
    <Box sx={{ p: 0.5 }}>
      <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.72rem', mb: 0.5, letterSpacing: 1 }}>
        キーボードショートカット
      </Typography>
      {shortcutList.map(s => (
        <Box key={s.key} sx={{ display: 'flex', gap: 1.5, mb: 0.3 }}>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: '#FFD600', minWidth: 130 }}>{s.key}</Typography>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem' }}>{s.desc}</Typography>
        </Box>
      ))}
    </Box>
  );

  const iconBtnSx = (disabled = false) => ({
    width: 30, height: 30,
    border: `2px solid ${disabled ? COLORS.grayMid : COLORS.black}`,
    borderRadius: 0,
    color: disabled ? COLORS.grayMid : COLORS.black,
    backgroundColor: COLORS.white,
    boxShadow: disabled ? 'none' : BRUTALIST_SHADOW_SM,
    transition: 'none',
    '&:hover': disabled ? {} : {
      backgroundColor: COLORS.yellow,
      transform: 'translate(2px,2px)',
      boxShadow: 'none',
    },
  });

  return (
    <>
      <Box
        sx={{
          backgroundColor: COLORS.yellow,
          borderBottom: `2.5px solid ${COLORS.black}`,
          px: '20px',
          height: 48,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexShrink: 0,
        }}
      >
        {editingName ? (
          <TextField
            inputRef={nameInputRef}
            value={editName}
            onChange={e => setEditName(e.target.value)}
            onBlur={commitNameEdit}
            onKeyDown={e => {
              if (e.key === 'Enter') commitNameEdit();
              if (e.key === 'Escape') { setEditName(board.name); setEditingName(false); }
            }}
            variant="standard"
            sx={{
              flex: 1,
              '& .MuiInputBase-input': {
                fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.01em',
                color: COLORS.black, fontFamily: 'inherit',
                borderBottom: `2px solid ${COLORS.black}`,
                padding: '0 2px',
              },
              '& .MuiInput-underline:before': { borderBottom: 'none' },
              '& .MuiInput-underline:after': { borderBottom: 'none' },
            }}
          />
        ) : (
          <Tooltip title="クリックでボード名を編集">
            <Typography
              onClick={() => { setEditName(board.name); setEditingName(true); }}
              sx={{
                fontSize: '1.1rem',
                fontWeight: 800,
                letterSpacing: '-0.01em',
                flex: 1,
                color: COLORS.black,
                cursor: 'text',
                '&:hover': { textDecoration: 'underline', textDecorationStyle: 'dashed' },
              }}
            >
              {board.name}
            </Typography>
          </Tooltip>
        )}

        {/* Undo / Redo */}
        <Tooltip title={canUndo ? 'Undo（Ctrl+Z）' : 'これ以上戻れません'}>
          <span>
            <IconButton size="small" onClick={undo} disabled={!canUndo} sx={iconBtnSx(!canUndo)}>
              <Undo sx={{ fontSize: 16 }} />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title={canRedo ? 'Redo（Ctrl+Y）' : 'これ以上進めません'}>
          <span>
            <IconButton size="small" onClick={redo} disabled={!canRedo} sx={iconBtnSx(!canRedo)}>
              <Redo sx={{ fontSize: 16 }} />
            </IconButton>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(0,0,0,0.2)', mx: 0.5 }} />

        {/* ダークモードトグル */}
        <Tooltip title={darkMode ? 'ライトモードに切替' : 'ダークモードに切替'}>
          <IconButton
            size="small"
            onClick={() => {
              // 現在のテーマの明暗を反転させた対応テーマに切り替える
              const currentTheme = COLOR_THEMES.find(t => t.id === colorThemeId);
              const targetDark = currentTheme ? !currentTheme.dark : !darkMode;
              // 反転後の明暗に合う最初のテーマを探す（現在と同じIDは除く）
              const nextTheme = COLOR_THEMES.find(t => t.dark === targetDark);
              setUiPrefs({
                darkMode: targetDark,
                colorThemeId: nextTheme?.id ?? (targetDark ? 'factory-yellow' : 'clean-white'),
              });
            }}
            sx={{
              ...iconBtnSx(),
              backgroundColor: darkMode ? COLORS.black : COLORS.white,
              color: darkMode ? COLORS.yellow : COLORS.black,
              '&:hover': {
                backgroundColor: darkMode ? '#333' : COLORS.yellow,
                transform: 'translate(2px,2px)',
                boxShadow: 'none',
              },
            }}
          >
            {darkMode ? <LightMode sx={{ fontSize: 16 }} /> : <DarkMode sx={{ fontSize: 16 }} />}
          </IconButton>
        </Tooltip>

        {/* ラベル管理 */}
        <Tooltip title="ラベル管理">
          <IconButton size="small" onClick={() => setLabelManagerOpen(true)} sx={iconBtnSx()}>
            <Label sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        {/* テンプレート管理 */}
        <Tooltip title="カードテンプレート">
          <IconButton size="small" onClick={() => setTemplateManagerOpen(true)} sx={iconBtnSx()}>
            <ViewModule sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        {/* カスタムフィールド */}
        <Tooltip title="カスタムフィールド">
          <IconButton size="small" onClick={() => setCustomFieldOpen(true)} sx={iconBtnSx()}>
            <Tune sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(0,0,0,0.2)', mx: 0.5 }} />

        {/* アーカイブ一覧 */}
        <Tooltip title={`アーカイブ済み (${archivedCards.length}件)`}>
          <span>
            <IconButton
              size="small"
              onClick={() => setArchiveOpen(true)}
              disabled={archivedCards.length === 0}
              sx={iconBtnSx(archivedCards.length === 0)}
            >
              <ArchiveIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(0,0,0,0.2)', mx: 0.5 }} />

        {/* CSVエクスポート */}
        <Tooltip title="ボードをCSVでエクスポート">
          <IconButton size="small" onClick={() => exportCsv()} sx={iconBtnSx()}>
            <TableViewIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        {/* JSONエクスポート */}
        <Tooltip title="ボードをJSONでエクスポート">
          <IconButton size="small" onClick={handleExport} sx={iconBtnSx()}>
            <FileDownloadIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        {/* JSONインポート */}
        <Tooltip title="JSONからボードをインポート">
          <IconButton size="small" onClick={() => importRef.current?.click()} sx={iconBtnSx()}>
            <FileUploadIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <input ref={importRef} type="file" accept=".json" hidden onChange={handleImport} />

        {/* ボード複製 */}
        <Tooltip title="このボードを複製">
          <IconButton size="small" onClick={() => duplicateBoard(board.id)} sx={iconBtnSx()}>
            <ContentCopy sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(0,0,0,0.2)', mx: 0.5 }} />

        {/* キーボードショートカット一覧 */}
        <Tooltip title={shortcutTooltip} placement="bottom-end" arrow>
          <IconButton
            size="small"
            sx={{
              width: 30, height: 30,
              border: `2px solid ${COLORS.black}`,
              borderRadius: 0,
              color: COLORS.black,
              backgroundColor: COLORS.white,
              boxShadow: BRUTALIST_SHADOW_SM,
              transition: 'none',
              '&:hover': { backgroundColor: COLORS.gray, transform: 'translate(2px,2px)', boxShadow: 'none' },
            }}
          >
            <Keyboard sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* ===== アーカイブ一覧ダイアログ ===== */}
      <Dialog
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 0, border: '3px solid #111', boxShadow: '6px 6px 0 #111' } } }}
      >
        <DialogTitle
          sx={{
            background: '#111', color: '#FFD600',
            fontFamily: 'monospace', fontWeight: 900, fontSize: '0.9rem', letterSpacing: 1,
            py: 1.5, px: 2,
          }}
        >
          アーカイブ済みタスク ({archivedCards.length}件)
        </DialogTitle>
        <DialogContent sx={{ pt: '16px !important', px: 2, pb: 1 }}>
          {archivedCards.length === 0 ? (
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#888', py: 2, textAlign: 'center' }}>
              アーカイブされたタスクはありません
            </Typography>
          ) : (
            <List disablePadding>
              {archivedCards.map(card => (
                <ListItem
                  key={card.id}
                  disablePadding
                  sx={{
                    border: '1.5px solid #ddd', mb: 0.5, px: 1.5, py: 0.8,
                    display: 'flex', alignItems: 'center', gap: 1,
                    background: '#fafafa',
                    '&:hover': { background: '#FFFDE7', borderColor: '#111' },
                  }}
                >
                  <ListItemText
                    primary={card.title}
                    secondary={card.taskId}
                    slotProps={{
                      primary: { sx: { fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem' } },
                      secondary: { sx: { fontFamily: 'monospace', fontSize: '0.7rem', color: '#888' } },
                    }}
                  />
                  <Tooltip title="ボードに戻す">
                    <IconButton
                      size="small"
                      onClick={() => unarchiveCard(card.id)}
                      sx={{ border: '1.5px solid #1A7A4A', borderRadius: 0, color: '#1A7A4A', '&:hover': { background: '#E8F5E9' }, transition: 'none' }}
                    >
                      <UnarchiveIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="完全に削除">
                    <IconButton
                      size="small"
                      onClick={() => deleteCard(card.id)}
                      sx={{ border: '1.5px solid #E63329', borderRadius: 0, color: '#E63329', '&:hover': { background: '#FFEBEE' }, transition: 'none' }}
                    >
                      <FileDownloadIcon sx={{ fontSize: 16, transform: 'rotate(180deg)' }} />
                    </IconButton>
                  </Tooltip>
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button
            onClick={() => setArchiveOpen(false)}
            sx={{ borderRadius: 0, fontFamily: 'monospace', fontSize: '0.78rem', border: '2px solid #111', color: '#111', '&:hover': { background: '#FFD600' }, transition: 'none' }}
          >
            閉じる
          </Button>
        </DialogActions>
      </Dialog>

      {/* ===== ラベル管理モーダル ===== */}
      <LabelManagerModal open={labelManagerOpen} onClose={() => setLabelManagerOpen(false)} />

      {/* ===== テンプレート管理モーダル ===== */}
      <TemplateManagerModal open={templateManagerOpen} onClose={() => setTemplateManagerOpen(false)} />

      {/* ===== カスタムフィールド管理モーダル ===== */}
      <CustomFieldManagerModal open={customFieldOpen} onClose={() => setCustomFieldOpen(false)} />
    </>
  );
};
