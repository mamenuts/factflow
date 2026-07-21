import { Box } from '@mui/material';
import { COLORS } from '../../styles/theme';

// ============================================================
// BoltCorner — ボルト（十字溝付き円）コーナーマーカー
//
// UIルール:
//   カードの4隅に配置し「カードがボードに固定されている」
//   物理的メタファーを表現する。装飾ではなくUIの構造ルール。
// ============================================================

interface Props {
  top?: number | string;
  bottom?: number | string;
  left?: number | string;
  right?: number | string;
  size?: number;
  color?: string;
}

export const BoltCorner = ({
  top, bottom, left, right,
  size = 8,
  color = COLORS.grayMid,
}: Props) => (
  <Box
    sx={{
      position: 'absolute',
      top, bottom, left, right,
      width: size,
      height: size,
      border: `1.5px solid ${color}`,
      borderRadius: '50%',
      backgroundColor: COLORS.bg,
      // 十字溝（グラデーションで表現）
      backgroundImage: `
        linear-gradient(${color} 1px, transparent 1px),
        linear-gradient(90deg, ${color} 1px, transparent 1px)
      `,
      backgroundSize: '100% 50%, 50% 100%',
      backgroundPosition: 'center',
      flexShrink: 0,
      pointerEvents: 'none',
    }}
  />
);
