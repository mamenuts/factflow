import { useState } from 'react';
import {
  Box, Button, Dialog, DialogContent, DialogTitle,
  FormControl, InputLabel, MenuItem, Select, TextField,
  Typography, IconButton, Divider,
} from '@mui/material';
import { Close, ViewColumn } from '@mui/icons-material';
import { COLORS, BRUTALIST_BORDER, BRUTALIST_SHADOW } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';
import type { ColumnStatus } from '../../types';

// ============================================================
// AddColumnModal — カラム追加モーダル
// ============================================================

interface Props {
  open: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: ColumnStatus; label: string; desc: string; color: string }[] = [
  { value: 'todo',       label: '未着手 (BACKLOG)',    desc: '作業前のタスクを管理',       color: COLORS.gray },
  { value: 'inprogress', label: '作業中 (IN PROGRESS)', desc: '現在進行中のタスク',          color: '#FFF8E0' },
  { value: 'review',     label: '検査・レビュー (REVIEW)', desc: '確認・承認待ちのタスク',   color: '#FFF0E6' },
  { value: 'done',       label: '完了 (DONE)',          desc: '完了済みのタスク',            color: '#E6F4EC' },
];

const PRESET_COLORS = [
  '#FFD600', '#E63329', '#1A7A4A', '#1A3A8A',
  '#FF6B00', '#9C27B0', '#00BCD4', '#607D8B',
];

