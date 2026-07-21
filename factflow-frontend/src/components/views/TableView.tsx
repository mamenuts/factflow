import { useState } from 'react';
import {
  Box, Typography, Chip, IconButton, Tooltip, TextField, Select, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
} from '@mui/material';
import { Edit, Check, Close, Delete, Archive } from '@mui/icons-material';
import { COLORS, BRUTALIST_BORDER } from '../../styles/theme';
import { useBoardStore } from '../../store/boardStore';
import { UserAvatar } from '../ui/UserAvatar';
import type { Card } from '../../types';

// ============================================================
// TableView — スプレッドシート風テーブルビュー
// ============================================================

const PRIORITY_LABEL: Record<string, { label: string; color: string; bg: string }> = {
  urgent: { label: '緊急', color: COLORS.white, bg: COLORS.red },
  normal: { label: '通常', color: COLORS.black, bg: COLORS.yellow },
  low:    { label: '低',   color: COLORS.black, bg: COLORS.gray },
};

const getDueState = (dueDate?: string, status?: string): 'overdue' | 'soon' | 'ok' | 'none' => {
  if (!dueDate) return 'none';
  if (status === 'done') return 'ok';
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due   = new Date(dueDate);
  const diff  = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0)  return 'overdue';
  if (diff <= 3) return 'soon';
  return 'ok';
};

const DUE_STYLE: Record<string, { color: string; bg: string }> = {
  overdue: { color: COLORS.white, bg: COLORS.red },
  soon:    { color: COLORS.black, bg: '#FF8F00' },
  ok:      { color: COLORS.black, bg: 'transparent' },
  none:    { color: COLORS.grayMid, bg: 'transparent' },
};

