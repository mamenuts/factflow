import {
  Box, Button, Dialog, DialogContent, DialogTitle,
  Typography, IconButton,
} from '@mui/material';
import { Close, Warning } from '@mui/icons-material';
import { COLORS } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';

// ============================================================
// DeleteColumnDialog — カラム削除確認ダイアログ
// カード移動先の説明を含む
// ============================================================

interface Props {
  open: boolean;
  columnId: string;
  columnTitle: string;
  onClose: () => void;
}

export const DeleteColumnDialog = ({ open, columnId, columnTitle, onClose }: Props) => {
  const { deleteColumn, board } = useBoardStore();

  const cardCount = board.cards.filter(c => c.columnId === columnId).length;
  const otherColumns = board.columns
    .filter(c => c.id !== columnId)
    .sort((a, b) => a.order - b.order);
  const moveTarget = otherColumns[0];

  const handleDelete = () => {
    deleteColumn(columnId);
    onClose();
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
            border: `2.5px solid ${COLORS.red}`,
            boxShadow: `6px 6px 0px ${COLORS.red}`,
          },
        },
      }}
    >
      {/* ヘッダー */}
      <DialogTitle
        sx={{
          backgroundColor: COLORS.red,
          borderBottom: `2.5px solid ${COLORS.red}`,
          py: 1.5,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Warning sx={{ fontSize: 20, color: COLORS.white }} />
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.9rem', flex: 1, color: COLORS.white }}>
          カラムを削除
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ borderRadius: 0, color: COLORS.white }}>
          <Close sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5, pb: 2, px: 2.5, backgroundColor: COLORS.bg }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: COLORS.black }}>
            「{columnTitle}」を削除しますか？
          </Typography>

          {cardCount > 0 ? (
            <Box
              sx={{
                border: `2px solid ${COLORS.yellow}`,
                backgroundColor: '#FFFDE7',
                px: 1.5, py: 1,
              }}
            >
              <Typography sx={{ fontSize: '0.78rem', color: COLORS.black, fontWeight: 600 }}>
                ⚠ このカラムには <strong>{cardCount}件</strong> のカードがあります。
              </Typography>
              {moveTarget ? (
                <Typography sx={{ fontSize: '0.75rem', color: COLORS.grayDark, mt: 0.5 }}>
                  カードは「{moveTarget.title}」に移動されます。
                </Typography>
              ) : (
                <Typography sx={{ fontSize: '0.75rem', color: COLORS.red, mt: 0.5 }}>
                  他にカラムがないため、カードも削除されます。
                </Typography>
              )}
            </Box>
          ) : (
            <Typography sx={{ fontSize: '0.78rem', color: COLORS.grayDark }}>
              このカラムにはカードがありません。
            </Typography>
          )}

          <Typography sx={{ fontSize: '0.75rem', color: COLORS.grayDark }}>
            この操作は Undo（Ctrl+Z）で取り消せます。
          </Typography>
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
          onClick={onClose}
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
          onClick={handleDelete}
          sx={{
            borderRadius: 0,
            border: `2px solid ${COLORS.red}`,
            backgroundColor: COLORS.red,
            color: COLORS.white,
            fontFamily: '"Space Mono", monospace',
            fontSize: '0.72rem',
            fontWeight: 700,
            px: 2,
            boxShadow: `3px 3px 0 #8B0000`,
            '&:hover': { backgroundColor: '#C0392B', transform: 'translate(2px,2px)', boxShadow: 'none' },
          }}
        >
          削除する
        </Button>
      </Box>
    </Dialog>
  );
};
