import { createTheme } from '@mui/material/styles';

// ============================================================
// ネオ・ブルータリズム MUIテーマ（案A: 工場フロアスタイル）
// ============================================================

export const COLORS = {
  bg: '#FAFAF0',
  bgAlt: '#F0F0E4',
  black: '#111111',
  yellow: '#FFD600',
  yellowDark: '#E6C000',
  white: '#FFFFFF',
  gray: '#E8E8DC',
  grayMid: '#C8C8B8',
  grayDark: '#888880',
  red: '#E63329',
  green: '#1A7A4A',
  blue: '#1A3A8A',
} as const;

// ダークモード用カラー（改善案：くすみ系チャコール）
export const DARK_COLORS = {
  bg: '#16171D',
  bgAlt: '#1E1F27',
  black: '#E5E7EB',
  yellow: '#D4A800',
  yellowDark: '#B8920A',
  white: '#1E1F27',
  gray: '#2D2E38',
  grayMid: '#4B5563',
  grayDark: '#6B7280',
  red: '#C0392B',
  green: '#3D9E50',
  blue: '#4D8FE8',
} as const;

// ============================================================
// カラーテーマ定義（16パターン）
// ============================================================

export type ColorThemeId =
  | 'factory-yellow'      // 01 現行
  | 'navy-industrial'     // 02
  | 'clean-white'         // 03
  | 'midnight-steel'      // 04
  | 'terminal-green'      // 05
  | 'sakura-tech'         // 06
  | 'precision-orange'    // 07
  | 'blueprint-gray'      // 08
  | 'precision-silver'    // 09
  | 'executive-navy'      // 10
  | 'support-green'       // 11
  | 'global-dark'         // 12
  | 'engineer-blue'       // 13
  | 'lab-white'           // 14
  | 'field-orange'        // 15
  | 'office-lavender';    // 16

export interface ColorTheme {
  id: ColorThemeId;
  name: string;
  number: string;
  dark: boolean;
  accent: string;       // メインアクセント色
  accentDark: string;   // アクセント濃
  bg: string;           // 背景
  bgAlt: string;        // カラム背景
  surface: string;      // カード背景
  border: string;       // ボーダー
  shadow: string;       // シャドウ
  text: string;         // メインテキスト
  textSub: string;      // サブテキスト
  red: string;
  green: string;
  blue: string;
  previewColors: [string, string, string]; // プレビュー用3色
}

