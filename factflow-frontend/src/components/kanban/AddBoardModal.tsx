import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useBoardStore } from '../../store/boardStore';
import { COLORS } from '../../styles/theme';

interface Props {
  open: boolean;
  onClose: () => void;
}

const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 0,
    fontFamily: '"Space Mono", monospace',
    fontSize: '0.85rem',
    '& fieldset': { borderWidth: 2, borderColor: COLORS.black },
    '&:hover fieldset': { borderColor: COLORS.black },
    '&.Mui-focused fieldset': { borderColor: COLORS.yellow, borderWidth: 2 },
  },
  '& .MuiInputLabel-root': { fontFamily: '"Space Mono", monospace', fontSize: '0.8rem' },
};

const AddBoardModal: React.FC<Props> = ({ open, onClose }) => {
  const { addBoard } = useBoardStore();
  const [name, setName]         = useState('');
  const [lineName, setLineName] = useState('');
  const [sprint, setSprint]     = useState('');
  const [error, setError]       = useState('');

  const reset = () => { setName(''); setLineName(''); setSprint(''); setError(''); };
  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = () => {
    if (!name.trim()) { setError('ボード名を入力してください'); return; }
    addBoard({
      name: name.trim(),
      lineName: lineName.trim() || '未設定',
      sprint: sprint.trim() || 'SPRINT 1',
    });
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 0,
            border: `3px solid ${COLORS.black}`,
            boxShadow: `6px 6px 0 ${COLORS.black}`,
            background: '#FAFAFA',
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontFamily: '"Space Mono", monospace',
          fontWeight: 900,
          fontSize: '0.95rem',
          background: COLORS.black,
          color: COLORS.yellow,
          borderBottom: `3px solid ${COLORS.black}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1.5,
          px: 2,
          letterSpacing: '0.05em',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box component="span" sx={{ width: 10, height: 10, background: COLORS.yellow, display: 'inline-block' }} />
          新規ボード作成
        </Box>
        <IconButton size="small" onClick={handleClose} sx={{ color: COLORS.yellow }}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '24px !important', pb: 1, px: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label="ボード名 *"
          value={name}
          onChange={e => { setName(e.target.value); setError(''); }}
          error={!!error}
          helperText={error || '例: Q4 塗装ラインKanban'}
          fullWidth
          autoFocus
          sx={inputSx}
          slotProps={{ formHelperText: { sx: { fontFamily: 'monospace', fontSize: '0.72rem' } } }}
        />
        <TextField
          label="工場 / ライン名"
          value={lineName}
          onChange={e => setLineName(e.target.value)}
          fullWidth
          placeholder="例: 第2工場 / 塗装ライン"
          sx={inputSx}
          slotProps={{ formHelperText: { sx: { fontFamily: 'monospace', fontSize: '0.72rem' } } }}
        />
        <TextField
          label="スプリント"
          value={sprint}
          onChange={e => setSprint(e.target.value)}
          fullWidth
          placeholder="例: SPRINT 25"
          sx={inputSx}
        />
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, borderTop: `2px solid ${COLORS.black}`, gap: 1 }}>
        <Button
          onClick={handleClose}
          sx={{
            fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem',
            border: `2px solid ${COLORS.black}`, borderRadius: 0, color: COLORS.black,
            '&:hover': { background: COLORS.gray },
          }}
        >
          キャンセル
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          sx={{
            fontFamily: 'monospace', fontWeight: 900, fontSize: '0.8rem',
            background: COLORS.black, color: COLORS.yellow,
            border: `2px solid ${COLORS.black}`,
            borderRadius: 0, boxShadow: `3px 3px 0 ${COLORS.grayDark}`,
            '&:hover': { background: '#222', boxShadow: `1px 1px 0 ${COLORS.grayDark}`, transform: 'translate(2px,2px)' },
          }}
        >
          ボードを作成
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddBoardModal;