export const TableView = () => {
  const { board, users, updateCard, deleteCard, archiveCard } = useBoardStore();
  const [editingCell, setEditingCell] = useState<{ cardId: string; field: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [openDetail, setOpenDetail] = useState<string | null>(null);

  // フィルター適用済みカード（アーカイブ除外）
  const visibleCards = board.cards.filter(c => !c.archived);

  // カラムIDからカラム名を取得
  const colMap = Object.fromEntries(board.columns.map(c => [c.id, c]));

  const startEdit = (cardId: string, field: string, value: string) => {
    setEditingCell({ cardId, field });
    setEditValue(value);
  };

  const commitEdit = (cardId: string, field: string) => {
    if (field === 'title' && !editValue.trim()) { setEditingCell(null); return; }
    updateCard(cardId, { [field]: editValue });
    setEditingCell(null);
  };

  const cancelEdit = () => setEditingCell(null);

  const isEditing = (cardId: string, field: string) =>
    editingCell?.cardId === cardId && editingCell?.field === field;

  const thSx = {
    fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', fontWeight: 700,
    letterSpacing: '0.08em', textTransform: 'uppercase' as const,
    backgroundColor: COLORS.black, color: COLORS.yellow,
    borderRight: `1.5px solid #333`, py: '8px', px: '10px',
    whiteSpace: 'nowrap' as const,
  };

  const tdSx = {
    fontFamily: '"Space Mono", monospace', fontSize: '0.75rem',
    borderRight: `1.5px solid ${COLORS.gray}`, py: '6px', px: '10px',
    verticalAlign: 'middle',
  };

  return (
    <Box sx={{ flex: 1, overflow: 'auto', p: 2,
      '&::-webkit-scrollbar': { width: 6, height: 6 },
      '&::-webkit-scrollbar-thumb': { background: COLORS.grayMid, borderRadius: 0 },
    }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{ border: BRUTALIST_BORDER, boxShadow: `4px 4px 0 ${COLORS.black}`, borderRadius: 0 }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...thSx, minWidth: 280 }}>タスク名</TableCell>
              <TableCell sx={{ ...thSx, minWidth: 100 }}>ステータス</TableCell>
              <TableCell sx={{ ...thSx, minWidth: 80 }}>優先度</TableCell>
              <TableCell sx={{ ...thSx, minWidth: 90 }}>担当者</TableCell>
              <TableCell sx={{ ...thSx, minWidth: 90 }}>納期</TableCell>
              <TableCell sx={{ ...thSx, minWidth: 120 }}>タグ</TableCell>
              <TableCell sx={{ ...thSx, minWidth: 60 }}>進捗</TableCell>
              <TableCell sx={{ ...thSx, minWidth: 70 }}>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleCards.map((card: Card, i: number) => {
              const col       = colMap[card.columnId];
              const assignee  = users.find(u => u.id === card.assigneeId);
              const dueState  = getDueState(card.dueDate, col?.status);
              const dueStyle  = DUE_STYLE[dueState];
              const rowBg     = i % 2 === 0 ? COLORS.white : '#FAFAFA';

              return (
                <TableRow key={card.id} sx={{ backgroundColor: rowBg, '&:hover': { backgroundColor: '#FFFDE7' } }}>
                  {/* タスク名 */}
                  <TableCell sx={{ ...tdSx, fontWeight: 700 }}>
                    {isEditing(card.id, 'title') ? (
                      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                        <TextField
                          value={editValue} size="small" autoFocus
                          onChange={e => setEditValue(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') commitEdit(card.id, 'title'); if (e.key === 'Escape') cancelEdit(); }}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0, fontFamily: '"Space Mono", monospace', fontSize: '0.75rem', border: `2px solid ${COLORS.black}`, '& fieldset': { border: 'none' } } }}
                        />
                        <IconButton size="small" onClick={() => commitEdit(card.id, 'title')} sx={{ borderRadius: 0, border: `1.5px solid ${COLORS.green}`, p: '2px' }}><Check sx={{ fontSize: 12, color: COLORS.green }} /></IconButton>
                        <IconButton size="small" onClick={cancelEdit} sx={{ borderRadius: 0, border: `1.5px solid ${COLORS.grayMid}`, p: '2px' }}><Close sx={{ fontSize: 12 }} /></IconButton>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {card.coverColor && (
                          <Box sx={{ width: 4, height: 20, backgroundColor: card.coverColor, flexShrink: 0, border: `1px solid ${COLORS.black}` }} />
                        )}
                        <Typography
                          sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', '&:hover': { textDecoration: 'underline' }, textDecoration: col?.status === 'done' ? 'line-through' : 'none', color: col?.status === 'done' ? COLORS.grayMid : COLORS.black }}
                          onClick={() => setOpenDetail(card.id)}
                        >
                          {card.title}
                        </Typography>
                        <Tooltip title="タイトルを編集">
                          <IconButton size="small" onClick={() => startEdit(card.id, 'title', card.title)} sx={{ p: '1px', opacity: 0.4, '&:hover': { opacity: 1 } }}>
                            <Edit sx={{ fontSize: 11 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    )}
                    <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.58rem', color: COLORS.grayMid, mt: '1px' }}>
                      {card.taskId}
                    </Typography>
                  </TableCell>

                  {/* ステータス */}
                  <TableCell sx={tdSx}>
                    {isEditing(card.id, 'columnId') ? (
                      <Select
                        value={editValue} size="small" autoFocus
                        onChange={e => { updateCard(card.id, { columnId: e.target.value }); setEditingCell(null); }}
                        onClose={cancelEdit}
                        sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem', borderRadius: 0, '& .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.black } }}
                      >
                        {board.columns.map(c => (
                          <MenuItem key={c.id} value={c.id} sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem' }}>{c.title}</MenuItem>
                        ))}
                      </Select>
                    ) : (
                      <Chip
                        label={col?.title ?? '不明'}
                        size="small"
                        onClick={() => startEdit(card.id, 'columnId', card.columnId)}
                        sx={{ borderRadius: 0, fontFamily: '"Space Mono", monospace', fontSize: '0.6rem', fontWeight: 700, border: `1.5px solid ${COLORS.black}`, backgroundColor: col?.color ?? COLORS.gray, cursor: 'pointer', height: 20, '& .MuiChip-label': { px: '6px' } }}
                      />
                    )}
                  </TableCell>

                  {/* 優先度 */}
                  <TableCell sx={tdSx}>
                    {isEditing(card.id, 'priority') ? (
                      <Select
                        value={editValue} size="small" autoFocus
                        onChange={e => { updateCard(card.id, { priority: e.target.value as Card['priority'] }); setEditingCell(null); }}
                        onClose={cancelEdit}
                        sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem', borderRadius: 0, '& .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.black } }}
                      >
                        <MenuItem value="urgent" sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem' }}>🔴 緊急</MenuItem>
                        <MenuItem value="normal" sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem' }}>🟡 通常</MenuItem>
                        <MenuItem value="low"    sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem' }}>🟢 低</MenuItem>
                      </Select>
                    ) : (
                      <Box
                        onClick={() => startEdit(card.id, 'priority', card.priority)}
                        sx={{ display: 'inline-flex', alignItems: 'center', px: '6px', py: '1px', backgroundColor: PRIORITY_LABEL[card.priority]?.bg, color: PRIORITY_LABEL[card.priority]?.color, border: `1.5px solid ${COLORS.black}`, fontFamily: '"Space Mono", monospace', fontSize: '0.62rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none' }}>
                        {PRIORITY_LABEL[card.priority]?.label}
                      </Box>
                    )}
                  </TableCell>

                  {/* 担当者 */}
                  <TableCell sx={tdSx}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      {assignee && <UserAvatar user={assignee} size={20} />}
                      <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.68rem' }}>
                        {assignee?.name ?? '未割当'}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* 納期 */}
                  <TableCell sx={tdSx}>
                    {isEditing(card.id, 'dueDate') ? (
                      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                        <input
                          type="date" value={editValue} autoFocus
                          onChange={e => setEditValue(e.target.value)}
                          onBlur={() => commitEdit(card.id, 'dueDate')}
                          onKeyDown={e => { if (e.key === 'Escape') cancelEdit(); }}
                          style={{ fontFamily: '"Space Mono", monospace', fontSize: '0.72rem', border: `2px solid ${COLORS.black}`, padding: '2px 4px', outline: 'none' }}
                        />
                      </Box>
                    ) : (
                      <Box
                        onClick={() => startEdit(card.id, 'dueDate', card.dueDate ?? '')}
                        sx={{ px: '6px', py: '1px', backgroundColor: dueStyle.bg, color: dueStyle.color, border: dueState !== 'none' ? `1.5px solid ${COLORS.black}` : 'none', fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', fontWeight: dueState === 'overdue' ? 700 : 400, cursor: 'pointer', display: 'inline-block', whiteSpace: 'nowrap' }}>
                        {card.dueDate
                          ? `${dueState === 'overdue' ? '⚠ ' : ''}${card.dueDate}`
                          : <span style={{ color: COLORS.grayMid }}>—</span>}
                      </Box>
                    )}
                  </TableCell>

                  {/* タグ */}
                  <TableCell sx={tdSx}>
                    <Box sx={{ display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
                      {(card.tags ?? []).map(tag => (
                        <Chip key={tag} label={tag} size="small" sx={{ height: 16, borderRadius: 0, fontFamily: '"Space Mono", monospace', fontSize: '0.55rem', border: `1px solid ${COLORS.black}`, backgroundColor: COLORS.gray, '& .MuiChip-label': { px: '4px' } }} />
                      ))}
                    </Box>
                  </TableCell>

                  {/* 進捗 */}
                  <TableCell sx={{ ...tdSx, textAlign: 'center' }}>
                    <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.72rem', fontWeight: 700, color: card.progress === 100 ? COLORS.green : card.progress >= 70 ? '#1565C0' : COLORS.black }}>
                      {card.progress}%
                    </Typography>
                  </TableCell>

                  {/* 操作 */}
                  <TableCell sx={tdSx}>
                    <Box sx={{ display: 'flex', gap: '3px' }}>
                      <Tooltip title="アーカイブ">
                        <IconButton size="small" onClick={() => archiveCard(card.id)} sx={{ p: '3px', borderRadius: 0, border: `1.5px solid ${COLORS.grayMid}`, '&:hover': { border: `1.5px solid ${COLORS.black}`, backgroundColor: COLORS.gray } }}>
                          <Archive sx={{ fontSize: 12 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="削除">
                        <IconButton size="small" onClick={() => deleteCard(card.id)} sx={{ p: '3px', borderRadius: 0, border: `1.5px solid ${COLORS.grayMid}`, '&:hover': { border: `1.5px solid ${COLORS.red}`, backgroundColor: '#FFEBEE', color: COLORS.red } }}>
                          <Delete sx={{ fontSize: 12 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}

            {visibleCards.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} sx={{ textAlign: 'center', py: 6, fontFamily: '"Space Mono", monospace', fontSize: '0.75rem', color: COLORS.grayMid }}>
                  タスクがありません
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* カード詳細ドロワー（openDetail があれば表示） */}
      {openDetail && (
        <Box sx={{ position: 'fixed', inset: 0, zIndex: 1200 }} onClick={() => setOpenDetail(null)}>
          <Box onClick={e => e.stopPropagation()}>
            {/* CardDetailDrawer は KanbanBoard 側で管理するため、ここでは閉じるだけ */}
          </Box>
        </Box>
      )}
    </Box>
  );
};
