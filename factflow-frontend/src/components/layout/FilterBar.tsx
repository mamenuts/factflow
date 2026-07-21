import React, { useState } from 'react';
import {
  Box, TextField, InputAdornment, Chip, Menu, Button,
  Checkbox, ListItemText, Divider, IconButton, Tooltip,
  Typography, MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useTheme } from '@mui/material';
import { useBoardStore } from '../../store/boardStore';
import type { Priority, ColumnStatus } from '../../types';
import ArchiveIcon from '@mui/icons-material/Archive';
import { COLORS } from '../../styles/theme';

// ============================================================
// FilterBar — 統合フィルターパネル
// 「フィルター」ボタン1つで全フィルター項目を1つのパネルに集約
// ============================================================

const PRIORITY_LABELS: Record<Priority, string> = { urgent: '緊急', normal: '通常', low: '低優先' };
const PRIORITY_COLORS: Record<Priority, string> = { urgent: COLORS.red, normal: COLORS.yellow, low: COLORS.green };
const STATUS_LABELS: Record<ColumnStatus, string> = { todo: '未着手', inprogress: '作業中', review: 'レビュー', done: '完了' };
const ALL_TAGS = ['保全', '設備', '品質', '安全', '自動化', '教育', '管理'];

const FilterBar: React.FC = () => {
  const {
    filter, savedViews, activeViewId,
    setFilter, resetFilter, saveView, loadView, deleteView, users,
  } = useBoardStore();
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [viewAnchor,   setViewAnchor]   = useState<null | HTMLElement>(null);
  const [saveViewName, setSaveViewName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  // フィルターパネル内のセクション開閉
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    priority: false, assignee: false, status: false, tag: false, due: false,
  });
  const toggleSection = (key: string) =>
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  // 今週の日曜〜土曜の範囲を計算
  const getThisWeekEnd = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = 6 - day;
    d.setDate(d.getDate() + diff);
    return d.toISOString().slice(0, 10);
  };
  const getTodayStr = () => new Date().toISOString().slice(0, 10);

  const setDuePreset = (preset: 'this_week' | 'overdue' | null) => {
    if (preset === 'this_week') {
      setFilter({ dueBefore: getThisWeekEnd(), duePreset: 'this_week' });
    } else if (preset === 'overdue') {
      setFilter({ dueBefore: getTodayStr(), duePreset: 'overdue' });
    } else {
      setFilter({ dueBefore: undefined, duePreset: undefined });
    }
  };

  // アクティブなフィルター数（検索除く）
  const activeCount = [
    filter.priorities.length,
    filter.assigneeIds.length,
    filter.columnStatuses.length,
    filter.tags.length,
    filter.dueBefore ? 1 : 0,
    (filter as any).showArchived ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const togglePriority = (p: Priority) => {
    const next = filter.priorities.includes(p)
      ? filter.priorities.filter(x => x !== p)
      : [...filter.priorities, p];
    setFilter({ priorities: next });
  };
  const toggleAssignee = (id: string) => {
    const next = filter.assigneeIds.includes(id)
      ? filter.assigneeIds.filter(x => x !== id)
      : [...filter.assigneeIds, id];
    setFilter({ assigneeIds: next });
  };
  const toggleStatus = (s: ColumnStatus) => {
    const next = filter.columnStatuses.includes(s)
      ? filter.columnStatuses.filter(x => x !== s)
      : [...filter.columnStatuses, s];
    setFilter({ columnStatuses: next });
  };
  const toggleTag = (t: string) => {
    const next = filter.tags.includes(t)
      ? filter.tags.filter(x => x !== t)
      : [...filter.tags, t];
    setFilter({ tags: next });
  };

  const handleSaveView = () => {
    if (saveViewName.trim()) {
      saveView(saveViewName.trim());
      setSaveViewName('');
      setShowSaveInput(false);
    }
  };

  // ===== スタイル =====
  const btnSx = {
    fontFamily: '"Space Mono", monospace',
    fontWeight: 700,
    fontSize: '0.75rem',
    border: `2px solid ${COLORS.black}`,
    borderRadius: 0,
    px: 1.5,
    py: 0.5,
    textTransform: 'none' as const,
    background: COLORS.white,
    color: COLORS.black,
    '&:hover': { background: COLORS.yellow, borderColor: COLORS.black },
  };
  const activeBtnSx = { ...btnSx, background: COLORS.yellow };

  // セクションヘッダー
  const SectionHeader = ({ label, sectionKey, count }: { label: string; sectionKey: string; count?: number }) => (
    <Box
      onClick={() => toggleSection(sectionKey)}
      sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        px: 1.5, py: 0.75,
        borderBottom: `1.5px solid ${COLORS.grayMid}`,
        cursor: 'pointer',
        background: openSections[sectionKey] ? COLORS.gray : COLORS.white,
        '&:hover': { background: COLORS.gray },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {label}
        </Typography>
        {count != null && count > 0 && (
          <Box sx={{ background: COLORS.black, color: COLORS.yellow, fontFamily: 'monospace', fontSize: '0.6rem', fontWeight: 700, px: 0.7, py: '1px', minWidth: 16, textAlign: 'center' }}>
            {count}
          </Box>
        )}
      </Box>
      {openSections[sectionKey] ? <ExpandLessIcon sx={{ fontSize: 14 }} /> : <ExpandMoreIcon sx={{ fontSize: 14 }} />}
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 2,
        py: 1,
        borderBottom: `2px solid ${muiTheme.palette.text.primary}`,
        background: isDark ? '#1E1E1E' : '#FAFAFA',
        flexWrap: 'wrap',
      }}
    >
      {/* 検索 */}
      <TextField
        size="small"
        placeholder="タスクを検索..."
        value={filter.search}
        onChange={e => setFilter({ search: e.target.value })}
        slotProps={{
          input: {
            startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16 }} /></InputAdornment>,
            sx: {
              fontFamily: 'monospace', fontSize: '0.8rem',
              borderRadius: 0, border: `2px solid ${COLORS.black}`,
              background: COLORS.white, '& fieldset': { border: 'none' },
            },
          },
        }}
        sx={{ width: 200 }}
      />

      <Divider orientation="vertical" flexItem sx={{ borderColor: COLORS.grayMid }} />

      {/* ===== 統合フィルターボタン ===== */}
      <Button
        size="small"
        sx={activeCount > 0 ? activeBtnSx : btnSx}
        startIcon={<FilterListIcon sx={{ fontSize: 14 }} />}
        onClick={e => setFilterAnchor(e.currentTarget)}
      >
        フィルター {activeCount > 0 && `(${activeCount})`}
      </Button>

      {/* フィルターパネル */}
      <Menu
        anchorEl={filterAnchor}
        open={Boolean(filterAnchor)}
        onClose={() => setFilterAnchor(null)}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 0,
              border: `2.5px solid ${COLORS.black}`,
              boxShadow: `4px 4px 0px ${COLORS.black}`,
              minWidth: 240,
              maxHeight: 480,
              overflow: 'auto',
            },
          },
        }}
      >
        {/* パネルヘッダー */}
        <Box
          sx={{
            px: 1.5, py: 1,
            borderBottom: `2px solid ${COLORS.black}`,
            background: COLORS.black,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.72rem', fontWeight: 700, color: COLORS.yellow, letterSpacing: '0.08em' }}>
            FILTER PANEL
          </Typography>
          {activeCount > 0 && (
            <Button
              size="small"
              onClick={() => { resetFilter(); }}
              sx={{
                fontFamily: 'monospace', fontSize: '0.62rem', fontWeight: 700,
                color: COLORS.red, border: `1.5px solid ${COLORS.red}`,
                borderRadius: 0, px: 1, py: 0, minWidth: 0,
                '&:hover': { background: COLORS.red, color: COLORS.white },
              }}
            >
              全リセット
            </Button>
          )}
        </Box>

        {/* ── 優先度 ── */}
        <SectionHeader label="優先度" sectionKey="priority" count={filter.priorities.length} />
        {openSections.priority && (
          <Box sx={{ px: 1, py: 0.5 }}>
            {(['urgent', 'normal', 'low'] as Priority[]).map(p => (
              <MenuItem
                key={p} dense
                onClick={() => togglePriority(p)}
                sx={{ fontFamily: 'monospace', fontSize: '0.8rem', px: 0.5, borderRadius: 0 }}
              >
                <Checkbox
                  checked={filter.priorities.includes(p)}
                  size="small"
                  sx={{ '&.Mui-checked': { color: PRIORITY_COLORS[p] }, p: 0.5 }}
                />
                <Box sx={{ width: 8, height: 8, background: PRIORITY_COLORS[p], border: `1.5px solid ${COLORS.black}`, mr: 1, flexShrink: 0 }} />
                <ListItemText primary={PRIORITY_LABELS[p]} slotProps={{ primary: { sx: { fontFamily: "monospace", fontSize: "0.8rem" } } }} />
              </MenuItem>
            ))}
          </Box>
        )}

        {/* ── 担当者 ── */}
        <SectionHeader label="担当者" sectionKey="assignee" count={filter.assigneeIds.length} />
        {openSections.assignee && (
          <Box sx={{ px: 1, py: 0.5 }}>
            {users.map(u => (
              <MenuItem
                key={u.id} dense
                onClick={() => toggleAssignee(u.id)}
                sx={{ fontFamily: 'monospace', fontSize: '0.8rem', px: 0.5, borderRadius: 0 }}
              >
                <Checkbox checked={filter.assigneeIds.includes(u.id)} size="small" sx={{ p: 0.5 }} />
                <Box
                  sx={{
                    width: 20, height: 20, borderRadius: '50%',
                    background: u.color ?? COLORS.grayDark,
                    color: COLORS.white, fontFamily: 'monospace',
                    fontSize: '0.6rem', fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    mr: 1, flexShrink: 0,
                  }}
                >
                  {u.initials}
                </Box>
                <ListItemText primary={u.name} slotProps={{ primary: { sx: { fontFamily: "monospace", fontSize: "0.8rem" } } }} />
              </MenuItem>
            ))}
          </Box>
        )}

        {/* ── 工程ステータス ── */}
        <SectionHeader label="工程" sectionKey="status" count={filter.columnStatuses.length} />
        {openSections.status && (
          <Box sx={{ px: 1, py: 0.5 }}>
            {(['todo', 'inprogress', 'review', 'done'] as ColumnStatus[]).map(s => (
              <MenuItem
                key={s} dense
                onClick={() => toggleStatus(s)}
                sx={{ fontFamily: 'monospace', fontSize: '0.8rem', px: 0.5, borderRadius: 0 }}
              >
                <Checkbox checked={filter.columnStatuses.includes(s)} size="small" sx={{ p: 0.5 }} />
                <ListItemText primary={STATUS_LABELS[s]} slotProps={{ primary: { sx: { fontFamily: "monospace", fontSize: "0.8rem" } } }} />
              </MenuItem>
            ))}
          </Box>
        )}

        {/* ── タグ ── */}
        <SectionHeader label="タグ" sectionKey="tag" count={filter.tags.length} />
        {openSections.tag && (
          <Box sx={{ px: 1.5, py: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {ALL_TAGS.map(t => (
              <Chip
                key={t}
                label={t}
                size="small"
                onClick={() => toggleTag(t)}
                sx={{
                  fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0,
                  border: `1.5px solid ${filter.tags.includes(t) ? COLORS.black : COLORS.grayMid}`,
                  background: filter.tags.includes(t) ? COLORS.yellow : COLORS.white,
                  fontWeight: filter.tags.includes(t) ? 700 : 400,
                  cursor: 'pointer',
                  height: 22,
                  '&:hover': { background: COLORS.yellow, border: `1.5px solid ${COLORS.black}` },
                }}
              />
            ))}
          </Box>
        )}

        {/* ── 納期 ── */}
        <SectionHeader label="納期" sectionKey="due" count={filter.dueBefore ? 1 : 0} />
        {openSections.due && (
          <Box sx={{ px: 1.5, py: 1 }}>
            {/* プリセットボタン */}
            <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
              <Button
                size="small"
                onClick={() => setDuePreset((filter as any).duePreset === 'this_week' ? null : 'this_week')}
                sx={{
                  fontFamily: 'monospace', fontSize: '0.68rem', fontWeight: 700,
                  border: `1.5px solid ${COLORS.black}`, borderRadius: 0, px: 1, py: 0.3,
                  background: (filter as any).duePreset === 'this_week' ? COLORS.yellow : COLORS.white,
                  color: COLORS.black, textTransform: 'none',
                  '&:hover': { background: COLORS.yellow },
                }}
              >
                今週
              </Button>
              <Button
                size="small"
                onClick={() => setDuePreset((filter as any).duePreset === 'overdue' ? null : 'overdue')}
                sx={{
                  fontFamily: 'monospace', fontSize: '0.68rem', fontWeight: 700,
                  border: `1.5px solid ${COLORS.red}`, borderRadius: 0, px: 1, py: 0.3,
                  background: (filter as any).duePreset === 'overdue' ? COLORS.red : COLORS.white,
                  color: (filter as any).duePreset === 'overdue' ? COLORS.white : COLORS.red,
                  textTransform: 'none',
                  '&:hover': { background: COLORS.red, color: COLORS.white },
                }}
              >
                期限切れ
              </Button>
            </Box>
            <TextField
              size="small"
              type="date"
              label="この日付以前"
              value={filter.dueBefore ?? ''}
              onChange={e => setFilter({ dueBefore: e.target.value || undefined, duePreset: undefined } as any)}
              fullWidth
              slotProps={{
                inputLabel: { shrink: true, sx: { fontFamily: 'monospace', fontSize: '0.75rem' } },
                input: {
                  sx: {
                    fontFamily: 'monospace', fontSize: '0.75rem',
                    borderRadius: 0, border: `2px solid ${COLORS.black}`,
                    background: COLORS.white, '& fieldset': { border: 'none' },
                  },
                },
              }}
            />
          </Box>
        )}

        {/* ── アーカイブ ── */}
        <Box
          onClick={() => setFilter({ showArchived: !(filter as any).showArchived } as any)}
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            px: 1.5, py: 0.75,
            borderTop: `1.5px solid ${COLORS.grayMid}`,
            cursor: 'pointer',
            background: (filter as any).showArchived ? '#FFF9C4' : COLORS.white,
            '&:hover': { background: COLORS.gray },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <ArchiveIcon sx={{ fontSize: 14, color: '#555' }} />
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              アーカイブを表示
            </Typography>
          </Box>
          <Checkbox
            checked={Boolean((filter as any).showArchived)}
            size="small"
            sx={{ p: 0.3 }}
            onClick={e => e.stopPropagation()}
            onChange={() => setFilter({ showArchived: !(filter as any).showArchived } as any)}
          />
        </Box>
      </Menu>

      {/* リセットボタン（アクティブ時のみ） */}
      {(activeCount > 0 || filter.search) && (
        <Tooltip title="フィルターをすべてリセット (Esc)">
          <IconButton
            size="small"
            onClick={resetFilter}
            sx={{ border: `2px solid ${COLORS.red}`, borderRadius: 0, color: COLORS.red, '&:hover': { background: COLORS.red, color: COLORS.white } }}
          >
            <CloseIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      )}

      <Divider orientation="vertical" flexItem sx={{ borderColor: COLORS.grayMid }} />

      {/* 保存ビュー */}
      <Button
        size="small"
        sx={activeViewId ? activeBtnSx : btnSx}
        startIcon={activeViewId ? <BookmarkIcon sx={{ fontSize: 14 }} /> : <BookmarkBorderIcon sx={{ fontSize: 14 }} />}
        onClick={e => setViewAnchor(e.currentTarget)}
      >
        ビュー {activeViewId && savedViews.find(v => v.id === activeViewId)?.name}
      </Button>
      <Menu
        anchorEl={viewAnchor}
        open={Boolean(viewAnchor)}
        onClose={() => { setViewAnchor(null); setShowSaveInput(false); }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 0,
              border: `2.5px solid ${COLORS.black}`,
              boxShadow: `4px 4px 0px ${COLORS.black}`,
              minWidth: 200,
            },
          },
        }}
      >
        <MenuItem dense onClick={() => { resetFilter(); setViewAnchor(null); }} sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: COLORS.grayDark }}>
          すべてのタスク
        </MenuItem>
        <Divider />
        {savedViews.map(v => (
          <MenuItem key={v.id} dense sx={{ fontFamily: 'monospace', fontSize: '0.8rem', background: activeViewId === v.id ? '#FFF9C4' : undefined }}>
            <Box sx={{ flex: 1 }} onClick={() => { loadView(v.id); setViewAnchor(null); }}>
              {v.name}
            </Box>
            <IconButton size="small" onClick={e => { e.stopPropagation(); deleteView(v.id); }}>
              <DeleteIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </MenuItem>
        ))}
        <Divider />
        {showSaveInput ? (
          <Box sx={{ px: 2, py: 1, display: 'flex', gap: 1 }}>
            <TextField
              size="small"
              placeholder="ビュー名"
              value={saveViewName}
              onChange={e => setSaveViewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSaveView()}
              autoFocus
              sx={{ width: 140, '& .MuiInputBase-root': { fontFamily: 'monospace', fontSize: '0.8rem', borderRadius: 0 } }}
            />
            <Button
              size="small" variant="contained"
              onClick={handleSaveView}
              sx={{ fontFamily: 'monospace', fontWeight: 700, borderRadius: 0, background: COLORS.yellow, color: COLORS.black, '&:hover': { background: '#E6C200' } }}
            >
              保存
            </Button>
          </Box>
        ) : (
          <MenuItem dense onClick={() => setShowSaveInput(true)} sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: COLORS.blue, fontWeight: 700 }}>
            + 現在のフィルターを保存
          </MenuItem>
        )}
      </Menu>

      {/* アクティブフィルターチップ */}
      {filter.priorities.map(p => (
        <Chip key={p} label={PRIORITY_LABELS[p]} size="small" onDelete={() => togglePriority(p)}
          sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: `1.5px solid ${COLORS.black}`, background: COLORS.yellow, height: 20 }} />
      ))}
      {filter.assigneeIds.map(id => {
        const u = users.find(u => u.id === id);
        return u ? (
          <Chip key={id} label={u.name} size="small" onDelete={() => toggleAssignee(id)}
            sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: `1.5px solid ${COLORS.black}`, background: '#E3F2FD', height: 20 }} />
        ) : null;
      })}
      {filter.columnStatuses.map(s => (
        <Chip key={s} label={STATUS_LABELS[s]} size="small" onDelete={() => toggleStatus(s)}
          sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: `1.5px solid ${COLORS.black}`, background: '#E8F5E9', height: 20 }} />
      ))}
      {filter.tags.map(t => (
        <Chip key={t} label={t} size="small" onDelete={() => toggleTag(t)}
          sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: `1.5px solid ${COLORS.black}`, background: '#F3E5F5', height: 20 }} />
      ))}
      {filter.dueBefore && (
        <Chip
          label={(filter as any).duePreset === 'this_week' ? '今週' : (filter as any).duePreset === 'overdue' ? '期限切れ' : `〜${filter.dueBefore}`}
          size="small"
          onDelete={() => setFilter({ dueBefore: undefined, duePreset: undefined } as any)}
          sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: `1.5px solid ${(filter as any).duePreset === 'overdue' ? COLORS.red : COLORS.black}`, background: (filter as any).duePreset === 'overdue' ? '#FFEBEE' : '#FFF9C4', height: 20 }}
        />
      )}
      {(filter as any).showArchived && (
        <Chip label="アーカイブ表示中" size="small" onDelete={() => setFilter({ showArchived: false } as any)}
          sx={{ fontFamily: 'monospace', fontSize: '0.7rem', borderRadius: 0, border: `1.5px solid #555`, background: '#f0f0f0', height: 20 }} />
      )}
    </Box>
  );
};

export default FilterBar;
