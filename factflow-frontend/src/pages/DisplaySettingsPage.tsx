import {
  Box, Typography, Switch, ToggleButton, ToggleButtonGroup,
  useTheme, Divider, Slider, Tooltip,
} from '@mui/material';
import { Tune, DarkMode, LightMode, ViewCompact, ViewComfy, ViewAgenda, Check } from '@mui/icons-material';
import { useBoardStore } from '../store/boardStore';
import { COLORS, COLOR_THEMES } from '../styles/theme';
import type { ColorThemeId } from '../styles/theme';
import type { DensityMode } from '../types';

// ============================================================
// DisplaySettingsPage — 表示設定画面
// ============================================================

export const DisplaySettingsPage = () => {
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const { uiPrefs, setUiPrefs } = useBoardStore();

  const currentThemeId = (uiPrefs.colorThemeId ?? 'factory-yellow') as ColorThemeId;

  const bg       = muiTheme.palette.background.default;
  const cardBg   = muiTheme.palette.background.paper;
  const border   = isDark ? '#6B7280' : COLORS.black;
  const textMain = muiTheme.palette.text.primary;
  const textSub  = muiTheme.palette.text.secondary;
  const accent   = muiTheme.palette.primary.main;

  const sectionCard = (title: string, children: React.ReactNode) => (
    <Box sx={{
      border: `2.5px solid ${border}`,
      boxShadow: `4px 4px 0 ${isDark ? '#4B5563' : COLORS.black}`,
      backgroundColor: cardBg,
      overflow: 'hidden',
      mb: 2.5,
    }}>
      <Box sx={{ px: 2.5, py: 1.5, backgroundColor: isDark ? '#0D0E14' : COLORS.black }}>
        <Typography sx={{
          fontFamily: '"Space Mono", monospace', fontWeight: 700,
          fontSize: '0.75rem', color: accent, letterSpacing: '0.1em',
        }}>
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: 2.5 }}>
        {children}
      </Box>
    </Box>
  );

  const rowSx = {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    py: 1.5,
  };

  const labelSx = {
    fontFamily: 'monospace', fontSize: '0.85rem', color: textMain, fontWeight: 500,
  };

  const descSx = {
    fontFamily: 'monospace', fontSize: '0.7rem', color: textSub, mt: 0.25,
  };

  const switchSx = {
    '& .MuiSwitch-switchBase.Mui-checked': { color: accent },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: accent },
  };

  const densityOptions: { value: DensityMode; label: string; icon: React.ReactNode }[] = [
    { value: 'compact',  label: 'コンパクト', icon: <ViewCompact sx={{ fontSize: 16 }} /> },
    { value: 'standard', label: '標準',       icon: <ViewComfy sx={{ fontSize: 16 }} /> },
    { value: 'rich',     label: 'リッチ',     icon: <ViewAgenda sx={{ fontSize: 16 }} /> },
  ];

  const fontSizeOptions = [
    { value: 'small',  label: '小' },
    { value: 'medium', label: '中' },
    { value: 'large',  label: '大' },
  ];

  // ライト/ダーク別にテーマを分類
  const lightThemes = COLOR_THEMES.filter(t => !t.dark);
  const darkThemes  = COLOR_THEMES.filter(t => t.dark);

  const handleThemeSelect = (themeId: ColorThemeId) => {
    const selected = COLOR_THEMES.find(t => t.id === themeId);
    setUiPrefs({
      colorThemeId: themeId,
      darkMode: selected?.dark ?? false,
    });
  };

  const ThemeCard = ({ t }: { t: typeof COLOR_THEMES[0] }) => {
    const isSelected = currentThemeId === t.id;
    return (
      <Tooltip
        title={
          <Box>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.65rem', fontWeight: 700 }}>
              {t.number} {t.name}
            </Typography>
            <Typography sx={{ fontFamily: '"Space Mono", monospace', fontSize: '0.6rem', color: '#aaa', mt: 0.25 }}>
              {t.dark ? 'DARK' : 'LIGHT'} MODE
            </Typography>
          </Box>
        }
        placement="top"
        arrow
      >
        <Box
          onClick={() => handleThemeSelect(t.id)}
          sx={{
            cursor: 'pointer',
            border: isSelected
              ? `2.5px solid ${accent}`
              : `2px solid ${isDark ? '#374151' : '#CCCCCC'}`,
            boxShadow: isSelected
              ? `3px 3px 0 ${accent}`
              : `2px 2px 0 ${isDark ? '#374151' : '#CCCCCC'}`,
            overflow: 'hidden',
            transition: 'transform 0.08s, box-shadow 0.08s',
            position: 'relative',
            '&:hover': {
              transform: 'translate(-1px, -1px)',
              boxShadow: isSelected
                ? `4px 4px 0 ${accent}`
                : `3px 3px 0 ${isDark ? '#4B5563' : '#999999'}`,
            },
          }}
        >
          {/* カラープレビュー */}
          <Box sx={{ display: 'flex', height: 44 }}>
            {t.previewColors.map((color, i) => (
              <Box key={i} sx={{ flex: 1, backgroundColor: color }} />
            ))}
          </Box>
          {/* テーマ番号 */}
          <Box sx={{
            backgroundColor: t.bg,
            px: 1, py: 0.5,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <Typography sx={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.6rem',
              fontWeight: 700,
              color: t.text,
              letterSpacing: '0.06em',
            }}>
              {t.number}
            </Typography>
            <Typography sx={{
              fontFamily: '"Space Mono", monospace',
              fontSize: '0.55rem',
              color: t.textSub,
              letterSpacing: '0.04em',
              maxWidth: 80,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {t.name.split('・').pop()}
            </Typography>
          </Box>
          {/* 選択中チェックマーク */}
          {isSelected && (
            <Box sx={{
              position: 'absolute', top: 4, right: 4,
              width: 18, height: 18,
              backgroundColor: accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Check sx={{ fontSize: 12, color: t.dark ? '#111' : '#fff' }} />
            </Box>
          )}
        </Box>
      </Tooltip>
    );
  };

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', backgroundColor: bg, p: 3 }}>
      {/* ヘッダー */}
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 1.5,
        mb: 3, pb: 2, borderBottom: `3px solid ${border}`,
      }}>
        <Box sx={{
          width: 36, height: 36, backgroundColor: accent,
          border: `2.5px solid ${border}`,
          boxShadow: `3px 3px 0 ${isDark ? '#4B5563' : COLORS.black}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Tune sx={{ fontSize: 20, color: isDark ? '#111' : COLORS.black }} />
        </Box>
        <Typography sx={{
          fontFamily: '"Space Mono", monospace', fontWeight: 900,
          fontSize: '1.1rem', color: textMain, letterSpacing: '0.05em',
        }}>
          表示設定
        </Typography>
      </Box>

      {/* ===== カラーテーマ ===== */}
      {sectionCard('カラーテーマ', (
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box>
              <Typography sx={labelSx}>テーマを選択</Typography>
              <Typography sx={descSx}>
                現在: <span style={{ color: accent, fontWeight: 700 }}>
                  {COLOR_THEMES.find(t => t.id === currentThemeId)?.number ?? '01'}&nbsp;
                  {COLOR_THEMES.find(t => t.id === currentThemeId)?.name ?? 'ファクトリー・イエロー'}
                </span>
                &nbsp;({COLOR_THEMES.find(t => t.id === currentThemeId)?.dark ? 'DARK' : 'LIGHT'})
              </Typography>
            </Box>
          </Box>

          {/* ライトテーマ */}
          <Typography sx={{
            fontFamily: '"Space Mono", monospace', fontSize: '0.65rem',
            fontWeight: 700, color: textSub, letterSpacing: '0.1em',
            mb: 1, display: 'flex', alignItems: 'center', gap: 0.75,
          }}>
            <LightMode sx={{ fontSize: 12 }} /> LIGHT THEMES
          </Typography>
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
            gap: 1, mb: 2.5,
          }}>
            {lightThemes.map(t => <ThemeCard key={t.id} t={t} />)}
          </Box>

          {/* ダークテーマ */}
          <Typography sx={{
            fontFamily: '"Space Mono", monospace', fontSize: '0.65rem',
            fontWeight: 700, color: textSub, letterSpacing: '0.1em',
            mb: 1, display: 'flex', alignItems: 'center', gap: 0.75,
          }}>
            <DarkMode sx={{ fontSize: 12 }} /> DARK THEMES
          </Typography>
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
            gap: 1,
          }}>
            {darkThemes.map(t => <ThemeCard key={t.id} t={t} />)}
          </Box>

          <Typography sx={{ ...descSx, mt: 2, color: textSub }}>
            テーマをクリックするとすぐに適用されます。ダークモードスイッチはテーマに連動します。
          </Typography>
        </Box>
      ))}

      {/* ===== ダークモード（レガシー切替） ===== */}
      {sectionCard('ダーク / ライト', (
        <>
          <Box sx={rowSx}>
            <Box>
              <Typography sx={labelSx}>ダークモード</Typography>
              <Typography sx={descSx}>カラーテーマに連動します</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LightMode sx={{ fontSize: 16, color: !isDark ? accent : textSub }} />
              <Switch
                checked={isDark}
                onChange={e => {
                  // ダークスイッチを切り替えた場合、対応するデフォルトテーマに切替
                  if (e.target.checked) {
                    handleThemeSelect('factory-yellow');
                  } else {
                    handleThemeSelect('clean-white');
                  }
                }}
                sx={switchSx}
              />
              <DarkMode sx={{ fontSize: 16, color: isDark ? accent : textSub }} />
            </Box>
          </Box>
        </>
      ))}

      {/* ===== 表示密度 ===== */}
      {sectionCard('表示密度', (
        <Box>
          <Typography sx={{ ...labelSx, mb: 1.5 }}>カードの情報量を調整します</Typography>
          <ToggleButtonGroup
            value={uiPrefs.density}
            exclusive
            onChange={(_, v) => v && setUiPrefs({ density: v as DensityMode })}
            sx={{ gap: 1 }}
          >
            {densityOptions.map(opt => (
              <ToggleButton
                key={opt.value}
                value={opt.value}
                sx={{
                  fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem',
                  borderRadius: '0 !important', border: `2px solid ${border} !important`,
                  color: textMain, px: 2, py: 1, gap: 0.75,
                  '&.Mui-selected': {
                    backgroundColor: accent,
                    color: isDark ? '#111' : COLORS.black,
                    boxShadow: `3px 3px 0 ${isDark ? '#4B5563' : COLORS.black}`,
                    '&:hover': { backgroundColor: muiTheme.palette.primary.dark },
                  },
                  '&:hover': { backgroundColor: isDark ? '#2D2E38' : COLORS.gray },
                }}
              >
                {opt.icon}
                {opt.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Box sx={{ mt: 2 }}>
            <Typography sx={{ ...descSx, mb: 0.5 }}>
              コンパクト: タイトルのみ表示 / 標準: バッジ・担当者表示 / リッチ: カバー色＋全バッジ表示
            </Typography>
          </Box>
        </Box>
      ))}

      {/* ===== フォントサイズ ===== */}
      {sectionCard('フォントサイズ', (
        <Box>
          <Typography sx={{ ...labelSx, mb: 1.5 }}>テキストの表示サイズ</Typography>
          <ToggleButtonGroup
            value={uiPrefs.fontSize ?? 'medium'}
            exclusive
            onChange={(_, v) => v && setUiPrefs({ fontSize: v as 'small' | 'medium' | 'large' })}
            sx={{ gap: 1 }}
          >
            {fontSizeOptions.map(opt => (
              <ToggleButton
                key={opt.value}
                value={opt.value}
                sx={{
                  fontFamily: 'monospace', fontWeight: 700,
                  fontSize: opt.value === 'small' ? '0.65rem' : opt.value === 'large' ? '0.9rem' : '0.75rem',
                  borderRadius: '0 !important', border: `2px solid ${border} !important`,
                  color: textMain, px: 2.5, py: 1,
                  '&.Mui-selected': {
                    backgroundColor: accent,
                    color: isDark ? '#111' : COLORS.black,
                    boxShadow: `3px 3px 0 ${isDark ? '#4B5563' : COLORS.black}`,
                    '&:hover': { backgroundColor: muiTheme.palette.primary.dark },
                  },
                  '&:hover': { backgroundColor: isDark ? '#2D2E38' : COLORS.gray },
                }}
              >
                {opt.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      ))}

      {/* ===== ボード表示設定 ===== */}
      {sectionCard('ボード表示', (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[
            { key: 'showKpiBar',    label: 'KPIバーを表示',         desc: 'ボード上部の集計バーを表示します',         default: true },
            { key: 'showFilterBar', label: 'フィルターバーを表示',   desc: '検索・フィルターバーを表示します',         default: true },
            { key: 'showSubtask',   label: 'サブタスク進捗を表示',   desc: 'カード上にチェックリスト進捗を表示します', default: true },
            { key: 'showAssignee',  label: '担当者アバターを表示',   desc: 'カード右下に担当者イニシャルを表示します', default: true },
            { key: 'showDueDate',   label: '納期バッジを表示',       desc: 'カード左下に納期を表示します',             default: true },
          ].map((item, i, arr) => (
            <Box key={item.key}>
              <Box sx={rowSx}>
                <Box>
                  <Typography sx={labelSx}>{item.label}</Typography>
                  <Typography sx={descSx}>{item.desc}</Typography>
                </Box>
                <Switch defaultChecked={item.default} sx={switchSx} />
              </Box>
              {i < arr.length - 1 && (
                <Divider sx={{ borderColor: isDark ? '#2D2E38' : COLORS.gray }} />
              )}
            </Box>
          ))}
        </Box>
      ))}

      {/* ===== カラム幅 ===== */}
      {sectionCard('カラム幅', (
        <Box>
          <Typography sx={{ ...labelSx, mb: 2 }}>カンバンカラムの幅を調整します</Typography>
          <Box sx={{ px: 1 }}>
            <Slider
              defaultValue={280}
              min={200}
              max={400}
              step={20}
              marks={[
                { value: 200, label: '狭い' },
                { value: 280, label: '標準' },
                { value: 400, label: '広い' },
              ]}
              sx={{
                color: accent,
                '& .MuiSlider-thumb': {
                  borderRadius: 0, width: 16, height: 16,
                  border: `2px solid ${border}`,
                },
                '& .MuiSlider-markLabel': {
                  fontFamily: 'monospace', fontSize: '0.7rem', color: textSub,
                },
                '& .MuiSlider-rail': { backgroundColor: isDark ? '#2D2E38' : COLORS.grayMid },
              }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
};
