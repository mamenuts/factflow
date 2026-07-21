import { Chip } from '@mui/material';
import type { Priority } from '../../types';
import { COLORS } from '../../styles/theme';

// ============================================================
// PriorityTag — 優先度タグ（ネオブルータリズム Chip）
// UIルール: 優先度は左端の縦ボーダーバーと合わせて使用
// ============================================================

interface Props {
  priority: Priority;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; bg: string; color: string; border: string }> = {
  urgent: { label: '緊急',  bg: COLORS.red,   color: COLORS.white, border: COLORS.red   },
  normal: { label: '通常',  bg: COLORS.gray,  color: COLORS.black, border: COLORS.black },
  low:    { label: '低優先', bg: COLORS.bgAlt ?? '#F0F0E4', color: COLORS.black, border: COLORS.grayMid },
};

export const PriorityTag = ({ priority }: Props) => {
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <Chip
      label={cfg.label}
      size="small"
      sx={{
        backgroundColor: cfg.bg,
        color: cfg.color,
        borderColor: cfg.border,
        fontFamily: '"Space Mono", monospace',
        fontSize: '0.6rem',
        fontWeight: 700,
        letterSpacing: '0.05em',
        height: 20,
        borderRadius: 0,
        border: `2px solid ${cfg.border}`,
        '& .MuiChip-label': { px: '6px' },
      }}
    />
  );
};
