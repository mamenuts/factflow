import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, Select, MenuItem,
  FormControl, InputLabel, Chip, OutlinedInput, Avatar,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useBoardStore } from '../../store/boardStore';
import type { Priority } from '../../types';

const ALL_TAGS = ['保全', '設備', '品質', '安全', '自動化', '教育', '管理'];
const PRIORITY_LABELS: Record<Priority, string> = { urgent: '緊急', normal: '通常', low: '低優先' };
const PRIORITY_COLORS: Record<Priority, string> = { urgent: '#E63329', normal: '#1A3A8A', low: '#888' };

interface Props {
  open: boolean;
  columnId: string;
  columnTitle: string;
  onClose: () => void;
}

const AddCardModal: React.FC<Props> = ({ open, columnId, columnTitle, onClose }) => {
  const { addCard, users } = useBoardStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('normal');
  const [assigneeId, setAssigneeId] = useState(users[0]?.id ?? '');
  const [dueDate, setDueDate] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState('');

  const reset = () => {
    setTitle(''); setDescription(''); setPriority('normal');
    setAssigneeId(users[0]?.id ?? ''); setDueDate(''); setTags([]); setError('');
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = () => {
    if (!title.trim()) { setError('タスク名を入力してください'); return; }
    addCard(columnId, { title: title.trim(), description, priority, assigneeId, dueDate: dueDate || undefined, tags });
    handleClose();
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 0,
      fontFamily: 'monospace',
      fontSize: '0.85rem',
      '& fieldset': { borderWidth: 2, borderColor: '#111' },
      '&:hover fieldset': { borderColor: '#111' },
      '&.Mui-focused fieldset': { borderColor: '#FFD600', borderWidth: 2 },
    },
    '& .MuiInputLabel-root': { fontFamily: 'monospace', fontSize: '0.8rem' },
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
            border: '3px solid #111',
            boxShadow: '6px 6px 0 #111',
            background: '#FAFAFA',
          },
        },
      }}
    >
      {/* タイトルバー */}
      <DialogTitle
        sx={{
          fontFamily: 'monospace',
          fontWeight: 900,
          fontSize: '1rem',
          background: '#FFD600',
          borderBottom: '3px solid #111',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1.5,
          px: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', background: '#111', display: 'inline-block' }} />
          タスク追加 — {columnTitle}
        </Box>
        <IconButton size="small" onClick={handleClose} sx={{ color: '#111' }}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '24px !important', pb: 1, px: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {/* タスク名 */}
        <TextField
          label="タスク名 *"
          value={title}
          onChange={e => { setTitle(e.target.value); setError(''); }}
          error={!!error}
          helperText={error}
          fullWidth
          autoFocus
          sx={inputSx}
          slotProps={{ formHelperText: { sx: { fontFamily: 'monospace', fontSize: '0.75rem' } } }}
        />

        {/* 説明 */}
        <TextField
          label="説明"
          value={description}
          onChange={e => setDescription(e.target.value)}
          multiline
          rows={3}
          fullWidth
          sx={inputSx}
        />

        <Box sx={{ display: 'flex', gap: 2 }}>
          {/* 優先度 */}
          <FormControl sx={{ flex: 1, ...inputSx }}>
            <InputLabel>優先度</InputLabel>
            <Select
              value={priority}
              label="優先度"
              onChange={e => setPriority(e.target.value as Priority)}
              sx={{ fontFamily: 'monospace', fontSize: '0.85rem', borderRadius: 0 }}
            >
              {(['urgent', 'normal', 'low'] as Priority[]).map(p => (
                <MenuItem key={p} value={p} sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: PRIORITY_COLORS[p] }} />
                    {PRIORITY_LABELS[p]}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* 担当者 */}
          <FormControl sx={{ flex: 1, ...inputSx }}>
            <InputLabel>担当者</InputLabel>
            <Select
              value={assigneeId}
              label="担当者"
              onChange={e => setAssigneeId(e.target.value)}
              sx={{ fontFamily: 'monospace', fontSize: '0.85rem', borderRadius: 0 }}
            >
              {users.map(u => (
                <MenuItem key={u.id} value={u.id} sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 20, height: 20, fontSize: '0.6rem', background: u.color, color: '#111', fontWeight: 700 }}>
                      {u.initials}
                    </Avatar>
                    {u.name}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* 納期 */}
        <TextField
          label="納期"
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          fullWidth
          sx={inputSx}
        />

        {/* タグ */}
        <FormControl fullWidth sx={inputSx}>
          <InputLabel>タグ</InputLabel>
          <Select
            multiple
            value={tags}
            onChange={e => setTags(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
            input={<OutlinedInput label="タグ" />}
            renderValue={(selected) => (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {selected.map(t => (
                  <Chip key={t} label={t} size="small"
                    sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: '1.5px solid #111', height: 20 }} />
                ))}
              </Box>
            )}
            sx={{ fontFamily: 'monospace', fontSize: '0.85rem', borderRadius: 0 }}
          >
            {ALL_TAGS.map(t => (
              <MenuItem key={t} value={t} sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                <Box sx={{ width: 16, height: 16, border: '2px solid #111', mr: 1, background: tags.includes(t) ? '#FFD600' : 'transparent' }} />
                {t}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, borderTop: '2px solid #111', gap: 1 }}>
        <Button
          onClick={handleClose}
          sx={{
            fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem',
            border: '2px solid #111', borderRadius: 0, color: '#111',
            '&:hover': { background: '#eee' },
          }}
        >
          キャンセル
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          sx={{
            fontFamily: 'monospace', fontWeight: 900, fontSize: '0.8rem',
            background: '#FFD600', color: '#111', border: '2px solid #111',
            borderRadius: 0, boxShadow: '3px 3px 0 #111',
            '&:hover': { background: '#E6C200', boxShadow: '1px 1px 0 #111', transform: 'translate(2px,2px)' },
          }}
        >
          タスクを追加
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddCardModal;
