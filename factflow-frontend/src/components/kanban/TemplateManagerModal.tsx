import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Typography, Button, TextField, IconButton,
  Chip, Select, MenuItem, FormControl, InputLabel,
  Tooltip, Divider, useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CloseIcon from '@mui/icons-material/Close';
import { useBoardStore } from '../../store/boardStore';
import { COLORS } from '../../styles/theme';
import type { Priority, CardTemplate } from '../../types';

// ============================================================
// TemplateManagerModal — カードテンプレート管理
// ============================================================

interface Props {
  open: boolean;
  onClose: () => void;
}

const PRIORITY_LABELS: Record<Priority, string> = { urgent: '緊急', normal: '通常', low: '低優先' };
const PRIORITY_COLORS: Record<Priority, string> = { urgent: '#E63329', normal: '#1A3A8A', low: '#888' };

const DEFAULT_ICONS = ['🔧', '🔩', '⚙️', '🛠️', '🔨', '📋', '✅', '🚨', '📦', '🏭'];

export const TemplateManagerModal: React.FC<Props> = ({ open, onClose }) => {
  const { board, addTemplate, deleteTemplate, addCardFromTemplate } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<{
    name: string;
    icon: string;
    title: string;
    description: string;
    priority: Priority;
    tags: string;
    checklistItems: string;
  }>({
    name: '',
    icon: '🔧',
    title: '',
    description: '',
    priority: 'normal',
    tags: '',
    checklistItems: '',
  });

  const [applyTarget, setApplyTarget] = useState<Record<string, string>>({});

  const bg = isDark ? '#1A1A1A' : COLORS.bg;
  const cardBg = isDark ? '#222' : COLORS.white;
  const textColor = isDark ? '#EEE' : COLORS.black;
  const borderColor = isDark ? '#444' : COLORS.black;
  const grayBg = isDark ? '#2A2A2A' : COLORS.gray;

  const handleCreate = () => {
    if (!draft.name.trim()) return;
    const checklist = draft.checklistItems
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map(label => ({ id: '', label, done: false }));
    const tags = draft.tags.split(/[,\s]+/).map(t => t.trim()).filter(Boolean);

    addTemplate({
      name: draft.name.trim(),
      icon: draft.icon,
      defaults: {
        title: draft.title.trim() || draft.name.trim(),
        description: draft.description.trim(),
        priority: draft.priority,
        tags,
        checklist,
      },
    });
    setDraft({ name: '', icon: '🔧', title: '', description: '', priority: 'normal', tags: '', checklistItems: '' });
    setCreating(false);
  };

  const handleApply = (tpl: CardTemplate) => {
    const colId = applyTarget[tpl.id] ?? board.columns[0]?.id;
    if (!colId) return;
    addCardFromTemplate(colId, tpl.id);
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0,
      background: cardBg, color: textColor,
      '& fieldset': { borderColor, borderWidth: 1.5 },
      '&:hover fieldset': { borderColor: textColor },
    },
    '& .MuiInputLabel-root': { fontFamily: 'monospace', fontSize: '0.8rem', color: isDark ? '#888' : '#555' },
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{ paper: {
        sx: {
          borderRadius: 0,
          border: `3px solid ${textColor}`,
          boxShadow: `8px 8px 0px ${textColor}`,
          background: bg,
        },
      } }}
    >
      <DialogTitle sx={{
        fontFamily: '"Space Mono", monospace', fontWeight: 900,
        fontSize: '1rem', letterSpacing: 2,
        borderBottom: `2px solid ${textColor}`,
        background: isDark ? '#222' : COLORS.yellow,
        color: textColor, display: 'flex', alignItems: 'center',
        pr: 1,
      }}>
        🛠️ カードテンプレート管理
        <Box sx={{ flex: 1 }} />
        <IconButton size="small" onClick={onClose} sx={{ color: textColor }}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, background: bg }}>
        <Box sx={{ display: 'flex', height: '60vh', minHeight: 400 }}>
          {/* テンプレート一覧 */}
          <Box sx={{ flex: 1, borderRight: `2px solid ${borderColor}`, overflow: 'auto', p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1, color: textColor }}>
                テンプレート一覧 ({board.templates.length})
              </Typography>
              <Button
                size="small"
                startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                onClick={() => setCreating(true)}
                sx={{
                  border: `2px solid ${textColor}`, borderRadius: 0,
                  fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 700,
                  color: textColor, background: isDark ? '#333' : COLORS.yellow,
                  transition: 'none',
                  '&:hover': { background: isDark ? '#444' : COLORS.yellowDark },
                }}
              >
                新規作成
              </Button>
            </Box>

            {board.templates.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '2rem' }}>📋</Typography>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: isDark ? '#666' : COLORS.grayDark, mt: 1 }}>
                  テンプレートがありません
                </Typography>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: isDark ? '#555' : COLORS.grayMid }}>
                  「新規作成」から定型タスクを登録してください
                </Typography>
              </Box>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {board.templates.map(tpl => (
                <Box key={tpl.id} sx={{
                  border: `2px solid ${borderColor}`,
                  background: cardBg,
                  p: 1.5,
                  boxShadow: `3px 3px 0px ${borderColor}`,
                }}>
                  {/* ヘッダー */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography sx={{ fontSize: '1.2rem' }}>{tpl.icon ?? '🔧'}</Typography>
                    <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.82rem', color: textColor, flex: 1 }}>
                      {tpl.name}
                    </Typography>
                    <Chip
                      label={PRIORITY_LABELS[tpl.defaults.priority ?? 'normal']}
                      size="small"
                      sx={{
                        height: 18, fontSize: '0.6rem', fontWeight: 700,
                        borderRadius: 0, border: `1.5px solid ${PRIORITY_COLORS[tpl.defaults.priority ?? 'normal']}`,
                        background: 'transparent',
                        color: PRIORITY_COLORS[tpl.defaults.priority ?? 'normal'],
                        '& .MuiChip-label': { px: '5px' },
                      }}
                    />
                    <Tooltip title="削除">
                      <IconButton
                        size="small"
                        onClick={() => deleteTemplate(tpl.id)}
                        sx={{ color: isDark ? '#666' : COLORS.grayMid, '&:hover': { color: COLORS.red }, p: 0.3 }}
                      >
                        <DeleteIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>

                  {/* 説明 */}
                  {tpl.defaults.description && (
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: isDark ? '#888' : COLORS.grayDark, mb: 0.8 }}>
                      {tpl.defaults.description}
                    </Typography>
                  )}

                  {/* チェックリスト件数 */}
                  {(tpl.defaults.checklist?.length ?? 0) > 0 && (
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: isDark ? '#666' : COLORS.grayMid, mb: 0.8 }}>
                      ☑ チェックリスト {tpl.defaults.checklist!.length}件
                    </Typography>
                  )}

                  {/* タグ */}
                  {(tpl.defaults.tags?.length ?? 0) > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                      {tpl.defaults.tags!.map(tag => (
                        <Chip key={tag} label={tag} size="small" sx={{
                          height: 16, fontSize: '0.6rem', borderRadius: 0,
                          border: `1px solid ${borderColor}`, background: grayBg,
                          color: textColor, '& .MuiChip-label': { px: '4px' },
                        }} />
                      ))}
                    </Box>
                  )}

                  {/* 適用 */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 1 }}>
                    <FormControl size="small" sx={{ flex: 1 }}>
                      <Select
                        value={applyTarget[tpl.id] ?? board.columns[0]?.id ?? ''}
                        onChange={e => setApplyTarget(prev => ({ ...prev, [tpl.id]: e.target.value }))}
                        sx={{
                          fontFamily: 'monospace', fontSize: '0.7rem', height: 28, borderRadius: 0,
                          background: grayBg, color: textColor,
                          '& .MuiOutlinedInput-notchedOutline': { borderColor, borderWidth: 1.5, borderRadius: 0 },
                          '& .MuiSelect-icon': { color: textColor },
                        }}
                      >
                        {board.columns.map(col => (
                          <MenuItem key={col.id} value={col.id} sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>
                            {col.title}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <Button
                      size="small"
                      startIcon={<ContentCopyIcon sx={{ fontSize: 13 }} />}
                      onClick={() => handleApply(tpl)}
                      sx={{
                        border: `2px solid ${textColor}`, borderRadius: 0,
                        fontFamily: 'monospace', fontSize: '0.68rem', fontWeight: 700,
                        color: textColor, background: isDark ? '#333' : COLORS.yellow,
                        transition: 'none', px: 1, py: 0.3,
                        '&:hover': { background: isDark ? '#444' : COLORS.yellowDark },
                      }}
                    >
                      適用
                    </Button>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>

          {/* 新規作成フォーム */}
          {creating && (
            <Box sx={{ width: 320, flexShrink: 0, overflow: 'auto', p: 2, background: isDark ? '#1E1E1E' : COLORS.bgAlt }}>
              <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1, color: textColor, mb: 2 }}>
                新規テンプレート
              </Typography>

              {/* アイコン選択 */}
              <Box sx={{ mb: 1.5 }}>
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: isDark ? '#888' : '#555', mb: 0.5 }}>アイコン</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {DEFAULT_ICONS.map(icon => (
                    <Box
                      key={icon}
                      onClick={() => setDraft(d => ({ ...d, icon }))}
                      sx={{
                        width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.1rem', cursor: 'pointer',
                        border: draft.icon === icon ? `2px solid ${textColor}` : `1px solid ${borderColor}`,
                        background: draft.icon === icon ? (isDark ? '#333' : COLORS.yellow) : 'transparent',
                      }}
                    >
                      {icon}
                    </Box>
                  ))}
                </Box>
              </Box>

              <TextField
                label="テンプレート名 *"
                value={draft.name}
                onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
                size="small" fullWidth sx={{ ...inputSx, mb: 1.5 }}
              />
              <TextField
                label="カードタイトル（省略時=テンプレート名）"
                value={draft.title}
                onChange={e => setDraft(d => ({ ...d, title: e.target.value }))}
                size="small" fullWidth sx={{ ...inputSx, mb: 1.5 }}
              />
              <TextField
                label="説明"
                value={draft.description}
                onChange={e => setDraft(d => ({ ...d, description: e.target.value }))}
                size="small" fullWidth multiline rows={2} sx={{ ...inputSx, mb: 1.5 }}
              />

              <FormControl size="small" fullWidth sx={{ mb: 1.5 }}>
                <InputLabel sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: isDark ? '#888' : '#555' }}>優先度</InputLabel>
                <Select
                  value={draft.priority}
                  label="優先度"
                  onChange={e => setDraft(d => ({ ...d, priority: e.target.value as Priority }))}
                  sx={{
                    fontFamily: 'monospace', fontSize: '0.8rem', borderRadius: 0,
                    background: cardBg, color: textColor,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor, borderWidth: 1.5, borderRadius: 0 },
                    '& .MuiSelect-icon': { color: textColor },
                  }}
                >
                  <MenuItem value="urgent" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: COLORS.red }}>緊急</MenuItem>
                  <MenuItem value="normal" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>通常</MenuItem>
                  <MenuItem value="low"    sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: COLORS.grayDark }}>低優先</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="タグ（カンマ区切り）"
                value={draft.tags}
                onChange={e => setDraft(d => ({ ...d, tags: e.target.value }))}
                size="small" fullWidth sx={{ ...inputSx, mb: 1.5 }}
                placeholder="塗装, 検査, 段取り"
              />

              <TextField
                label="チェックリスト（1行1項目）"
                value={draft.checklistItems}
                onChange={e => setDraft(d => ({ ...d, checklistItems: e.target.value }))}
                size="small" fullWidth multiline rows={4} sx={{ ...inputSx, mb: 2 }}
                placeholder={"準備確認\n材料確認\n作業実施\n後片付け"}
              />

              <Divider sx={{ borderColor, mb: 2 }} />

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  fullWidth
                  onClick={handleCreate}
                  disabled={!draft.name.trim()}
                  sx={{
                    border: `2px solid ${textColor}`, borderRadius: 0,
                    fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700,
                    color: textColor, background: isDark ? '#333' : COLORS.yellow,
                    transition: 'none',
                    '&:hover': { background: isDark ? '#444' : COLORS.yellowDark },
                    '&:disabled': { opacity: 0.4 },
                  }}
                >
                  作成
                </Button>
                <Button
                  onClick={() => setCreating(false)}
                  sx={{
                    border: `2px solid ${borderColor}`, borderRadius: 0,
                    fontFamily: 'monospace', fontSize: '0.75rem',
                    color: isDark ? '#888' : COLORS.grayDark,
                    transition: 'none',
                    '&:hover': { background: grayBg },
                  }}
                >
                  キャンセル
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ borderTop: `2px solid ${borderColor}`, background: isDark ? '#222' : COLORS.gray, px: 2, py: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            border: `2px solid ${borderColor}`, borderRadius: 0,
            fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700,
            color: textColor, transition: 'none',
            '&:hover': { background: grayBg },
          }}
        >
          閉じる
        </Button>
      </DialogActions>
    </Dialog>
  );
};
