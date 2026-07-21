import { useRef, useState } from 'react';
import {
  Box, Typography, Button, Divider, Dialog, DialogTitle,
  DialogContent, DialogActions, useTheme, TextField, Chip,
} from '@mui/material';
import {
  Settings, Download, Upload, DeleteForever, ContentCopy,
  WarningAmber, CheckCircle, Info,
} from '@mui/icons-material';
import { useBoardStore } from '../store/boardStore';
import { COLORS } from '../styles/theme';

// ============================================================
// SystemSettingsPage — システム設定画面
// ============================================================

const VERSION = '1.0.0';
const BUILD_DATE = '2026-07-16';

export const SystemSettingsPage = () => {
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const { boards, board, exportJson, importJson, exportCsv, duplicateBoard, resetAllData } = useBoardStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importMsg, setImportMsg] = useState('');

  const bg       = isDark ? '#1A1A1A' : COLORS.bg;
  const cardBg   = isDark ? '#2A2A2A' : COLORS.white;
  const border   = isDark ? '#EEEEEE' : COLORS.black;
  const textMain = isDark ? '#EEEEEE' : COLORS.black;
  const textSub  = isDark ? '#888888' : COLORS.grayDark;

  const sectionCard = (title: string, children: React.ReactNode) => (
    <Box sx={{
      border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
      backgroundColor: cardBg, overflow: 'hidden', mb: 2.5,
    }}>
      <Box sx={{ px: 2.5, py: 1.5, backgroundColor: COLORS.black }}>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: 2.5 }}>
        {children}
      </Box>
    </Box>
  );

  const actionBtn = (
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    variant: 'primary' | 'secondary' | 'danger' = 'secondary',
  ) => {
    const bgColor = variant === 'primary' ? COLORS.yellow : variant === 'danger' ? COLORS.red : (isDark ? '#333' : COLORS.gray);
    const color   = variant === 'primary' ? COLORS.black : variant === 'danger' ? '#fff' : textMain;
    return (
      <Button
        startIcon={icon}
        onClick={onClick}
        sx={{
          fontFamily: 'monospace', fontWeight: 700, fontSize: '0.78rem',
          color, backgroundColor: bgColor,
          border: `2px solid ${border}`,
          borderRadius: 0, py: 0.75, px: 2,
          boxShadow: `3px 3px 0 ${border}`,
          '&:hover': {
            backgroundColor: variant === 'primary' ? COLORS.yellowDark : variant === 'danger' ? '#C62828' : (isDark ? '#444' : COLORS.grayMid),
            transform: 'translate(-1px, -1px)',
            boxShadow: `4px 4px 0 ${border}`,
          },
          transition: 'all 0.1s',
        }}
      >
        {label}
      </Button>
    );
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importJson(file);
      setImportStatus('success');
      setImportMsg(`${file.name} を正常にインポートしました`);
    } catch (err) {
      setImportStatus('error');
      setImportMsg(`インポートに失敗しました: ${(err as Error).message}`);
    }
    e.target.value = '';
    setTimeout(() => setImportStatus('idle'), 4000);
  };

  const handleReset = () => {
    if (resetConfirmText !== 'RESET') return;
    resetAllData();
    setResetDialogOpen(false);
    setResetConfirmText('');
  };

  const totalCards = boards.reduce((sum, b) => sum + b.cards.length, 0);
  const archivedCards = boards.reduce((sum, b) => sum + b.cards.filter(c => c.archived).length, 0);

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
          <Settings sx={{ fontSize: 20, color: COLORS.black }} />
        </Box>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.1rem', color: textMain, letterSpacing: '0.05em' }}>
          システム設定
        </Typography>
      </Box>

      {/* データ概要 */}
      {sectionCard('データ概要', (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 1.5 }}>
          {[
            { label: 'ボード数',     value: boards.length,  color: COLORS.blue },
            { label: '総カード数',   value: totalCards,     color: COLORS.green },
            { label: 'アーカイブ数', value: archivedCards,  color: COLORS.grayDark },
            { label: '現在のボード', value: board.columns.length + 'カラム', color: COLORS.yellow },
          ].map(stat => (
            <Box key={stat.label} sx={{
              border: `2px solid ${border}`, p: 1.5,
              backgroundColor: isDark ? '#1E1E1E' : COLORS.bgAlt,
            }}>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.4rem', color: stat.color }}>
                {stat.value}
              </Typography>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub, mt: 0.25 }}>
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>
      ))}

      {/* データエクスポート */}
      {sectionCard('データエクスポート', (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain, mb: 0.5 }}>
                JSONエクスポート
              </Typography>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: textSub }}>
                全ボードのデータをJSONファイルとして保存します。バックアップや別環境への移行に使用します。
              </Typography>
            </Box>
            {actionBtn('JSONエクスポート', <Download sx={{ fontSize: 16 }} />, exportJson, 'primary')}
          </Box>
          <Divider sx={{ borderColor: isDark ? '#333' : COLORS.gray }} />
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain, mb: 0.5 }}>
                CSVエクスポート
              </Typography>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: textSub }}>
                現在のボードのカードをCSVファイルとして出力します。Excel等での分析に使用します。
              </Typography>
            </Box>
            {actionBtn('CSVエクスポート', <Download sx={{ fontSize: 16 }} />, exportCsv)}
          </Box>
        </Box>
      ))}

      {/* データインポート */}
      {sectionCard('データインポート', (
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap', mb: 2 }}>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain, mb: 0.5 }}>
                JSONインポート
              </Typography>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: textSub }}>
                JSONファイルからデータを復元します。現在のデータは上書きされます。
              </Typography>
            </Box>
            {actionBtn('JSONインポート', <Upload sx={{ fontSize: 16 }} />, () => fileInputRef.current?.click())}
          </Box>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />
          {importStatus !== 'idle' && (
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: 1,
              p: 1.5, border: `2px solid ${importStatus === 'success' ? COLORS.green : COLORS.red}`,
              backgroundColor: importStatus === 'success' ? (isDark ? '#1A2E1A' : '#E8F5E9') : (isDark ? '#2E1A1A' : '#FFEBEE'),
            }}>
              {importStatus === 'success'
                ? <CheckCircle sx={{ fontSize: 16, color: COLORS.green }} />
                : <WarningAmber sx={{ fontSize: 16, color: COLORS.red }} />
              }
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: importStatus === 'success' ? COLORS.green : COLORS.red }}>
                {importMsg}
              </Typography>
            </Box>
          )}
        </Box>
      ))}

      {/* ボード管理 */}
      {sectionCard('ボード管理', (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {boards.map(b => (
            <Box key={b.id} sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              p: 1.5, border: `1.5px solid ${isDark ? '#444' : COLORS.gray}`,
              backgroundColor: b.id === board.id ? (isDark ? '#2D2A1A' : '#FFFDE7') : 'transparent',
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {b.id === board.id && (
                  <Box sx={{ width: 8, height: 8, backgroundColor: COLORS.yellow, border: `1.5px solid ${border}` }} />
                )}
                <Box>
                  <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain }}>
                    {b.name}
                  </Typography>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: textSub }}>
                    {b.cards.length}件のカード / {b.columns.length}カラム
                  </Typography>
                </Box>
              </Box>
              <Button
                startIcon={<ContentCopy sx={{ fontSize: 14 }} />}
                onClick={() => duplicateBoard(b.id)}
                size="small"
                sx={{
                  fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem',
                  color: textMain, border: `1.5px solid ${border}`,
                  borderRadius: 0, py: 0.25, px: 1,
                  '&:hover': { backgroundColor: isDark ? '#333' : COLORS.gray },
                }}
              >
                複製
              </Button>
            </Box>
          ))}
        </Box>
      ))}

      {/* 危険ゾーン */}
      <Box sx={{
        border: `2.5px solid ${COLORS.red}`, boxShadow: `4px 4px 0 ${COLORS.red}`,
        backgroundColor: cardBg, overflow: 'hidden',
      }}>
        <Box sx={{ px: 2.5, py: 1.5, backgroundColor: COLORS.red, display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningAmber sx={{ fontSize: 16, color: '#fff' }} />
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: '#fff', letterSpacing: '0.1em' }}>
            危険ゾーン
          </Typography>
        </Box>
        <Box sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain, mb: 0.5 }}>
                全データリセット
              </Typography>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: textSub }}>
                すべてのボード・カード・設定を削除して初期状態に戻します。この操作は取り消せません。
              </Typography>
            </Box>
            {actionBtn('全データリセット', <DeleteForever sx={{ fontSize: 16 }} />, () => setResetDialogOpen(true), 'danger')}
          </Box>
        </Box>
      </Box>

      {/* バージョン情報 */}
      <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Info sx={{ fontSize: 14, color: textSub }} />
        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub }}>
          FACTFLOW v{VERSION}
        </Typography>
        <Chip label={`Build ${BUILD_DATE}`} size="small" sx={{ fontFamily: 'monospace', fontSize: '0.6rem', borderRadius: 0, backgroundColor: isDark ? '#333' : COLORS.gray, color: textSub }} />
        <Chip label="Neo-Brutalism Theme" size="small" sx={{ fontFamily: 'monospace', fontSize: '0.6rem', borderRadius: 0, backgroundColor: COLORS.yellow, color: COLORS.black }} />
      </Box>

      {/* リセット確認ダイアログ */}
      <Dialog
        open={resetDialogOpen}
        onClose={() => { setResetDialogOpen(false); setResetConfirmText(''); }}
        slotProps={{ paper: {
          sx: {
            borderRadius: 0, border: `3px solid ${COLORS.red}`,
            boxShadow: `6px 6px 0 ${COLORS.red}`,
            backgroundColor: cardBg, minWidth: 360,
          },
        } }}
      >
        <DialogTitle sx={{
          fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '0.95rem',
          color: COLORS.red, backgroundColor: isDark ? '#2E1A1A' : '#FFEBEE',
          borderBottom: `2px solid ${COLORS.red}`,
          display: 'flex', alignItems: 'center', gap: 1,
        }}>
          <WarningAmber sx={{ fontSize: 18 }} />
          全データリセットの確認
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5, pb: 1 }}>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.82rem', color: textMain, mb: 2, lineHeight: 1.7 }}>
            この操作はすべてのボード・カード・設定を完全に削除します。<br />
            <strong>この操作は取り消せません。</strong>
          </Typography>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: textSub, mb: 1 }}>
            確認のため「<strong style={{ color: COLORS.red }}>RESET</strong>」と入力してください:
          </Typography>
          <TextField
            value={resetConfirmText}
            onChange={e => setResetConfirmText(e.target.value)}
            size="small"
            fullWidth
            placeholder="RESET"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 0, fontFamily: '"Space Mono", monospace', fontWeight: 700,
                '& fieldset': { borderColor: COLORS.red, borderWidth: '2px' },
                '&.Mui-focused fieldset': { borderColor: COLORS.red },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => { setResetDialogOpen(false); setResetConfirmText(''); }}
            sx={{
              fontFamily: 'monospace', fontWeight: 700, fontSize: '0.78rem',
              color: textMain, border: `2px solid ${border}`,
              borderRadius: 0, px: 2,
            }}
          >
            キャンセル
          </Button>
          <Button
            onClick={handleReset}
            disabled={resetConfirmText !== 'RESET'}
            sx={{
              fontFamily: 'monospace', fontWeight: 700, fontSize: '0.78rem',
              color: '#fff', backgroundColor: COLORS.red,
              border: `2px solid ${COLORS.red}`,
              borderRadius: 0, px: 2,
              '&:hover': { backgroundColor: '#C62828' },
              '&.Mui-disabled': { opacity: 0.4, color: '#fff', backgroundColor: COLORS.red },
            }}
          >
            リセット実行
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
