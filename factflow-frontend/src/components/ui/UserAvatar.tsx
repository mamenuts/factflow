import { Avatar, Tooltip } from '@mui/material';
import type { User } from '../../types';
import { COLORS } from '../../styles/theme';

// ============================================================
// UserAvatar — 担当者アバター
// ============================================================

interface Props {
  user: User;
  size?: number;
}

export const UserAvatar = ({ user, size = 24 }: Props) => (
  <Tooltip title={user.name} placement="top">
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        fontFamily: '"Space Mono", monospace',
        fontWeight: 700,
        backgroundColor: user.color ?? COLORS.yellow,
        color: COLORS.black,
        border: `2px solid ${COLORS.black}`,
        borderRadius: 0,
        cursor: 'default',
      }}
    >
      {user.initials}
    </Avatar>
  </Tooltip>
);
