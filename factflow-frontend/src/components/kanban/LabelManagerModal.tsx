import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Button, IconButton, TextField, Typography, Tooltip,
} from '@mui/material';
import { Add, Delete, Edit, Check, Close } from '@mui/icons-material';
import { COLORS, BRUTALIST_BORDER, BRUTALIST_SHADOW } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';
import type { Label } from '../../types';

// ============================================================
// LabelManagerModal — ラベル管理モーダル（色+名前 CRUD）
// ============================================================

interface Props {
  open: boolean;
  onClose: () => void;
}

// プリセットカラーパレット
const PRESET_COLORS = [
  '#FFD600', '#E63329', '#1A7A4A', '#1A3A8A',
  '#FF6B35', '#9C27B0', '#00BCD4', '#795548',
  '#607D8B', '#E91E63', '#4CAF50', '#FF9800',
];

export const LabelManagerModal = ({ open, onClose }: Props) => {
  const { board, addLabel, updateLabel, deleteLabel } = useBoardStore();
  const labels = board.labels ?? [];

  const [newName,  setNewName]  = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [editId,   setEditId]   = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor,setEditColor]= useState('');

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    addLabel({ name, color: newColor });
    setNewName('');
    setNewColor(PRESET_COLORS[0]);
  };

  const startEdit = (lbl: Label) => {
    setEditId(lbl.id);
    setEditName(lbl.name);
    setEditColor(lbl.color);
  };

  const commitEdit = () => {
    if (!editId) return;
    const name = editName.trim();
    if (!name) return;
    updateLabel(editId, { name, color: editColor });
    setEditId(null);
  };

  const cancelEdit = () => setEditId(null);

  const ColorPicker = ({ value, onChange }: { value: string; onChange: (c: string) => void }) => (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px', mt: 0.5 }}>
      {PRESET_COLORS.map(c => (
        <Box
          key={c}
          onClick={() => onChange(c)}
          sx={{
            width: 20, height: 20,
            backgroundColor: c,
            border: value === c ? `2.5px solid ${COLORS.black}` : `1.5px solid ${COLORS.grayMid}`,
            cursor: 'pointer',
            boxShadow: value === c ? `2px 2px 0 ${COLORS.black}` : 'none',
            transition: 'none',
            '&:hover': { border: `2px solid ${COLORS.black}` },
          }}
        />
      ))}
    </Box>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 0,
            border: `3px solid ${COLORS.black}`,
            boxShadow: `8px 8px 0 ${COLORS.black}`,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          background: COLORS.black,
          color: COLORS.yellow,
          fontFamily: '"Space Mono", monospace',
          fontWeight: 900,
          fontSize: '0.9rem',
          letterSpacing: '0.08em',
          py: 1.5, px: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box component="span" sx={{ fontSize: '1rem' }}>🏷</Box>
          ラベル管理
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: COLORS.yellow, '&:hover': { backgroundColor: 'rgba(255,214,0,0.15)' } }}>
          <Close sx={{ fontSize: 16 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '20px !important', px: 2, pb: 1 }}>
        {/* ===== 新規ラベル追加 ===== */}
        <Box
          sx={{
            border: BRUTALIST_BORDER,
            p: 1.5,
            mb: 2,
            backgroundColor: '#FFFDE7',
          }}
        >
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', mb: 1, color: COLORS.black }}>
            + 新しいラベルを追加
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <Box sx={{ flex: 1 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="ラベル名（例：緊急対応・品質検査）"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAdd(); }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 0,
                    fontFamily: '"Space Mono", monospace',
                    fontSize: '0.8rem',
                  },
                }}
              />
              <ColorPicker value={newColor} onChange={setNewColor} />
            </Box>
            <Button
              onClick={handleAdd}
              disabled={!newName.trim()}
              startIcon={<Add sx={{ fontSize: 14 }} />}
              sx={{
                borderRadius: 0,
                border: BRUTALIST_BORDER,
                boxShadow: BRUTALIST_SHADOW,
                fontFamily: '"Space Mono", monospace',
                fontSize: '0.72rem',
                fontWeight: 700,
                backgroundColor: COLORS.yellow,
                color: COLORS.black,
                mt: 0.5,
                '&:hover': { backgroundColor: COLORS.yellowDark, transform: 'translate(2px,2px)', boxShadow: 'none' },
                '&:disabled': { opacity: 0.5, boxShadow: 'none', transform: 'none' },
                transition: 'none',
              }}
            >
              追加
            </Button>
          </Box>
        </Box>

        {/* ===== ラベル一覧 ===== */}
        {labels.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.78rem', color: COLORS.grayDark }}>
              ラベルがまだありません
            </Typography>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem', color: COLORS.grayMid, mt: 0.5 }}>
              上のフォームからラベルを追加してください
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {labels.map(lbl => (
              <Box
                key={lbl.id}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 1,
                  border: BRUTALIST_BORDER,
                  p: '6px 10px',
                  backgroundColor: COLORS.white,
                  '&:hover': { backgroundColor: COLORS.gray },
                }}
              >
                {editId === lbl.id ? (
                  /* 編集モード */
                  <>
                    <Box
                      sx={{
                        width: 24, height: 24, flexShrink: 0,
                        backgroundColor: editColor,
                        border: BRUTALIST_BORDER,
                      }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        size="small"
                        fullWidth
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') cancelEdit(); }}
                        autoFocus
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 0,
                            fontFamily: '"Space Mono", monospace',
                            fontSize: '0.78rem',
                          },
                        }}
                      />
                      <ColorPicker value={editColor} onChange={setEditColor} />
                    </Box>
                    <Tooltip title="保存（Enter）">
                      <IconButton size="small" onClick={commitEdit} sx={{ borderRadius: 0, border: `1.5px solid ${COLORS.green}`, color: COLORS.green, '&:hover': { backgroundColor: '#E8F5E9' }, transition: 'none' }}>
                        <Check sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="キャンセル（Esc）">
                      <IconButton size="small" onClick={cancelEdit} sx={{ borderRadius: 0, border: `1.5px solid ${COLORS.grayMid}`, color: COLORS.grayDark, '&:hover': { backgroundColor: COLORS.gray }, transition: 'none' }}>
                        <Close sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </>
                ) : (
                  /* 表示モード */
                  <>
                    <Box
                      sx={{
                        width: 24, height: 24, flexShrink: 0,
                        backgroundColor: lbl.color,
                        border: BRUTALIST_BORDER,
                      }}
                    />
                    <Typography
                      sx={{
                        flex: 1,
                        fontFamily: '"Space Mono", monospace',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: COLORS.black,
                      }}
                    >
                      {lbl.name}
                    </Typography>
                    {/* このラベルを使っているカード数 */}
                    <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', color: COLORS.grayDark, mr: 0.5 }}>
                      {board.cards.filter(c => c.labelIds.includes(lbl.id)).length}件
                    </Typography>
                    <Tooltip title="編集">
                      <IconButton size="small" onClick={() => startEdit(lbl)} sx={{ borderRadius: 0, border: `1.5px solid ${COLORS.black}`, color: COLORS.black, '&:hover': { backgroundColor: COLORS.yellow }, transition: 'none' }}>
                        <Edit sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="削除（カードからも除去されます）">
                      <IconButton size="small" onClick={() => deleteLabel(lbl.id)} sx={{ borderRadius: 0, border: `1.5px solid ${COLORS.red}`, color: COLORS.red, '&:hover': { backgroundColor: '#FFEBEE' }, transition: 'none' }}>
                        <Delete sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2, pb: 1.5, borderTop: BRUTALIST_BORDER }}>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', color: COLORS.grayDark, flex: 1 }}>
          {labels.length}件のラベル
        </Typography>
        <Button
          onClick={onClose}
          sx={{
            borderRadius: 0,
            fontFamily: '"Space Mono", monospace',
            fontSize: '0.78rem',
            border: BRUTALIST_BORDER,
            color: COLORS.black,
            '&:hover': { background: COLORS.yellow },
            transition: 'none',
          }}
        >
          閉じる
        </Button>
      </DialogActions>
    </Dialog>
  );
};
