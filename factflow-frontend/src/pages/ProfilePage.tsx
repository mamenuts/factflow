import { useState } from 'react';
import {
  Box, Typography, TextField, Button, Avatar, Divider,
  useTheme, Chip,
} from '@mui/material';
import { AccountCircle, Edit, Save, Cancel } from '@mui/icons-material';
import { useBoardStore } from '../store/boardStore';
import { COLORS } from '../styles/theme';

// ============================================================
// ProfilePage — プロフィール設定画面
// ============================================================

const ACTIVITY_TYPES = [
  { label: 'カード作成', count: 42, color: '#1A7A4A' },
  { label: 'コメント投稿', count: 18, color: '#1A3A8A' },
  { label: 'タスク完了', count: 31, color: COLORS.yellow },
  { label: '担当タスク', count: 12, color: '#E63329' },
];

export const ProfilePage = () => {
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const { userProfile, setUserProfile, users } = useBoardStore();
  const me = users[0];

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ ...userProfile });

  const bg       = isDark ? '#1A1A1A' : COLORS.bg;
  const cardBg   = isDark ? '#2A2A2A' : COLORS.white;
  const border   = isDark ? '#EEEEEE' : COLORS.black;
  const textMain = isDark ? '#EEEEEE' : COLORS.black;
  const textSub  = isDark ? '#888888' : COLORS.grayDark;
  const inputBg  = isDark ? '#1E1E1E' : COLORS.white;

  const handleSave = () => {
    setUserProfile(draft);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft({ ...userProfile });
    setEditing(false);
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 0,
      fontFamily: 'monospace',
      fontSize: '0.85rem',
      backgroundColor: inputBg,
      color: textMain,
      '& fieldset': { borderColor: border, borderWidth: '2px' },
      '&:hover fieldset': { borderColor: COLORS.yellow },
      '&.Mui-focused fieldset': { borderColor: COLORS.yellow, borderWidth: '2.5px' },
    },
    '& .MuiInputLabel-root': {
      fontFamily: 'monospace', fontSize: '0.8rem', color: textSub,
      '&.Mui-focused': { color: COLORS.yellow },
    },
  };

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', backgroundColor: bg, p: 3 }}>
      {/* ヘッダー */}
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 1.5,
        mb: 3, pb: 2, borderBottom: `3px solid ${border}`,
      }}>
        <Box sx={{
          width: 36, height: 36, backgroundColor: COLORS.yellow,
          border: `2.5px solid ${border}`, boxShadow: `3px 3px 0 ${border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <AccountCircle sx={{ fontSize: 20, color: COLORS.black }} />
        </Box>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.1rem', color: textMain, letterSpacing: '0.05em' }}>
          プロフィール
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {/* 左カラム: アバター + 統計 */}
        <Box sx={{ width: 220, flexShrink: 0 }}>
          {/* アバターカード */}
          <Box sx={{
            border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
            backgroundColor: cardBg, p: 3, textAlign: 'center', mb: 2,
          }}>
            <Avatar sx={{
              width: 80, height: 80, mx: 'auto', mb: 2,
              backgroundColor: me.color ?? COLORS.yellow,
              color: COLORS.black,
              fontFamily: '"Space Mono", monospace',
              fontSize: '1.8rem', fontWeight: 900,
              borderRadius: 0,
              border: `3px solid ${border}`,
              boxShadow: `4px 4px 0 ${border}`,
            }}>
              {me.initials}
            </Avatar>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.95rem', color: textMain }}>
              {userProfile.name}
            </Typography>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: textSub, mt: 0.5 }}>
              {userProfile.department} / {userProfile.role}
            </Typography>
            <Chip
              label="アクティブ"
              size="small"
              sx={{
                mt: 1.5, borderRadius: 0, fontFamily: 'monospace', fontWeight: 700,
                fontSize: '0.65rem', backgroundColor: COLORS.green, color: '#fff',
                border: `1.5px solid ${border}`,
              }}
            />
          </Box>

          {/* アクティビティ統計 */}
          <Box sx={{
            border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
            backgroundColor: cardBg, overflow: 'hidden',
          }}>
            <Box sx={{ px: 2, py: 1, backgroundColor: COLORS.black }}>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.7rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
                アクティビティ
              </Typography>
            </Box>
            {ACTIVITY_TYPES.map((a, i) => (
              <Box key={a.label}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1 }}>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: textSub }}>{a.label}</Typography>
                  <Box sx={{
                    minWidth: 32, height: 22, backgroundColor: a.color,
                    border: `1.5px solid ${border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.7rem', color: a.color === COLORS.yellow ? COLORS.black : '#fff' }}>
                      {a.count}
                    </Typography>
                  </Box>
                </Box>
                {i < ACTIVITY_TYPES.length - 1 && <Divider sx={{ borderColor: isDark ? '#333' : COLORS.gray }} />}
              </Box>
            ))}
          </Box>
        </Box>

        {/* 右カラム: プロフィール編集フォーム */}
        <Box sx={{ flex: 1, minWidth: 280 }}>
          <Box sx={{
            border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
            backgroundColor: cardBg, overflow: 'hidden',
          }}>
            {/* フォームヘッダー */}
            <Box sx={{
              px: 2.5, py: 1.5, backgroundColor: COLORS.black,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
                基本情報
              </Typography>
              {!editing ? (
                <Button
                  startIcon={<Edit sx={{ fontSize: 14 }} />}
                  onClick={() => setEditing(true)}
                  sx={{
                    fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem',
                    color: COLORS.yellow, border: `1.5px solid ${COLORS.yellow}`,
                    borderRadius: 0, py: 0.25, px: 1,
                    '&:hover': { backgroundColor: 'rgba(255,214,0,0.15)' },
                  }}
                >
                  編集
                </Button>
              ) : (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    startIcon={<Save sx={{ fontSize: 14 }} />}
                    onClick={handleSave}
                    sx={{
                      fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem',
                      color: COLORS.black, backgroundColor: COLORS.yellow,
                      border: `1.5px solid ${COLORS.yellow}`,
                      borderRadius: 0, py: 0.25, px: 1,
                      '&:hover': { backgroundColor: COLORS.yellowDark },
                    }}
                  >
                    保存
                  </Button>
                  <Button
                    startIcon={<Cancel sx={{ fontSize: 14 }} />}
                    onClick={handleCancel}
                    sx={{
                      fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem',
                      color: COLORS.yellow, border: `1.5px solid ${COLORS.yellow}`,
                      borderRadius: 0, py: 0.25, px: 1,
                      '&:hover': { backgroundColor: 'rgba(255,214,0,0.15)' },
                    }}
                  >
                    キャンセル
                  </Button>
                </Box>
              )}
            </Box>

            {/* フォームフィールド */}
            <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[
                { key: 'name' as const,       label: '氏名',         placeholder: '田中 K.' },
                { key: 'department' as const, label: '部署',         placeholder: '製造課' },
                { key: 'role' as const,       label: '役職',         placeholder: '班長' },
                { key: 'email' as const,      label: 'メールアドレス', placeholder: 'tanaka.k@factflow.jp' },
                { key: 'phone' as const,      label: '電話番号',     placeholder: '090-1234-5678' },
              ].map(f => (
                <TextField
                  key={f.key}
                  label={f.label}
                  value={editing ? draft[f.key] : userProfile[f.key]}
                  onChange={e => setDraft(d => ({ ...d, [f.key]: e.target.value }))}
                  disabled={!editing}
                  fullWidth
                  size="small"
                  sx={fieldSx}
                />
              ))}
            </Box>
          </Box>

          {/* セキュリティセクション */}
          <Box sx={{
            mt: 2, border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
            backgroundColor: cardBg, overflow: 'hidden',
          }}>
            <Box sx={{ px: 2.5, py: 1.5, backgroundColor: COLORS.black }}>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
                セキュリティ
              </Typography>
            </Box>
            <Box sx={{ p: 2.5 }}>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: textSub, mb: 1.5 }}>
                パスワードの変更や二段階認証の設定はシステム管理者にお問い合わせください。
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Box sx={{
                  px: 2, py: 0.75, border: `2px solid ${border}`,
                  backgroundColor: isDark ? '#333' : COLORS.gray,
                  cursor: 'not-allowed', opacity: 0.6,
                }}>
                  <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem', color: textMain }}>
                    パスワード変更
                  </Typography>
                </Box>
                <Box sx={{
                  px: 2, py: 0.75, border: `2px solid ${border}`,
                  backgroundColor: isDark ? '#333' : COLORS.gray,
                  cursor: 'not-allowed', opacity: 0.6,
                }}>
                  <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem', color: textMain }}>
                    二段階認証
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