export const COLOR_THEMES: ColorTheme[] = [
  {
    id: 'factory-yellow',
    name: 'ファクトリー・イエロー',
    number: '01',
    dark: true,
    accent: '#D4A800',
    accentDark: '#B8920A',
    bg: '#16171D',
    bgAlt: '#1E1F27',
    surface: '#1E1F27',
    border: '#6B7280',
    shadow: '#4B5563',
    text: '#E5E7EB',
    textSub: '#6B7280',
    red: '#C0392B',
    green: '#3D9E50',
    blue: '#4D8FE8',
    previewColors: ['#16171D', '#D4A800', '#6B7280'],
  },
  {
    id: 'navy-industrial',
    name: 'ネイビー・インダストリアル',
    number: '02',
    dark: true,
    accent: '#E8C040',
    accentDark: '#C8A020',
    bg: '#0D1B2A',
    bgAlt: '#152232',
    surface: '#1A2B3C',
    border: '#2E4A6A',
    shadow: '#1A3050',
    text: '#D0E4F0',
    textSub: '#5A7A9A',
    red: '#C0392B',
    green: '#2E8B57',
    blue: '#4A90D9',
    previewColors: ['#0D1B2A', '#E8C040', '#2E4A6A'],
  },
  {
    id: 'clean-white',
    name: 'クリーン・ホワイト',
    number: '03',
    dark: false,
    accent: '#FF6B35',
    accentDark: '#E55A25',
    bg: '#FAFAFA',
    bgAlt: '#F0F0F0',
    surface: '#FFFFFF',
    border: '#111111',
    shadow: '#111111',
    text: '#111111',
    textSub: '#888888',
    red: '#E63329',
    green: '#1A7A4A',
    blue: '#1A3A8A',
    previewColors: ['#FAFAFA', '#FF6B35', '#111111'],
  },
  {
    id: 'midnight-steel',
    name: 'ミッドナイト・スチール',
    number: '04',
    dark: true,
    accent: '#8892B0',
    accentDark: '#6A7490',
    bg: '#0A0E1A',
    bgAlt: '#121828',
    surface: '#1A2035',
    border: '#2A3550',
    shadow: '#0A1020',
    text: '#CCD6F6',
    textSub: '#4A5570',
    red: '#FF6B6B',
    green: '#64FFDA',
    blue: '#57A6FF',
    previewColors: ['#0A0E1A', '#8892B0', '#CCD6F6'],
  },
  {
    id: 'terminal-green',
    name: 'ターミナル・グリーン',
    number: '05',
    dark: true,
    accent: '#00FF41',
    accentDark: '#00CC33',
    bg: '#0D0D0D',
    bgAlt: '#141414',
    surface: '#1A1A1A',
    border: '#00FF41',
    shadow: '#003311',
    text: '#00FF41',
    textSub: '#005511',
    red: '#FF3333',
    green: '#00FF41',
    blue: '#0080FF',
    previewColors: ['#0D0D0D', '#00FF41', '#1A1A1A'],
  },
  {
    id: 'sakura-tech',
    name: 'サクラ・テック',
    number: '06',
    dark: false,
    accent: '#E8557A',
    accentDark: '#C8355A',
    bg: '#FFF5F7',
    bgAlt: '#FFE8ED',
    surface: '#FFFFFF',
    border: '#111111',
    shadow: '#111111',
    text: '#111111',
    textSub: '#888888',
    red: '#E63329',
    green: '#1A7A4A',
    blue: '#1A3A8A',
    previewColors: ['#FFF5F7', '#E8557A', '#111111'],
  },
  {
    id: 'precision-orange',
    name: 'プレシジョン・オレンジ',
    number: '07',
    dark: true,
    accent: '#FF7A00',
    accentDark: '#CC6200',
    bg: '#1A1008',
    bgAlt: '#221508',
    surface: '#2A1C0A',
    border: '#4A3010',
    shadow: '#3A2008',
    text: '#F0D0A0',
    textSub: '#6A5030',
    red: '#FF4444',
    green: '#44AA44',
    blue: '#4488FF',
    previewColors: ['#1A1008', '#FF7A00', '#F0D0A0'],
  },
  {
    id: 'blueprint-gray',
    name: 'ブループリント・グレー',
    number: '08',
    dark: false,
    accent: '#2563EB',
    accentDark: '#1D4ED8',
    bg: '#F8FAFC',
    bgAlt: '#F1F5F9',
    surface: '#FFFFFF',
    border: '#111111',
    shadow: '#111111',
    text: '#111111',
    textSub: '#64748B',
    red: '#DC2626',
    green: '#16A34A',
    blue: '#2563EB',
    previewColors: ['#F8FAFC', '#2563EB', '#111111'],
  },
  {
    id: 'precision-silver',
    name: 'プレシジョン・シルバー',
    number: '09',
    dark: false,
    accent: '#1E3A5F',
    accentDark: '#152A4A',
    bg: '#FFFFFF',
    bgAlt: '#F4F6F8',
    surface: '#FFFFFF',
    border: '#ADB5BD',
    shadow: '#ADB5BD',
    text: '#1E3A5F',
    textSub: '#6B7280',
    red: '#DC2626',
    green: '#16A34A',
    blue: '#1E3A5F',
    previewColors: ['#FFFFFF', '#1E3A5F', '#ADB5BD'],
  },
  {
    id: 'executive-navy',
    name: 'エグゼクティブ・ネイビー',
    number: '10',
    dark: true,
    accent: '#C9A84C',
    accentDark: '#A88830',
    bg: '#0A0F2E',
    bgAlt: '#0D1540',
    surface: '#111936',
    border: '#1E2B5A',
    shadow: '#050A20',
    text: '#E8EAF6',
    textSub: '#4A5580',
    red: '#C0392B',
    green: '#2E8B57',
    blue: '#4A90D9',
    previewColors: ['#0A0F2E', '#C9A84C', '#E8EAF6'],
  },
  {
    id: 'support-green',
    name: 'サポート・グリーン',
    number: '11',
    dark: false,
    accent: '#059669',
    accentDark: '#047857',
    bg: '#F0FDF4',
    bgAlt: '#DCFCE7',
    surface: '#FFFFFF',
    border: '#111111',
    shadow: '#111111',
    text: '#111111',
    textSub: '#6B7280',
    red: '#DC2626',
    green: '#059669',
    blue: '#2563EB',
    previewColors: ['#F0FDF4', '#059669', '#111111'],
  },
  {
    id: 'global-dark',
    name: 'グローバル・ダーク',
    number: '12',
    dark: true,
    accent: '#F59E0B',
    accentDark: '#D97706',
    bg: '#111827',
    bgAlt: '#1F2937',
    surface: '#1F2937',
    border: '#374151',
    shadow: '#0D1117',
    text: '#F9FAFB',
    textSub: '#6B7280',
    red: '#EF4444',
    green: '#34D399',
    blue: '#60A5FA',
    previewColors: ['#111827', '#F59E0B', '#374151'],
  },
  {
    id: 'engineer-blue',
    name: 'エンジニア・ブルー',
    number: '13',
    dark: false,
    accent: '#1D4ED8',
    accentDark: '#1E40AF',
    bg: '#F1F5F9',
    bgAlt: '#EFF6FF',
    surface: '#FFFFFF',
    border: '#CBD5E1',
    shadow: '#CBD5E1',
    text: '#1E293B',
    textSub: '#64748B',
    red: '#DC2626',
    green: '#16A34A',
    blue: '#1D4ED8',
    previewColors: ['#F1F5F9', '#1D4ED8', '#CBD5E1'],
  },
  {
    id: 'lab-white',
    name: 'ラボ・ホワイト',
    number: '14',
    dark: false,
    accent: '#15803D',
    accentDark: '#166534',
    bg: '#F8FAFC',
    bgAlt: '#F0FDF4',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    shadow: '#E2E8F0',
    text: '#0F172A',
    textSub: '#64748B',
    red: '#DC2626',
    green: '#15803D',
    blue: '#0EA5E9',
    previewColors: ['#F8FAFC', '#15803D', '#0EA5E9'],
  },
  {
    id: 'field-orange',
    name: 'フィールド・オレンジ',
    number: '15',
    dark: true,
    accent: '#EA580C',
    accentDark: '#C2410C',
    bg: '#1C1917',
    bgAlt: '#292524',
    surface: '#292524',
    border: '#44403C',
    shadow: '#0C0A09',
    text: '#FAFAF9',
    textSub: '#A8A29E',
    red: '#EF4444',
    green: '#4ADE80',
    blue: '#60A5FA',
    previewColors: ['#1C1917', '#EA580C', '#FAFAF9'],
  },
  {
    id: 'office-lavender',
    name: 'オフィス・ラベンダー',
    number: '16',
    dark: false,
    accent: '#9333EA',
    accentDark: '#7E22CE',
    bg: '#FAF5FF',
    bgAlt: '#F3E8FF',
    surface: '#FFFFFF',
    border: '#E9D5FF',
    shadow: '#E9D5FF',
    text: '#111111',
    textSub: '#6B7280',
    red: '#DC2626',
    green: '#16A34A',
    blue: '#2563EB',
    previewColors: ['#FAF5FF', '#9333EA', '#E9D5FF'],
  },
];

