import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Typography, Button, TextField, IconButton,
  Select, MenuItem, FormControl, InputLabel,
  Switch, FormControlLabel, Chip, useTheme, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import { useBoardStore } from '../../store/boardStore';
import { COLORS } from '../../styles/theme';
import type { CustomFieldType } from '../../types';

// ============================================================
// CustomFieldManagerModal — カスタムフィールド管理
// ============================================================

interface Props {
  open: boolean;
  onClose: () => void;
}

const FIELD_TYPE_LABELS: Record<CustomFieldType, string> = {
  text: 'テキスト',
  number: '数値',
  select: '選択肢',
  checkbox: 'チェックボックス',
  date: '日付',
};

const FIELD_TYPE_ICONS: Record<CustomFieldType, string> = {
  text: 'T',
  number: '#',
  select: '▼',
  checkbox: '☑',
  date: '📅',
};

export const CustomFieldManagerModal: React.FC<Props> = ({ open, onClose }) => {
  const { board, addCustomField, updateCustomField, deleteCustomField } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<{
    name: string;
    type: CustomFieldType;
    options: string;
    showOnCard: boolean;
  }>({ name: '', type: 'text', options: '', showOnCard: false });

  const bg = isDark ? '#1A1A1A' : COLORS.bg;
  const cardBg = isDark ? '#222' : COLORS.white;
  const textColor = isDark ? '#EEE' : COLORS.black;
  const borderColor = isDark ? '#444' : COLORS.black;
  const grayBg = isDark ? '#2A2A2A' : COLORS.gray;

  const customFields = board.customFields ?? [];

  const handleCreate = () => {
    if (!draft.name.trim()) return;
    const options = draft.type === 'select'
      ? draft.options.split('\n').map(s => s.trim()).filter(Boolean)
      : undefined;
    addCustomField({
      name: draft.name.trim(),
      type: draft.type,
      options,
      showOnCard: draft.showOnCard,
    });
    setDraft({ name: '', type: 'text', options: '', showOnCard: false });
    setCreating(false);
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0,
      background: cardBg, color: textColor,
      '& fieldset': { borderColor, borderWidth: 1.5 },
      '&:hover fieldset': { borderColor: textColor },
    },
    '& .MuiInputLabel-root': { fontFamily: 'monospace', fontSize: '0.8rem', color: isDark ? '#888' : '#555' },
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: {
        sx: {
          borderRadius: 0,
          border: `3px solid ${textColor}`,
          boxShadow: `8px 8px 0px ${textColor}`,
          background: bg,
        },
      } }}
    >
      <DialogTitle sx={{
        fontFamily: '"Space Mono", monospace', fontWeight: 900,
        fontSize: '1rem', letterSpacing: 2,
        borderBottom: `2px solid ${textColor}`,
        background: isDark ? '#222' : COLORS.yellow,
        color: textColor, display: 'flex', alignItems: 'center',
        pr: 1,
      }}>
        ⚙️ カスタムフィールド
        <Box sx={{ flex: 1 }} />
        <IconButton size="small" onClick={onClose} sx={{ color: textColor }}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2, background: bg }}>
        {/* 既存フィールド一覧 */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1, color: textColor }}>
            フィールド一覧 ({customFields.length})
          </Typography>
          <Button
            size="small"
            startIcon={<AddIcon sx={{ fontSize: 14 }} />}
            onClick={() => setCreating(v => !v)}
            sx={{
              border: `2px solid ${textColor}`, borderRadius: 0,
              fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 700,
              color: textColor, background: isDark ? '#333' : COLORS.yellow,
              transition: 'none',
              '&:hover': { background: isDark ? '#444' : COLORS.yellowDark },
            }}
          >
            追加
          </Button>
        </Box>

        {customFields.length === 0 && !creating && (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '1.5rem' }}>⚙️</Typography>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: isDark ? '#666' : COLORS.grayDark, mt: 1 }}>
              カスタムフィールドがありません
            </Typography>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: isDark ? '#555' : COLORS.grayMid }}>
              「追加」から独自フィールドを作成してください
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: creating ? 2 : 0 }}>
          {customFields.map(field => (
            <Box key={field.id} sx={{
              display: 'flex', alignItems: 'center', gap: 1,
              border: `1.5px solid ${borderColor}`,
              background: cardBg, px: 1.5, py: 1,
            }}>
              {/* タイプバッジ */}
              <Box sx={{
                width: 24, height: 24, flexShrink: 0,
                background: isDark ? '#333' : COLORS.yellow,
                border: `1.5px solid ${borderColor}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 700, color: textColor,
              }}>
                {FIELD_TYPE_ICONS[field.type]}
              </Box>

              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.78rem', color: textColor }}>
                  {field.name}
                </Typography>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: isDark ? '#666' : COLORS.grayDark }}>
                  {FIELD_TYPE_LABELS[field.type]}
                  {field.options && ` (${field.options.length}択)`}
                </Typography>
              </Box>

              {/* カード表示トグル */}
              <Tooltip title="カード上に表示">
                <Chip
                  label="カード表示"
                  size="small"
                  onClick={() => updateCustomField(field.id, { showOnCard: !field.showOnCard })}
                  sx={{
                    height: 18, fontSize: '0.6rem', fontWeight: 700,
                    borderRadius: 0,
                    border: `1.5px solid ${field.showOnCard ? textColor : borderColor}`,
                    background: field.showOnCard ? (isDark ? '#333' : COLORS.yellow) : 'transparent',
                    color: field.showOnCard ? textColor : (isDark ? '#666' : COLORS.grayDark),
                    cursor: 'pointer',
                    '& .MuiChip-label': { px: '5px' },
                  }}
                />
              </Tooltip>

              <Tooltip title="削除">
                <IconButton
                  size="small"
                  onClick={() => deleteCustomField(field.id)}
                  sx={{ color: isDark ? '#666' : COLORS.grayMid, '&:hover': { color: COLORS.red }, p: 0.3 }}
                >
                  <DeleteIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            </Box>
          ))}
        </Box>

        {/* 新規作成フォーム */}
        {creating && (
          <Box sx={{
            border: `2px solid ${textColor}`,
            background: isDark ? '#1E1E1E' : COLORS.bgAlt,
            p: 2,
          }}>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.72rem', letterSpacing: 1, color: textColor, mb: 1.5 }}>
              新規フィールド
            </Typography>

            <TextField
              label="フィールド名 *"
              value={draft.name}
              onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
              size="small" fullWidth sx={{ ...inputSx, mb: 1.5 }}
            />

            <FormControl size="small" fullWidth sx={{ mb: 1.5 }}>
              <InputLabel sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: isDark ? '#888' : '#555' }}>タイプ</InputLabel>
              <Select
                value={draft.type}
                label="タイプ"
                onChange={e => setDraft(d => ({ ...d, type: e.target.value as CustomFieldType }))}
                sx={{
                  fontFamily: 'monospace', fontSize: '0.8rem', borderRadius: 0,
                  background: cardBg, color: textColor,
                  '& .MuiOutlinedInput-notchedOutline': { borderColor, borderWidth: 1.5, borderRadius: 0 },
                  '& .MuiSelect-icon': { color: textColor },
                }}
              >
                {(Object.keys(FIELD_TYPE_LABELS) as CustomFieldType[]).map(t => (
                  <MenuItem key={t} value={t} sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                    {FIELD_TYPE_ICONS[t]} {FIELD_TYPE_LABELS[t]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {draft.type === 'select' && (
              <TextField
                label="選択肢（1行1項目）"
                value={draft.options}
                onChange={e => setDraft(d => ({ ...d, options: e.target.value }))}
                size="small" fullWidth multiline rows={3} sx={{ ...inputSx, mb: 1.5 }}
                placeholder={"未対応\n対応中\n完了"}
              />
            )}

            <FormControlLabel
              control={
                <Switch
                  checked={draft.showOnCard}
                  onChange={e => setDraft(d => ({ ...d, showOnCard: e.target.checked }))}
                  size="small"
                  sx={{ '& .MuiSwitch-thumb': { borderRadius: 0 }, '& .MuiSwitch-track': { borderRadius: 0 } }}
                />
              }
              label={<Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: textColor }}>カード上に表示</Typography>}
              sx={{ mb: 1.5 }}
            />

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                onClick={handleCreate}
                disabled={!draft.name.trim()}
                sx={{
                  border: `2px solid ${textColor}`, borderRadius: 0,
                  fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700,
                  color: textColor, background: isDark ? '#333' : COLORS.yellow,
                  transition: 'none', px: 2,
                  '&:hover': { background: isDark ? '#444' : COLORS.yellowDark },
                  '&:disabled': { opacity: 0.4 },
                }}
              >
                作成
              </Button>
              <Button
                onClick={() => setCreating(false)}
                sx={{
                  border: `2px solid ${borderColor}`, borderRadius: 0,
                  fontFamily: 'monospace', fontSize: '0.75rem',
                  color: isDark ? '#888' : COLORS.grayDark,
                  transition: 'none',
                  '&:hover': { background: grayBg },
                }}
              >
                キャンセル
              </Button>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ borderTop: `2px solid ${borderColor}`, background: isDark ? '#222' : COLORS.gray, px: 2, py: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            border: `2px solid ${borderColor}`, borderRadius: 0,
            fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700,
            color: textColor, transition: 'none',
            '&:hover': { background: grayBg },
          }}
        >
          閉じる
        </Button>
      </DialogActions>
    </Dialog>
  );
};
