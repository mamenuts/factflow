import { useState } from 'react';
import {
  Box, Typography, Button, Select, MenuItem, FormControl,
  Tooltip, Divider, useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MoveToInboxIcon from '@mui/icons-material/MoveToInbox';
import DeleteIcon from '@mui/icons-material/Delete';
import ArchiveIcon from '@mui/icons-material/Archive';
import PersonIcon from '@mui/icons-material/Person';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import { useBoardStore } from '../../store/boardStore';
import { COLORS } from '../../styles/theme';
import type { Priority } from '../../types';

// ============================================================
// BulkActionBar — 一括操作バー
// 複数カード選択時にボード上部に表示
// ============================================================

interface Props {
  selectedIds: Set<string>;
  onClear: () => void;
}

export const BulkActionBar: React.FC<Props> = ({ selectedIds, onClear }) => {
  const { board, users, bulkMoveCards, bulkDeleteCards, bulkArchiveCards, bulkSetAssignee, bulkSetPriority } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const [moveTarget, setMoveTarget] = useState('');
  const [assignTarget, setAssignTarget] = useState('');
  const [priorityTarget, setPriorityTarget] = useState<Priority | ''>('');

  const count = selectedIds.size;
  if (count === 0) return null;

  const ids = Array.from(selectedIds);

  const bg = isDark ? '#2A2A2A' : COLORS.yellow;
  const textColor = isDark ? '#FFD600' : COLORS.black;
  const borderColor = isDark ? '#FFD600' : COLORS.black;

  const btnSx = {
    border: `2px solid ${borderColor}`,
    borderRadius: 0,
    fontFamily: '"Space Mono", monospace',
    fontSize: '0.7rem',
    fontWeight: 700,
    color: textColor,
    background: isDark ? '#1A1A1A' : COLORS.white,
    transition: 'none',
    px: 1.5,
    py: 0.5,
    minWidth: 0,
    '&:hover': { background: isDark ? '#333' : COLORS.gray },
  };

  const selectSx = {
    fontFamily: 'monospace',
    fontSize: '0.7rem',
    height: 32,
    borderRadius: 0,
    background: isDark ? '#1A1A1A' : COLORS.white,
    color: textColor,
    '& .MuiOutlinedInput-notchedOutline': { borderColor, borderWidth: 2, borderRadius: 0 },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor },
    '& .MuiSelect-icon': { color: textColor },
  };

  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 1.5,
      px: 2, py: 1,
      background: bg,
      border: `2.5px solid ${borderColor}`,
      boxShadow: `4px 4px 0px ${borderColor}`,
      flexWrap: 'wrap',
      zIndex: 100,
    }}>
      {/* 選択件数 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{
          width: 28, height: 28, background: textColor, color: bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '0.8rem',
        }}>
          {count}
        </Box>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: textColor }}>
          件選択中
        </Typography>
      </Box>

      <Divider orientation="vertical" flexItem sx={{ borderColor }} />

      {/* 移動 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <MoveToInboxIcon sx={{ fontSize: 16, color: textColor }} />
        <FormControl size="small" sx={{ minWidth: 100 }}>
          <Select
            value={moveTarget}
            onChange={e => setMoveTarget(e.target.value)}
            displayEmpty
            sx={selectSx}
          >
            <MenuItem value="" disabled sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>移動先</MenuItem>
            {board.columns.map(col => (
              <MenuItem key={col.id} value={col.id} sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>
                {col.title}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          size="small"
          onClick={() => { if (moveTarget) { bulkMoveCards(ids, moveTarget); setMoveTarget(''); onClear(); } }}
          disabled={!moveTarget}
          sx={btnSx}
        >
          移動
        </Button>
      </Box>

      <Divider orientation="vertical" flexItem sx={{ borderColor }} />

      {/* 担当者変更 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <PersonIcon sx={{ fontSize: 16, color: textColor }} />
        <FormControl size="small" sx={{ minWidth: 100 }}>
          <Select
            value={assignTarget}
            onChange={e => setAssignTarget(e.target.value)}
            displayEmpty
            sx={selectSx}
          >
            <MenuItem value="" disabled sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>担当者</MenuItem>
            {users.map(u => (
              <MenuItem key={u.id} value={u.id} sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>
                {u.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          size="small"
          onClick={() => { if (assignTarget) { bulkSetAssignee(ids, assignTarget); setAssignTarget(''); onClear(); } }}
          disabled={!assignTarget}
          sx={btnSx}
        >
          変更
        </Button>
      </Box>

      <Divider orientation="vertical" flexItem sx={{ borderColor }} />

      {/* 優先度変更 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <PriorityHighIcon sx={{ fontSize: 16, color: textColor }} />
        <FormControl size="small" sx={{ minWidth: 80 }}>
          <Select
            value={priorityTarget}
            onChange={e => setPriorityTarget(e.target.value as Priority)}
            displayEmpty
            sx={selectSx}
          >
            <MenuItem value="" disabled sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>優先度</MenuItem>
            <MenuItem value="urgent" sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: COLORS.red }}>緊急</MenuItem>
            <MenuItem value="normal" sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>通常</MenuItem>
            <MenuItem value="low"    sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: COLORS.grayDark }}>低</MenuItem>
          </Select>
        </FormControl>
        <Button
          size="small"
          onClick={() => { if (priorityTarget) { bulkSetPriority(ids, priorityTarget); setPriorityTarget(''); onClear(); } }}
          disabled={!priorityTarget}
          sx={btnSx}
        >
          変更
        </Button>
      </Box>

      <Divider orientation="vertical" flexItem sx={{ borderColor }} />

      {/* アーカイブ・削除 */}
      <Tooltip title={`${count}件をアーカイブ`}>
        <Button
          size="small"
          startIcon={<ArchiveIcon sx={{ fontSize: 14 }} />}
          onClick={() => { bulkArchiveCards(ids); onClear(); }}
          sx={btnSx}
        >
          アーカイブ
        </Button>
      </Tooltip>
      <Tooltip title={`${count}件を削除`}>
        <Button
          size="small"
          startIcon={<DeleteIcon sx={{ fontSize: 14 }} />}
          onClick={() => {
            if (window.confirm(`${count}件のカードを削除しますか？`)) {
              bulkDeleteCards(ids);
              onClear();
            }
          }}
          sx={{ ...btnSx, '&:hover': { background: COLORS.red, color: '#fff', borderColor: COLORS.red } }}
        >
          削除
        </Button>
      </Tooltip>

      <Box sx={{ flex: 1 }} />

      {/* 解除 */}
      <Tooltip title="選択を解除">
        <Button
          size="small"
          startIcon={<CloseIcon sx={{ fontSize: 14 }} />}
          onClick={onClear}
          sx={btnSx}
        >
          解除
        </Button>
      </Tooltip>
    </Box>
  );
};
