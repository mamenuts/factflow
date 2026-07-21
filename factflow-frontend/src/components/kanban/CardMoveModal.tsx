import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Box, Select, MenuItem, FormControl, InputLabel,
  ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { useBoardStore } from '../../store/boardStore';

// ============================================================
// CardMoveModal — 別ボードへのカードコピー/移動ダイアログ
// ============================================================

interface CardMoveModalProps {
  open: boolean;
  cardId: string | null;
  onClose: () => void;
}

export const CardMoveModal = ({ open, cardId, onClose }: CardMoveModalProps) => {
  const { boards, board: currentBoard, copyCardToBoard, moveCardToBoard } = useBoardStore();
  const [action, setAction] = useState<'copy' | 'move'>('copy');
  const [targetBoardId, setTargetBoardId] = useState('');
  const [targetColumnId, setTargetColumnId] = useState('');

  const otherBoards = boards.filter(b => b.id !== currentBoard.id);
  const targetBoard = boards.find(b => b.id === targetBoardId);
  const targetColumns = targetBoard?.columns ?? [];

  const handleSubmit = () => {
    if (!cardId || !targetBoardId || !targetColumnId) return;
    if (action === 'copy') {
      copyCardToBoard(cardId, targetBoardId, targetColumnId);
    } else {
      moveCardToBoard(cardId, targetBoardId, targetColumnId);
    }
    onClose();
  };

  const handleBoardChange = (boardId: string) => {
    setTargetBoardId(boardId);
    const b = boards.find(bb => bb.id === boardId);
    const firstCol = b?.columns.sort((a, c) => a.order - c.order)[0];
    setTargetColumnId(firstCol?.id ?? '');
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 0,
            border: '3px solid #111',
            boxShadow: '6px 6px 0 #111',
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          background: '#111', color: '#FFD600',
          fontFamily: '"Space Mono", monospace',
          fontWeight: 900, fontSize: '0.85rem', letterSpacing: 1,
          py: 1.5, px: 2,
        }}
      >
        別ボードへコピー / 移動
      </DialogTitle>

      <DialogContent sx={{ pt: '20px !important', px: 2.5, pb: 1 }}>
        {otherBoards.length === 0 ? (
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#888', py: 2, textAlign: 'center' }}>
            他のボードがありません。<br />サイドバーから新規ボードを作成してください。
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* アクション選択 */}
            <Box>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#555', mb: 0.5, fontWeight: 700 }}>
                操作
              </Typography>
              <ToggleButtonGroup
                value={action}
                exclusive
                onChange={(_, v) => v && setAction(v)}
                size="small"
                sx={{ '& .MuiToggleButton-root': { borderRadius: 0, fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: 700, border: '2px solid #111', px: 2, transition: 'none', '&.Mui-selected': { background: '#FFD600', color: '#111' } } }}
              >
                <ToggleButton value="copy">コピー</ToggleButton>
                <ToggleButton value="move">移動（元を削除）</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* ターゲットボード */}
            <FormControl size="small" fullWidth>
              <InputLabel sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>コピー先ボード</InputLabel>
              <Select
                value={targetBoardId}
                label="コピー先ボード"
                onChange={e => handleBoardChange(e.target.value)}
                sx={{ fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0 }}
              >
                {otherBoards.map(b => (
                  <MenuItem key={b.id} value={b.id} sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>
                    {b.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* ターゲットカラム */}
            {targetBoardId && (
              <FormControl size="small" fullWidth>
                <InputLabel sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>コピー先カラム</InputLabel>
                <Select
                  value={targetColumnId}
                  label="コピー先カラム"
                  onChange={e => setTargetColumnId(e.target.value)}
                  sx={{ fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0 }}
                >
                  {targetColumns.sort((a, b) => a.order - b.order).map(col => (
                    <MenuItem key={col.id} value={col.id} sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>
                      {col.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {action === 'move' && (
              <Box sx={{ background: '#FFF3CD', border: '1.5px solid #E67E00', p: 1 }}>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#7A4A00' }}>
                  ⚠ 移動を選択すると、このボードからカードが削除されます。
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2, pb: 1.5, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            borderRadius: 0, fontFamily: 'monospace', fontSize: '0.78rem',
            border: '2px solid #ccc', color: '#555',
            '&:hover': { background: '#f0f0f0' }, transition: 'none',
          }}
        >
          キャンセル
        </Button>
        {otherBoards.length > 0 && (
          <Button
            onClick={handleSubmit}
            disabled={!targetBoardId || !targetColumnId}
            sx={{
              borderRadius: 0, fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 700,
              border: '2px solid #111', background: '#FFD600', color: '#111',
              boxShadow: '2px 2px 0 #111',
              '&:hover': { background: '#E6C000', transform: 'translate(2px,2px)', boxShadow: 'none' },
              '&.Mui-disabled': { background: '#ddd', border: '2px solid #ccc', boxShadow: 'none' },
              transition: 'none',
            }}
          >
            {action === 'copy' ? 'コピー実行' : '移動実行'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