// デフォルトテーマID
export const DEFAULT_THEME_ID: ColorThemeId = 'factory-yellow';

// ============================================================
// テーマファクトリ（カラーテーマ対応）
// ============================================================

export const createFactflowTheme = (dark = false, themeId?: ColorThemeId) => {
  // カラーテーマが指定されている場合はそちらを優先
  const colorTheme = themeId
    ? COLOR_THEMES.find(t => t.id === themeId)
    : null;

  let C: { bg: string; bgAlt: string; black: string; yellow: string; yellowDark: string; white: string; gray: string; grayMid: string; grayDark: string; red: string; green: string; blue: string; };
  let border: string;
  let shadow: string;
  let shadowSm: string;

  if (colorTheme) {
    // カラーテーマ指定時
    C = {
      bg: colorTheme.bg,
      bgAlt: colorTheme.bgAlt,
      black: colorTheme.text,
      yellow: colorTheme.accent,
      yellowDark: colorTheme.accentDark,
      white: colorTheme.surface,
      gray: colorTheme.bgAlt,
      grayMid: colorTheme.border,
      grayDark: colorTheme.textSub,
      red: colorTheme.red,
      green: colorTheme.green,
      blue: colorTheme.blue,
    };
    border = `2.5px solid ${colorTheme.border}`;
    shadow = `4px 4px 0px ${colorTheme.shadow}`;
    shadowSm = `3px 3px 0px ${colorTheme.shadow}`;
  } else {
    // 従来のダーク/ライト切替
    C = dark ? DARK_COLORS : COLORS;
    const borderColor = dark ? '#6B7280' : COLORS.black;
    const shadowColor = dark ? '#4B5563' : COLORS.black;
    border = `2.5px solid ${borderColor}`;
    shadow = `4px 4px 0px ${shadowColor}`;
    shadowSm = `3px 3px 0px ${shadowColor}`;
  }

  const isDark = colorTheme ? colorTheme.dark : dark;

  return createTheme({
    palette: {
      mode: isDark ? 'dark' : 'light',
      primary: { main: C.yellow, contrastText: isDark ? '#111111' : C.black },
      secondary: { main: C.black, contrastText: C.yellow },
      error:   { main: C.red },
      success: { main: C.green },
      background: { default: C.bg, paper: C.white },
      text: { primary: C.black, secondary: C.grayDark },
    },

    typography: {
      fontFamily: '"Space Grotesk", "Helvetica Neue", Arial, sans-serif',
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      subtitle1: {
        fontFamily: '"Space Mono", monospace',
        fontWeight: 700,
        letterSpacing: '0.06em',
      },
      subtitle2: {
        fontFamily: '"Space Mono", monospace',
        fontSize: '0.7rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase' as const,
      },
      caption: {
        fontFamily: '"Space Mono", monospace',
        fontSize: '0.65rem',
        letterSpacing: '0.06em',
      },
      button: {
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'none' as const,
      },
    },

    shape: { borderRadius: 0 },

    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            border,
            boxShadow: shadowSm,
            borderRadius: 0,
            transition: 'transform 0.08s, box-shadow 0.08s',
            '&:hover': { transform: 'translate(3px, 3px)', boxShadow: 'none' },
            '&:active': { transform: 'translate(3px, 3px)', boxShadow: 'none' },
          },
          outlined: {
            backgroundColor: C.white,
            '&:hover': { backgroundColor: C.gray },
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            border: `2px solid ${C.grayMid}`,
            fontFamily: '"Space Mono", monospace',
            fontSize: '0.65rem',
            fontWeight: 700,
            letterSpacing: '0.05em',
            height: 22,
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: { borderRadius: 0, border, boxShadow: shadow },
          elevation0: { boxShadow: 'none', border },
        },
      },

      MuiDivider: {
        styleOverrides: {
          root: { borderColor: C.grayMid, borderWidth: '1.5px' },
        },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: C.grayMid, borderWidth: '2px' },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: C.black },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: C.yellow, borderWidth: '2.5px' },
          },
        },
      },

      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: C.black,
            color: C.yellow,
            fontFamily: '"Space Mono", monospace',
            fontSize: '0.65rem',
            borderRadius: 0,
            border: `1px solid ${C.yellow}`,
          },
        },
      },

      MuiAppBar: {
        styleOverrides: {
          root: { boxShadow: 'none', borderBottom: `3px solid ${C.yellow}` },
        },
      },
    },
  });
};

// 後方互換性のためデフォルトエクスポートも維持
export const theme = createFactflowTheme(false);

// ネオブルータリズム共通シャドウ（後方互換）
export const BRUTALIST_SHADOW    = `4px 4px 0px ${COLORS.black}`;
export const BRUTALIST_SHADOW_SM = `3px 3px 0px ${COLORS.black}`;
export const BRUTALIST_BORDER    = `2.5px solid ${COLORS.black}`;
export const DARK_BRUTALIST_SHADOW    = `4px 4px 0px #4B5563`;
export const DARK_BRUTALIST_SHADOW_SM = `3px 3px 0px #4B5563`;
export const DARK_BRUTALIST_BORDER    = `2.5px solid #6B7280`;
