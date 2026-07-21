import { Box, Tooltip, Typography } from '@mui/material';
import { COLORS } from '../../styles/theme';

// ============================================================
// ScrewProgress — ネジ進捗インジケーター
//
// UIルール:
//   ネジの溝（スロット）の回転角度が「締まり具合」を表す
//   0% → 溝が垂直（緩んでいる）
//   50% → 溝が水平
//   100% → 溝が垂直（完全に締まった）＋ グリーン変色
//
// 溝の角度: progress * 1.8 度（0〜180度）
// ============================================================

interface Props {
  progress: number; // 0〜100
  size?: number;
  showLabel?: boolean;
}

export const ScrewProgress = ({ progress, size = 20, showLabel = true }: Props) => {
  const isDone = progress >= 100;
  const slotAngle = progress * 1.8; // 0deg → 180deg

  const borderColor = isDone ? COLORS.green : COLORS.black;
  const slotColor   = isDone ? COLORS.green : COLORS.black;
  const bgColor     = isDone ? '#E6F4EC'    : COLORS.bg;

  return (
    <Tooltip
      title={`進捗: ${progress}%（ネジの締まり具合）`}
      placement="top"
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'default' }}>
        {/* ネジ頭（円形） */}
        <Box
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
            transition: 'border-color 0.2s, background-color 0.2s',
          }}
        >
          {/* ネジの溝（スロット） */}
          <Box
            sx={{
              position: 'absolute',
              width: size * 0.55,
              height: 2,
              backgroundColor: slotColor,
              borderRadius: '1px',
              transform: `rotate(${slotAngle}deg)`,
              transition: 'transform 0.3s ease, background-color 0.2s',
            }}
          />
        </Box>

        {/* 進捗ラベル */}
        {showLabel && (
          <Typography
            sx={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.65rem',
              fontWeight: 700,
              color: isDone ? COLORS.green : COLORS.grayDark,
              lineHeight: 1,
              minWidth: 28,
            }}
          >
            {isDone ? '完了' : `${progress}%`}
          </Typography>
        )}
      </Box>
    </Tooltip>
  );
};
