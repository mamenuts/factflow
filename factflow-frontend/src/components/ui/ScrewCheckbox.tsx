import { Box, Typography } from '@mui/material';
import { COLORS } from '../../styles/theme';

// ============================================================
// ScrewCheckbox — ネジチェックボックス（案Cのチェックリスト用）
//
// UIルール:
//   溝が斜め（45度）= 未完了（ネジが緩んでいる）
//   溝が水平（0度）= 完了（ネジが締まっている）
// ============================================================

interface Props {
  label: string;
  done: boolean;
  onChange?: () => void;
  size?: number;
}

export const ScrewCheckbox = ({ label, done, onChange, size = 16 }: Props) => {
  const slotAngle   = done ? 0 : 45;
  const borderColor = done ? COLORS.green    : COLORS.grayMid;
  const slotColor   = done ? COLORS.green    : COLORS.grayMid;
  const bgColor     = done ? '#E6F4EC'       : COLORS.bg;

  return (
    <Box
      onClick={onChange}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        cursor: onChange ? 'pointer' : 'default',
        py: '2px',
        '&:hover .screw-head': onChange
          ? { borderColor: COLORS.black, backgroundColor: COLORS.gray }
          : {},
      }}
    >
      {/* ネジ頭 */}
      <Box
        className="screw-head"
        sx={{
          width: size,
          height: size,
          border: `2px solid ${borderColor}`,
          borderRadius: '50%',
          backgroundColor: bgColor,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'border-color 0.15s, background-color 0.15s',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: size * 0.56,
            height: 1.5,
            backgroundColor: slotColor,
            borderRadius: '1px',
            transform: `rotate(${slotAngle}deg)`,
            transition: 'transform 0.2s ease, background-color 0.15s',
          }}
        />
      </Box>

      {/* ラベル */}
      <Typography
        sx={{
          fontSize: '0.72rem',
          fontWeight: done ? 400 : 500,
          color: done ? COLORS.grayMid : COLORS.black,
          textDecoration: done ? 'line-through' : 'none',
          lineHeight: 1.4,
          transition: 'color 0.15s',
        }}
      >
        {label}
      </Typography>
    </Box>
  );
};