export const AddColumnModal = ({ open, onClose }: Props) => {
  const { addColumn } = useBoardStore();

  const [title,    setTitle]    = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [status,   setStatus]   = useState<ColumnStatus>('todo');
  const [wipLimit, setWipLimit] = useState<number>(0);
  const [color,    setColor]    = useState<string>('');

  const handleSubmit = () => {
    if (!title.trim()) return;
    addColumn({
      title: title.trim(),
      subtitle: subtitle.trim() || title.trim().toUpperCase(),
      status,
      wipLimit,
      color: color || undefined,
    });
    handleClose();
  };

  const handleClose = () => {
    setTitle('');
    setSubtitle('');
    setStatus('todo');
    setWipLimit(0);
    setColor('');
    onClose();
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 0,
      '& fieldset': { borderColor: COLORS.black, borderWidth: '2px' },
      '&:hover fieldset': { borderColor: COLORS.black },
      '&.Mui-focused fieldset': { borderColor: COLORS.yellow, borderWidth: '2.5px' },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: COLORS.black },
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 0,
            border: BRUTALIST_BORDER,
            boxShadow: BRUTALIST_SHADOW,
          },
        },
      }}
    >
      {/* ヘッダー */}
      <DialogTitle
        sx={{
          backgroundColor: COLORS.yellow,
          borderBottom: `2.5px solid ${COLORS.black}`,
          py: 1.5,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <ViewColumn sx={{ fontSize: 20 }} />
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.9rem', flex: 1 }}>
          カラムを追加
        </Typography>
        <IconButton size="small" onClick={handleClose} sx={{ borderRadius: 0 }}>
          <Close sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5, pb: 2, px: 2.5, backgroundColor: COLORS.bg }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

          {/* カラムタイトル */}
          <TextField
            label="カラム名 *"
            value={title}
            onChange={e => setTitle(e.target.value)}
            fullWidth
            size="small"
            placeholder="例: 設計レビュー"
            sx={inputSx}
          />

          {/* サブタイトル */}
          <TextField
            label="サブタイトル（英語ラベル）"
            value={subtitle}
            onChange={e => setSubtitle(e.target.value)}
            fullWidth
            size="small"
            placeholder="例: DESIGN REVIEW"
            sx={inputSx}
          />

          {/* ステータス */}
          <FormControl fullWidth size="small" sx={inputSx}>
            <InputLabel>ステータス種別 *</InputLabel>
            <Select
              value={status}
              label="ステータス種別 *"
              onChange={e => setStatus(e.target.value as ColumnStatus)}
            >
              {STATUS_OPTIONS.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, backgroundColor: opt.color, border: `1.5px solid ${COLORS.black}` }} />
                    <Box>
                      <Typography sx={{ fontSize: '0.8rem', fontWeight: 600 }}>{opt.label}</Typography>
                      <Typography sx={{ fontSize: '0.68rem', color: COLORS.grayDark }}>{opt.desc}</Typography>
                    </Box>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* WIP制限 */}
          <TextField
            label="WIP制限（0=無制限）"
            type="number"
            value={wipLimit}
            onChange={e => setWipLimit(Math.max(0, parseInt(e.target.value) || 0))}
            fullWidth
            size="small"
            slotProps={{ htmlInput: { min: 0, max: 99 } }}
            helperText="このカラムに同時に置けるカードの上限数"
            sx={inputSx}
          />

          <Divider sx={{ borderColor: COLORS.grayMid }} />

          {/* カスタムカラー */}
          <Box>
            <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, mb: 1, fontFamily: '"Space Mono", monospace' }}>
              ヘッダーカラー（省略時はステータス既定色）
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              {/* 既定色（クリアボタン） */}
              <Box
                onClick={() => setColor('')}
                sx={{
                  width: 28, height: 28,
                  border: `2px solid ${color === '' ? COLORS.black : COLORS.grayMid}`,
                  boxShadow: color === '' ? `2px 2px 0 ${COLORS.black}` : 'none',
                  cursor: 'pointer',
                  backgroundColor: COLORS.white,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.6rem', fontWeight: 700, color: COLORS.grayDark,
                }}
              >
                既定
              </Box>
              {PRESET_COLORS.map(c => (
                <Box
                  key={c}
                  onClick={() => setColor(c)}
                  sx={{
                    width: 28, height: 28,
                    backgroundColor: c,
                    border: `2px solid ${color === c ? COLORS.black : COLORS.grayMid}`,
                    boxShadow: color === c ? `2px 2px 0 ${COLORS.black}` : 'none',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.1s',
                    '&:hover': { border: `2px solid ${COLORS.black}` },
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* プレビュー */}
          {title && (
            <Box
              sx={{
                border: `2px solid ${COLORS.black}`,
                backgroundColor: color || (STATUS_OPTIONS.find(s => s.value === status)?.color ?? COLORS.gray),
                px: 2, py: 1.5,
                display: 'flex', alignItems: 'center', gap: 1,
              }}
            >
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.75rem', fontWeight: 700, flex: 1 }}>
                {title}
              </Typography>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.6rem', color: COLORS.grayDark }}>
                {subtitle || title.toUpperCase()}
              </Typography>
              {wipLimit > 0 && (
                <Box sx={{ backgroundColor: COLORS.black, color: COLORS.yellow, px: 0.8, py: 0.2, fontSize: '0.6rem', fontFamily: 'monospace', fontWeight: 700 }}>
                  WIP {wipLimit}
                </Box>
              )}
            </Box>
          )}
        </Box>
      </DialogContent>

      {/* フッター */}
      <Box
        sx={{
          px: 2.5, py: 1.5,
          borderTop: `2px solid ${COLORS.black}`,
          backgroundColor: COLORS.bg,
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 1,
        }}
      >
        <Button
          onClick={handleClose}
          sx={{
            borderRadius: 0,
            border: `2px solid ${COLORS.black}`,
            color: COLORS.black,
            fontFamily: '"Space Mono", monospace',
            fontSize: '0.72rem',
            fontWeight: 700,
            px: 2,
            '&:hover': { backgroundColor: COLORS.gray },
          }}
        >
          キャンセル
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!title.trim()}
          sx={{
            borderRadius: 0,
            border: `2px solid ${COLORS.black}`,
            backgroundColor: title.trim() ? COLORS.black : COLORS.grayMid,
            color: COLORS.yellow,
            fontFamily: '"Space Mono", monospace',
            fontSize: '0.72rem',
            fontWeight: 700,
            px: 2,
            boxShadow: title.trim() ? `3px 3px 0 ${COLORS.grayDark}` : 'none',
            '&:hover': { backgroundColor: COLORS.black, transform: 'translate(2px,2px)', boxShadow: 'none' },
            '&.Mui-disabled': { backgroundColor: COLORS.grayMid, color: COLORS.white },
          }}
        >
          カラムを追加
        </Button>
      </Box>
    </Dialog>
  );
};
