import React, { useState } from 'react';
import {
  Drawer, Box, Typography, IconButton, Chip, Avatar,
  LinearProgress, Divider, TextField, Button, Tooltip,
  MenuItem, Select, FormControl, InputLabel,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SendIcon from '@mui/icons-material/Send';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import ArchiveIcon from '@mui/icons-material/Archive';
import UnarchiveIcon from '@mui/icons-material/Unarchive';
import HistoryIcon from '@mui/icons-material/History';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LinkIcon from '@mui/icons-material/Link';
import { useBoardStore } from '../../store/boardStore';
import type { Card, Priority, ActivityEntry } from '../../types';
import { CardMoveModal } from './CardMoveModal';

const PRIORITY_LABELS: Record<Priority, string> = { urgent: '緊急', normal: '通常', low: '低優先' };
const PRIORITY_COLORS: Record<Priority, string> = { urgent: '#E63329', normal: '#1A3A8A', low: '#888' };

// アクティビティタイプ別アイコン
const ACTIVITY_ICON: Partial<Record<ActivityEntry['type'], string>> = {
  created:          '✦',
  moved:            '→',
  updated:          '✎',
  commented:        '💬',
  archived:         '📦',
  unarchived:       '📤',
  deleted:          '✕',
  checklist_done:   '✓',
  due_changed:      '📅',
  assignee_changed: '👤',
  priority_changed: '⚡',
};
const ACTIVITY_COLOR: Partial<Record<ActivityEntry['type'], string>> = {
  created:          '#1A7A4A',
  moved:            '#1A3A8A',
  updated:          '#E6C000',
  commented:        '#7B1FA2',
  archived:         '#888',
  unarchived:       '#607D8B',
  deleted:          '#E63329',
  checklist_done:   '#1A7A4A',
  due_changed:      '#FF6B00',
  assignee_changed: '#1A3A8A',
  priority_changed: '#E63329',
};

// ネジSVG（チェックリスト用）
const ScrewIcon: React.FC<{ done: boolean; size?: number }> = ({ done, size = 16 }) => {
  const angle = done ? 0 : 45;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      <circle cx="8" cy="8" r="7" fill={done ? '#1A7A4A' : '#ddd'} stroke="#111" strokeWidth="1.5" />
      <line
        x1={8 - 5 * Math.cos((angle * Math.PI) / 180)}
        y1={8 - 5 * Math.sin((angle * Math.PI) / 180)}
        x2={8 + 5 * Math.cos((angle * Math.PI) / 180)}
        y2={8 + 5 * Math.sin((angle * Math.PI) / 180)}
        stroke={done ? '#fff' : '#888'} strokeWidth="2" strokeLinecap="round"
      />
      <line
        x1={8 - 5 * Math.cos(((angle + 90) * Math.PI) / 180)}
        y1={8 - 5 * Math.sin(((angle + 90) * Math.PI) / 180)}
        x2={8 + 5 * Math.cos(((angle + 90) * Math.PI) / 180)}
        y2={8 + 5 * Math.sin(((angle + 90) * Math.PI) / 180)}
        stroke={done ? '#fff' : '#888'} strokeWidth="2" strokeLinecap="round"
      />
    </svg>
  );
};

interface Props {
  cardId: string | null;
  onClose: () => void;
}

