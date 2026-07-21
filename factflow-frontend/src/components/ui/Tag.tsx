import { Chip } from '@mui/material';
import { COLORS } from '../../styles/theme';

// ============================================================
// Tag — カテゴリタグ（"保全", "設備" など）
// ============================================================

interface Props {
  label: string;
}

export const Tag = ({ label }: Props) => (
  <Chip
    label={label}
    size="small"
    sx={{
      backgroundColor: COLORS.gray,
      color: COLORS.black,
      border: `1.5px solid ${COLORS.black}`,
      fontFamily: '"Space Mono", monospace',
      fontSize: '0.6rem',
      fontWeight: 700,
      letterSpacing: '0.04em',
      height: 20,
      borderRadius: 0,
      '& .MuiChip-label': { px: '6px' },
    }}
  />
);