const CardDetailDrawer: React.FC<Props> = ({ cardId, onClose }) => {
    const { board, users,
    toggleChecklistItem, addChecklistItem, deleteChecklistItem,
    addComment, deleteComment, updateComment,
    updateCard, deleteCard, archiveCard, unarchiveCard, setCardBlockedBy,
  } = useBoardStore();

  const card: Card | undefined = board.cards.find(c => c.id === cardId);

  const [newItem,       setNewItem]       = useState('');
  const [newComment,    setNewComment]    = useState('');
  const [editingTitle,  setEditingTitle]  = useState(false);
  const [titleDraft,    setTitleDraft]    = useState('');
  const [editingDesc,   setEditingDesc]   = useState(false);
  const [descDraft,     setDescDraft]     = useState('');
  const [editingMeta,   setEditingMeta]   = useState(false);
  const [metaDraft,     setMetaDraft]     = useState<Partial<Card>>({});
  const [newTag,        setNewTag]        = useState('');
  const [showActivity,  setShowActivity]  = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [commentEditDraft, setCommentEditDraft] = useState('');
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);
  const [editingBlockedBy, setEditingBlockedBy] = useState(false);
  const [blockedByDraft, setBlockedByDraft] = useState<string[]>([]);

  if (!card) return null;

  const assignee   = users.find(u => u.id === card.assigneeId);
  const doneItems  = card.checklist.filter(i => i.done).length;
  const totalItems = card.checklist.length;
  const isOverdue  = card.dueDate && card.dueDate < new Date().toISOString().slice(0, 10);
  const activity   = [...(card.activity ?? [])].reverse(); // 新しい順

  const handleCopyUrl = () => {
    const url = `${window.location.origin}/board?card=${card.id}`;
    navigator.clipboard.writeText(url).then(() => { setUrlCopied(true); setTimeout(() => setUrlCopied(false), 2000); });
  };

  const handleAddItem    = () => { if (newItem.trim()) { addChecklistItem(card.id, newItem.trim()); setNewItem(''); } };
  const handleAddComment = () => { if (newComment.trim()) { addComment(card.id, newComment.trim()); setNewComment(''); } };
  const handleDeleteCard = () => { deleteCard(card.id); onClose(); };
  const handleTitleSave  = () => { if (titleDraft.trim()) updateCard(card.id, { title: titleDraft.trim() }); setEditingTitle(false); };
  const handleDescSave   = () => { updateCard(card.id, { description: descDraft }); setEditingDesc(false); };

  const openMetaEdit = () => {
    setMetaDraft({
      priority: card.priority,
      assigneeId: card.assigneeId,
      dueDate: card.dueDate ?? '',
      tags: [...(card.tags ?? [])],
    });
    setEditingMeta(true);
  };
  const saveMetaEdit = () => { updateCard(card.id, metaDraft); setEditingMeta(false); };

  const toggleLabel = (color: string) => {
    const labels = [...(metaDraft.labelIds ?? [])];
    const idx = labels.indexOf(color);
    if (idx >= 0) labels.splice(idx, 1);
    else labels.push(color);
    setMetaDraft(d => ({ ...d, labelIds: labels }));
  };

  const addTag = () => {
    const t = newTag.trim();
    if (!t) return;
    const tags = [...(metaDraft.tags ?? [])];
    if (!tags.includes(t)) tags.push(t);
    setMetaDraft(d => ({ ...d, tags }));
    setNewTag('');
  };
  const removeTag = (t: string) => {
    setMetaDraft(d => ({ ...d, tags: (d.tags ?? []).filter(x => x !== t) }));
  };

  const sectionTitle = (label: string) => (
    <Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: '#555', mb: 1, mt: 2 }}>
      {label}
    </Typography>
  );

  return (
    <>
    <Drawer
      anchor="right"
      open={Boolean(cardId)}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100vw', sm: 480 },
            border: 'none',
            borderLeft: '3px solid #111',
            background: '#FAFAFA',
            display: 'flex',
            flexDirection: 'column',
          },
        },
      }}
    >
      {/* ===== ヘッダー ===== */}
      <Box sx={{ background: '#111', color: '#FFD600', px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.85rem', letterSpacing: 1 }}>
            {card.taskId}
          </Typography>
          <Chip
            label={PRIORITY_LABELS[card.priority]}
            size="small"
            sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem', background: PRIORITY_COLORS[card.priority], color: '#fff', borderRadius: 0, height: 20, border: '1.5px solid rgba(255,255,255,0.3)' }}
          />
          {card.archived && (
            <Chip label="アーカイブ済" size="small" sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem', background: '#555', color: '#fff', borderRadius: 0, height: 20 }} />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {/* URLコピー */}
          <Tooltip title={urlCopied ? 'コピーしました！' : 'カードURLをコピー'}>
            <IconButton size="small" onClick={handleCopyUrl}
              sx={{ color: urlCopied ? '#1A7A4A' : '#aaa', '&:hover': { background: 'rgba(255,255,255,0.1)', color: '#FFD600' } }}>
              <LinkIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
          {/* 別ボードへコピー/移動 */}
          <Tooltip title="別ボードへコピー / 移動">
            <IconButton size="small" onClick={() => setMoveModalOpen(true)}
              sx={{ color: '#aaa', '&:hover': { background: 'rgba(255,255,255,0.1)', color: '#FFD600' } }}>
              <OpenInNewIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
          {/* アクティビティフィード切替 */}
          <Tooltip title={showActivity ? '詳細に戻る' : 'アクティビティフィードを表示'}>
            <IconButton
              size="small"
              onClick={() => setShowActivity(v => !v)}
              sx={{ color: showActivity ? '#FFD600' : '#aaa', '&:hover': { background: 'rgba(255,255,255,0.1)', color: '#FFD600' } }}
            >
              <HistoryIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title={card.archived ? 'アーカイブを解除' : 'アーカイブ'}>
            <IconButton size="small"
              onClick={() => card.archived ? unarchiveCard(card.id) : archiveCard(card.id)}
              sx={{ color: '#aaa', '&:hover': { background: 'rgba(255,255,255,0.1)', color: '#FFD600' } }}
            >
              {card.archived ? <UnarchiveIcon sx={{ fontSize: 18 }} /> : <ArchiveIcon sx={{ fontSize: 18 }} />}
            </IconButton>
          </Tooltip>
          <Tooltip title="タスクを削除">
            <IconButton size="small" onClick={handleDeleteCard} sx={{ color: '#E63329', '&:hover': { background: 'rgba(230,51,41,0.2)' } }}>
              <DeleteIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
          <IconButton size="small" onClick={onClose} sx={{ color: '#FFD600' }}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      </Box>

      {/* ===== アクティビティフィードパネル ===== */}
      {showActivity ? (
        <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5, py: 2, '&::-webkit-scrollbar': { width: 5 }, '&::-webkit-scrollbar-thumb': { background: '#ccc' } }}>
          <Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.78rem', letterSpacing: 1.5, textTransform: 'uppercase', color: '#555', mb: 1.5 }}>
            アクティビティフィード ({activity.length}件)
          </Typography>
          {activity.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#aaa' }}>
                アクティビティはまだありません
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {activity.map((entry, idx) => {
                const fmt = new Date(entry.createdAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                const isLast = idx === activity.length - 1;
                return (
                  <Box
                    key={entry.id}
                    sx={{ display: 'flex', gap: 1.5, position: 'relative', pb: isLast ? 0 : 1.5 }}
                  >
                    {/* タイムラインライン */}
                    {!isLast && (
                      <Box sx={{
                        position: 'absolute', left: 11, top: 24, bottom: 0,
                        width: 2, backgroundColor: '#e0e0e0',
                      }} />
                    )}
                    {/* アイコン */}
                    <Box sx={{
                      width: 24, height: 24, flexShrink: 0,
                      backgroundColor: ACTIVITY_COLOR[entry.type] ?? '#888',
                      border: '2px solid #111',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.65rem', fontWeight: 900, color: '#fff',
                      zIndex: 1,
                    }}>
                      {ACTIVITY_ICON[entry.type] ?? '■'}
                    </Box>
                    {/* コンテンツ */}
                    <Box sx={{ flex: 1, pt: '2px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.2 }}>
                        <Avatar sx={{ width: 16, height: 16, fontSize: '0.5rem', background: entry.authorColor, color: '#111', fontWeight: 700 }}>
                          {entry.authorInitials}
                        </Avatar>
                        <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.72rem', color: '#333' }}>
                          {entry.authorName}
                        </Typography>
                        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.65rem', color: '#aaa', ml: 'auto' }}>
                          {fmt}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#555', lineHeight: 1.5 }}>
                        {entry.message}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      ) : (
        /* ===== 通常の詳細パネル ===== */
        <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5, pb: 3, '&::-webkit-scrollbar': { width: 5 }, '&::-webkit-scrollbar-thumb': { background: '#ccc' } }}>

          {/* タイトル */}
          <Box sx={{ mt: 2, mb: 1 }}>
            {editingTitle ? (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  value={titleDraft}
                  onChange={e => setTitleDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleTitleSave(); if (e.key === 'Escape') setEditingTitle(false); }}
                  autoFocus fullWidth size="small"
                  sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontWeight: 700, borderRadius: 0, '& fieldset': { borderWidth: 2, borderColor: '#FFD600' } } }}
                />
                <IconButton size="small" onClick={handleTitleSave} sx={{ border: '2px solid #1A7A4A', borderRadius: 0, color: '#1A7A4A' }}>
                  <CheckIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '1rem', lineHeight: 1.4, flex: 1 }}>
                  {card.title}
                </Typography>
                <IconButton size="small" onClick={() => { setTitleDraft(card.title); setEditingTitle(true); }} sx={{ color: '#888', mt: 0.2 }}>
                  <EditIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Box>
            )}
          </Box>

          {/* ===== メタ情報（編集可能） ===== */}
          <Box sx={{ border: '1.5px solid #ddd', p: 1.5, background: '#fff', mb: 1 }}>
            {editingMeta ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {/* 優先度 */}
                <FormControl size="small" fullWidth>
                  <InputLabel sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>優先度</InputLabel>
                  <Select
                    value={metaDraft.priority ?? 'normal'}
                    label="優先度"
                    onChange={e => setMetaDraft(d => ({ ...d, priority: e.target.value as Priority }))}
                    sx={{ fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0 }}
                  >
                    <MenuItem value="urgent">🔴 緊急</MenuItem>
                    <MenuItem value="normal">🟡 通常</MenuItem>
                    <MenuItem value="low">🟢 低優先</MenuItem>
                  </Select>
                </FormControl>

                {/* 担当者 */}
                <FormControl size="small" fullWidth>
                  <InputLabel sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>担当者</InputLabel>
                  <Select
                    value={metaDraft.assigneeId ?? ''}
                    label="担当者"
                    onChange={e => setMetaDraft(d => ({ ...d, assigneeId: e.target.value }))}
                    sx={{ fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0 }}
                  >
                    {users.map(u => (
                      <MenuItem key={u.id} value={u.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ width: 20, height: 20, fontSize: '0.6rem', background: u.color, color: '#111', fontWeight: 700 }}>{u.initials}</Avatar>
                          {u.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* 納期 */}
                <TextField
                  size="small" type="date" label="納期"
                  value={metaDraft.dueDate ?? ''}
                  onChange={e => setMetaDraft(d => ({ ...d, dueDate: e.target.value }))}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0 } }}
                />

                {/* タグ */}
                <Box>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#555', mb: 0.5 }}>タグ</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                    {(metaDraft.tags ?? []).map(t => (
                      <Chip key={t} label={t} size="small" onDelete={() => removeTag(t)}
                        sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: '1.5px solid #111', background: '#F3E5F5', height: 22 }} />
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <TextField
                      size="small" placeholder="タグを追加..." value={newTag}
                      onChange={e => setNewTag(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addTag()}
                      sx={{ flex: 1, '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.78rem', borderRadius: 0 } }}
                    />
                    <Button size="small" onClick={addTag} sx={{ border: '2px solid #111', borderRadius: 0, minWidth: 36, px: 1, color: '#111', '&:hover': { background: '#FFD600' } }}>
                      <AddIcon sx={{ fontSize: 14 }} />
                    </Button>
                  </Box>
                </Box>

                {/* カラーラベル（ボードのラベル一覧から選択） */}
                <Box>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#555', mb: 0.5 }}>ラベル</Typography>
                  {board.labels && board.labels.length > 0 ? (
                    <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {board.labels.map(lbl => {
                        const selected = (metaDraft.labelIds ?? []).includes(lbl.id);
                        return (
                          <Tooltip key={lbl.id} title={lbl.name}>
                            <Box
                              onClick={() => toggleLabel(lbl.id)}
                              sx={{
                                width: 28, height: 18,
                                backgroundColor: lbl.color,
                                border: selected ? '3px solid #111' : '1.5px solid #ccc',
                                cursor: 'pointer',
                                boxShadow: selected ? '2px 2px 0 #111' : 'none',
                                transition: 'none',
                              }}
                            />
                          </Tooltip>
                        );
                      })}
                    </Box>
                  ) : (
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#aaa', fontStyle: 'italic' }}>
                      ラベルがありません（ツールバーから追加）
                    </Typography>
                  )}
                </Box>

                {/* 保存/キャンセル */}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="contained" onClick={saveMetaEdit}
                    sx={{ borderRadius: 0, fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, border: '2px solid #111', boxShadow: '2px 2px 0 #111', background: '#FFD600', color: '#111', '&:hover': { background: '#E6C000' }, transition: 'none' }}>
                    保存
                  </Button>
                  <Button size="small" onClick={() => setEditingMeta(false)}
                    sx={{ borderRadius: 0, fontFamily: 'monospace', fontSize: '0.75rem', border: '2px solid #ccc', color: '#555', '&:hover': { background: '#f0f0f0' }, transition: 'none' }}>
                    キャンセル
                  </Button>
                </Box>
              </Box>
            ) : (
              <Box>
                {/* カラーラベル表示 */}
                {card.labelIds && card.labelIds.length > 0 && (
                  <Box sx={{ display: 'flex', gap: '4px', mb: 1 }}>
                    {card.labelIds.map((labelId: string) => {
                      const lbl = board.labels?.find(l => l.id === labelId);
                      if (!lbl) return null;
                      return <Box key={labelId} sx={{ width: 32, height: 8, backgroundColor: lbl.color, border: '1px solid #111' }} />;
                    })}
                  </Box>
                )}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 0.5 }}>
                  {card.tags.map(t => (
                    <Chip key={t} label={t} size="small"
                      sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: '1.5px solid #111', background: '#F3E5F5', height: 20 }} />
                  ))}
                </Box>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 0.5 }}>
                  {assignee && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                      <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem', background: assignee.color, color: '#111', fontWeight: 700 }}>{assignee.initials}</Avatar>
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#333' }}>{assignee.name}</Typography>
                    </Box>
                  )}
                  {card.dueDate && (
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: isOverdue ? '#E63329' : '#555', fontWeight: isOverdue ? 700 : 400 }}>
                      {isOverdue ? '⚠ ' : ''}納期: {card.dueDate}
                    </Typography>
                  )}
                </Box>
                <Button size="small" startIcon={<EditIcon sx={{ fontSize: 12 }} />} onClick={openMetaEdit}
                  sx={{ mt: 1, borderRadius: 0, fontFamily: 'monospace', fontSize: '0.72rem', border: '1.5px solid #ccc', color: '#555', '&:hover': { background: '#f0f0f0', borderColor: '#111' }, transition: 'none' }}>
                  編集
                </Button>
              </Box>
            )}
          </Box>

          {/* 依存関係 */}
          {(() => {
            const blockedByCards = (card.blockedBy ?? []).map(id => board.cards.find(c => c.id === id)).filter(Boolean) as Card[];
            const blocksCards = (card.blocks ?? []).map(id => board.cards.find(c => c.id === id)).filter(Boolean) as Card[];
            const otherCards = board.cards.filter(c => c.id !== card.id && !c.archived);
            return (
              <>
                {sectionTitle('依存関係')}
                <Box sx={{ border: '1.5px solid #ddd', p: 1.5, background: '#fff', mb: 2 }}>
                  {blockedByCards.length > 0 && (
                    <Box sx={{ mb: 1 }}>
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: '#E63329', fontWeight: 700, mb: 0.5 }}>⛔ このカードは以下を待っています</Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.4 }}>
                        {blockedByCards.map(dep => (
                          <Box key={dep.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.8, p: '4px 8px', background: '#FFF3F3', border: '1.5px solid #E63329' }}>
                            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#E63329', fontWeight: 700, minWidth: 70 }}>{dep.taskId}</Typography>
                            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#333', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dep.title}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}
                  {blocksCards.length > 0 && (
                    <Box sx={{ mb: 1 }}>
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: '#E67E00', fontWeight: 700, mb: 0.5 }}>🔒 以下のカードがこれを待っています</Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.4 }}>
                        {blocksCards.map(dep => (
                          <Box key={dep.id} sx={{ display: 'flex', alignItems: 'center', gap: 0.8, p: '4px 8px', background: '#FFF8E1', border: '1.5px solid #E67E00' }}>
                            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#E67E00', fontWeight: 700, minWidth: 70 }}>{dep.taskId}</Typography>
                            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#333', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dep.title}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}
                  {editingBlockedBy ? (
                    <Box sx={{ mt: 1 }}>
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: '#555', mb: 0.5 }}>「このカードは以下を待っている」カードを選択:</Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3, maxHeight: 160, overflowY: 'auto', mb: 1 }}>
                        {otherCards.map(c => {
                          const selected = blockedByDraft.includes(c.id);
                          return (
                            <Box
                              key={c.id}
                              onClick={() => setBlockedByDraft(prev => selected ? prev.filter(id => id !== c.id) : [...prev, c.id])}
                              sx={{ display: 'flex', alignItems: 'center', gap: 0.8, p: '4px 8px', cursor: 'pointer', border: `1.5px solid ${selected ? '#E63329' : '#ddd'}`, background: selected ? '#FFF3F3' : '#fafafa', '&:hover': { borderColor: '#111', background: '#FFFDE7' } }}
                            >
                              <Box sx={{ width: 12, height: 12, border: '2px solid #111', background: selected ? '#E63329' : '#fff', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: '#fff' }}>{selected ? '✓' : ''}</Box>
                              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: '#888', minWidth: 60 }}>{c.taskId}</Typography>
                              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#333', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</Typography>
                            </Box>
                          );
                        })}
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button size="small" onClick={() => { setCardBlockedBy(card.id, blockedByDraft); setEditingBlockedBy(false); }}
                          sx={{ borderRadius: 0, fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: 700, border: '2px solid #111', background: '#FFD600', color: '#111', '&:hover': { background: '#E6C000' }, transition: 'none' }}>保存</Button>
                        <Button size="small" onClick={() => setEditingBlockedBy(false)}
                          sx={{ borderRadius: 0, fontFamily: 'monospace', fontSize: '0.72rem', border: '2px solid #ccc', color: '#555', '&:hover': { background: '#f0f0f0' }, transition: 'none' }}>キャンセル</Button>
                      </Box>
                    </Box>
                  ) : (
                    <Button size="small" startIcon={<EditIcon sx={{ fontSize: 12 }} />}
                      onClick={() => { setBlockedByDraft([...(card.blockedBy ?? [])]); setEditingBlockedBy(true); }}
                      sx={{ mt: blockedByCards.length > 0 || blocksCards.length > 0 ? 0.5 : 0, borderRadius: 0, fontFamily: 'monospace', fontSize: '0.72rem', border: '1.5px solid #ccc', color: '#555', '&:hover': { background: '#f0f0f0', borderColor: '#111' }, transition: 'none' }}>
                      依存関係を編集
                    </Button>
                  )}
                </Box>
              </>
            );
          })()}

          {/* カスタムフィールド */}
          {(board.customFields ?? []).length > 0 && (
            <>
              {sectionTitle('カスタムフィールド')}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                {(board.customFields ?? []).map(field => {
                  const val = (card.customFieldValues ?? {})[field.id];
                  return (
                    <Box key={field.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, border: '1.5px solid #ddd', px: 1.2, py: 0.8, background: '#fff' }}>
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 700, color: '#555', minWidth: 80 }}>
                        {field.name}
                      </Typography>
                      {field.type === 'checkbox' ? (
                        <Box
                          onClick={() => {
                            const next = { ...(card.customFieldValues ?? {}), [field.id]: !val };
                            updateCard(card.id, { customFieldValues: next });
                          }}
                          sx={{ width: 18, height: 18, border: '2px solid #111', background: val ? '#FFD600' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 900 }}
                        >
                          {val ? '✓' : ''}
                        </Box>
                      ) : field.type === 'select' ? (
                        <Select
                          size="small"
                          value={String(val ?? '')}
                          onChange={e => {
                            const next = { ...(card.customFieldValues ?? {}), [field.id]: e.target.value };
                            updateCard(card.id, { customFieldValues: next });
                          }}
                          displayEmpty
                          sx={{ fontFamily: 'monospace', fontSize: '0.75rem', height: 26, borderRadius: 0, flex: 1, '& .MuiOutlinedInput-notchedOutline': { borderWidth: 1.5 } }}
                        >
                          <MenuItem value="" sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#888' }}>未設定</MenuItem>
                          {(field.options ?? []).map(opt => (
                            <MenuItem key={opt} value={opt} sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{opt}</MenuItem>
                          ))}
                        </Select>
                      ) : (
                        <TextField
                          size="small"
                          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                          value={String(val ?? '')}
                          onChange={e => {
                            const next = { ...(card.customFieldValues ?? {}), [field.id]: e.target.value };
                            updateCard(card.id, { customFieldValues: next });
                          }}
                          slotProps={field.type === 'date' ? { inputLabel: { shrink: true } } : {}}
                          sx={{ flex: 1, '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.75rem', borderRadius: 0, height: 26, '& fieldset': { borderWidth: 1.5 } } }}
                        />
                      )}
                    </Box>
                  );
                })}
              </Box>
            </>
          )}

          {/* 進捗 */}
          {sectionTitle('進捗')}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <LinearProgress
              variant="determinate" value={card.progress}
              sx={{ flex: 1, height: 10, borderRadius: 0, border: '2px solid #111', background: '#ddd',
                '& .MuiLinearProgress-bar': { background: card.progress === 100 ? '#1A7A4A' : card.progress >= 70 ? '#1A3A8A' : '#FFD600', borderRadius: 0 } }}
            />
            <Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.9rem', minWidth: 36 }}>
              {card.progress}%
            </Typography>
          </Box>

          {/* 説明 */}
          {sectionTitle('説明')}
          {editingDesc ? (
            <Box>
              <TextField
                multiline minRows={3} fullWidth autoFocus
                value={descDraft}
                onChange={e => setDescDraft(e.target.value)}
                onKeyDown={e => { if (e.key === 'Escape') setEditingDesc(false); }}
                sx={{ mb: 1, '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.82rem', borderRadius: 0, '& fieldset': { borderWidth: 1.5, borderColor: '#FFD600' } } }}
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" variant="contained" onClick={handleDescSave}
                  sx={{ borderRadius: 0, fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, border: '2px solid #111', boxShadow: '2px 2px 0 #111', background: '#FFD600', color: '#111', '&:hover': { background: '#E6C000' }, transition: 'none' }}>
                  保存
                </Button>
                <Button size="small" onClick={() => setEditingDesc(false)}
                  sx={{ borderRadius: 0, fontFamily: 'monospace', fontSize: '0.75rem', border: '2px solid #ccc', color: '#555', '&:hover': { background: '#f0f0f0' }, transition: 'none' }}>
                  キャンセル
                </Button>
              </Box>
            </Box>
          ) : (
            <Box
              onClick={() => { setDescDraft(card.description ?? ''); setEditingDesc(true); }}
              sx={{ p: 1, border: '1.5px dashed #ccc', cursor: 'text', minHeight: 40, '&:hover': { borderColor: '#111', background: '#FFFDE7' } }}
            >
              {card.description ? (
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#444', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                  {card.description}
                </Typography>
              ) : (
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#bbb', fontStyle: 'italic' }}>
                  クリックして説明を追加...
                </Typography>
              )}
            </Box>
          )}

          <Divider sx={{ my: 2, borderColor: '#ddd' }} />

          {/* チェックリスト */}
          {sectionTitle(`チェックリスト ${doneItems}/${totalItems}`)}
          {totalItems > 0 && (
            <LinearProgress
              variant="determinate"
              value={totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0}
              sx={{ mb: 1.5, height: 6, borderRadius: 0, border: '1.5px solid #111', background: '#ddd',
                '& .MuiLinearProgress-bar': { background: '#1A7A4A', borderRadius: 0 } }}
            />
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
            {card.checklist.map(item => (
              <Box
                key={item.id}
                sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 0.8, border: '1.5px solid #ddd', background: item.done ? '#F1F8E9' : '#fff', cursor: 'pointer', '&:hover': { borderColor: '#111', background: item.done ? '#E8F5E9' : '#FFFDE7' } }}
                onClick={() => toggleChecklistItem(card.id, item.id)}
              >
                <ScrewIcon done={item.done} />
                <Typography sx={{ fontFamily: 'monospace', fontSize: '0.82rem', flex: 1, textDecoration: item.done ? 'line-through' : 'none', color: item.done ? '#888' : '#111' }}>
                  {item.label}
                </Typography>
                <IconButton size="small" onClick={e => { e.stopPropagation(); deleteChecklistItem(card.id, item.id); }} sx={{ color: '#ccc', '&:hover': { color: '#E63329' }, p: 0.3 }}>
                  <CloseIcon sx={{ fontSize: 12 }} />
                </IconButton>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <TextField
              size="small" placeholder="項目を追加..." value={newItem}
              onChange={e => setNewItem(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddItem()}
              fullWidth
              sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.8rem', borderRadius: 0, '& fieldset': { borderWidth: 1.5, borderColor: '#ccc' } } }}
            />
            <Button size="small" onClick={handleAddItem}
              sx={{ border: '2px solid #111', borderRadius: 0, minWidth: 36, px: 1, color: '#111', '&:hover': { background: '#FFD600' } }}>
              <AddIcon sx={{ fontSize: 16 }} />
            </Button>
          </Box>

          <Divider sx={{ my: 2, borderColor: '#ddd' }} />

          {/* コメント */}
          {sectionTitle(`コメント (${card.comments.length})`)}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {card.comments.map(cm => {
              const fmt = new Date(cm.createdAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
              const isEditing = editingCommentId === cm.id;
              return (
                <Box key={cm.id} sx={{ border: '1.5px solid #ddd', p: 1.2, background: '#fff', position: 'relative' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.5 }}>
                    <Avatar sx={{ width: 20, height: 20, fontSize: '0.6rem', background: cm.authorColor, color: '#111', fontWeight: 700 }}>{cm.authorInitials}</Avatar>
                    <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.78rem' }}>{cm.authorName}</Typography>
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#888', ml: 'auto' }}>{fmt}</Typography>
                    {/* 編集ボタン */}
                    <IconButton size="small"
                      onClick={() => { setEditingCommentId(cm.id); setCommentEditDraft(cm.body); }}
                      sx={{ color: '#ccc', '&:hover': { color: '#1A3A8A' }, p: 0.2 }}>
                      <EditIcon sx={{ fontSize: 11 }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => deleteComment(card.id, cm.id)} sx={{ color: '#ccc', '&:hover': { color: '#E63329' }, p: 0.2 }}>
                      <CloseIcon sx={{ fontSize: 11 }} />
                    </IconButton>
                  </Box>
                  {isEditing ? (
                    <Box>
                      <TextField
                        size="small" fullWidth multiline maxRows={4}
                        value={commentEditDraft}
                        onChange={e => setCommentEditDraft(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            if (commentEditDraft.trim()) {
                              updateComment(card.id, cm.id, commentEditDraft.trim());
                              setEditingCommentId(null);
                            }
                          }
                          if (e.key === 'Escape') setEditingCommentId(null);
                        }}
                        autoFocus
                        sx={{ mb: 0.8, '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.8rem', borderRadius: 0, '& fieldset': { borderWidth: 1.5 } } }}
                      />
                      <Box sx={{ display: 'flex', gap: 0.8 }}>
                        <Button size="small"
                          onClick={() => { if (commentEditDraft.trim()) { updateComment(card.id, cm.id, commentEditDraft.trim()); setEditingCommentId(null); } }}
                          sx={{ border: '1.5px solid #111', borderRadius: 0, fontFamily: 'monospace', fontSize: '0.68rem', fontWeight: 700, color: '#111', px: 1, py: 0.2, '&:hover': { background: '#FFD600' }, transition: 'none' }}>
                          <CheckIcon sx={{ fontSize: 13, mr: 0.3 }} /> 保存
                        </Button>
                        <Button size="small"
                          onClick={() => setEditingCommentId(null)}
                          sx={{ border: '1.5px solid #ccc', borderRadius: 0, fontFamily: 'monospace', fontSize: '0.68rem', color: '#888', px: 1, py: 0.2, transition: 'none' }}>
                          キャンセル
                        </Button>
                      </Box>
                    </Box>
                  ) : (
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#333', lineHeight: 1.6 }}>
                      {cm.body}
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Box>
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
            <TextField
              size="small" placeholder="コメントを入力..." value={newComment}
              onChange={e => setNewComment(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleAddComment()}
              multiline maxRows={4} fullWidth
              sx={{ '& .MuiOutlinedInput-root': { fontFamily: 'monospace', fontSize: '0.8rem', borderRadius: 0, '& fieldset': { borderWidth: 1.5, borderColor: '#ccc' } } }}
            />
            <Button size="small" onClick={handleAddComment}
              sx={{ border: '2px solid #111', borderRadius: 0, minWidth: 36, px: 1, color: '#111', alignSelf: 'flex-end', '&:hover': { background: '#FFD600' } }}>
              <SendIcon sx={{ fontSize: 16 }} />
            </Button>
          </Box>

          {/* アクティビティプレビュー（最新3件） */}
          {activity.length > 0 && (
            <>
              <Divider sx={{ my: 2, borderColor: '#ddd' }} />
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                {sectionTitle(`最近のアクティビティ`)}
                <Button
                  size="small"
                  onClick={() => setShowActivity(true)}
                  sx={{ fontFamily: 'monospace', fontSize: '0.65rem', border: '1.5px solid #ccc', borderRadius: 0, color: '#555', '&:hover': { background: '#f0f0f0' }, transition: 'none', mb: 1 }}
                >
                  すべて表示 ({activity.length})
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                {activity.slice(0, 3).map(entry => {
                  const fmt = new Date(entry.createdAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                  return (
                    <Box key={entry.id} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', p: '6px 8px', border: '1px solid #eee', background: '#fff' }}>
                      <Box sx={{
                        width: 18, height: 18, flexShrink: 0, mt: '1px',
                        backgroundColor: ACTIVITY_COLOR[entry.type] ?? '#888',
                        border: '1.5px solid #111',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.55rem', color: '#fff',
                      }}>
                        {ACTIVITY_ICON[entry.type] ?? '■'}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#444' }}>
                          <strong>{entry.authorName}</strong>　{entry.message}
                        </Typography>
                        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.62rem', color: '#aaa' }}>{fmt}</Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </>
          )}
        </Box>
      )}
    </Drawer>

    {/* ===== 別ボードへコピー/移動モーダル ===== */}
    <CardMoveModal
      open={moveModalOpen}
      cardId={cardId}
      onClose={() => setMoveModalOpen(false)}
    />
    </>
  );
};

export default CardDetailDrawer;
