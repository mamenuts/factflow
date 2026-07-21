import { useState } from 'react';
import {
  Box, Typography, Accordion, AccordionSummary, AccordionDetails,
  Chip, Divider, useTheme,
} from '@mui/material';
import { HelpOutlined, ExpandMore, Keyboard, ViewKanban, FilterList, Storage } from '@mui/icons-material';
import { COLORS } from '../styles/theme';

// ============================================================
// HelpPage — ヘルプ・操作ガイド画面
// ============================================================

const SHORTCUTS = [
  { key: 'Ctrl + Z',     desc: '操作を元に戻す（Undo）' },
  { key: 'Ctrl + Y',     desc: '操作をやり直す（Redo）' },
  { key: 'Ctrl + Shift + Z', desc: '操作をやり直す（Redo 代替）' },
  { key: 'Esc',          desc: 'フィルターをリセット / モーダルを閉じる' },
  { key: 'N',            desc: 'フォーカス中のカラムにカードを追加' },
  { key: 'F',            desc: 'フィルターパネルにフォーカス' },
  { key: '/',            desc: '検索フィールドにフォーカス' },
];

const QUICK_ADD_SYNTAX = [
  { syntax: '!緊急',   desc: '優先度を「緊急」に設定', example: '!緊急 コンベア点検' },
  { syntax: '!通常',   desc: '優先度を「通常」に設定', example: '!通常 月次レポート' },
  { syntax: '!低',     desc: '優先度を「低」に設定',   example: '!低 備品補充' },
  { syntax: '@田中',   desc: '担当者を「田中」に設定（前方一致）', example: '@田中 設備点検' },
  { syntax: '#保全',   desc: 'タグを追加',             example: '#保全 #安全 フィルター交換' },
];

const FEATURES = [
  {
    icon: <ViewKanban sx={{ fontSize: 18 }} />,
    title: 'ボードビュー',
    items: [
      'カードをドラッグ＆ドロップでカラム間を移動',
      'カラムヘッダーをドラッグで左右に並べ替え',
      'カードをダブルクリックで詳細ドロワーを開く',
      'カードホバー時の「コピー」ボタンで複製',
      '一括操作モードで複数カードを同時に移動・削除',
    ],
  },
  {
    icon: <FilterList sx={{ fontSize: 18 }} />,
    title: 'フィルター・検索',
    items: [
      '担当者・優先度・ラベル・期限でフィルタリング',
      'テキスト検索でタイトル・説明・タグを横断検索',
      'フィルター設定を「保存ビュー」として保存・再利用',
      'クイックフィルターチップで「緊急」「期限切れ」を即時絞り込み',
    ],
  },
  {
    icon: <Storage sx={{ fontSize: 18 }} />,
    title: 'データ管理',
    items: [
      'JSONエクスポート/インポートでデータのバックアップ・復元',
      'CSVエクスポートでExcelへのデータ連携',
      'ボード複製でテンプレートとして再利用',
      'アーカイブ機能で完了タスクを整理',
    ],
  },
];

const FAQ = [
  {
    q: 'カードを別のボードに移動するには？',
    a: 'カードの詳細ドロワーを開き、ヘッダーの「移動/コピー」ボタンをクリックします。移動先のボードとカラムを選択して実行してください。',
  },
  {
    q: 'ラベルを追加・編集するには？',
    a: 'ツールバーの「ラベル管理」ボタンをクリックします。ラベルの名前と色を設定でき、全ボードで共通して使用できます。',
  },
  {
    q: 'カスタムフィールドとは何ですか？',
    a: 'ボード固有の追加情報（工程番号・コスト・担当工場など）をカードに付与できる機能です。テキスト・数値・日付・選択・チェックボックスの5種類があります。「カスタムフィールド」ボタンから設定できます。',
  },
  {
    q: 'データはどこに保存されますか？',
    a: 'すべてのデータはブラウザのlocalStorageに保存されます。同じブラウザ・同じデバイスであれば再起動後もデータは保持されます。異なるデバイスへの移行にはJSONエクスポート/インポートをご利用ください。',
  },
  {
    q: 'Undo/Redoの上限はありますか？',
    a: 'ボードごとに最大30ステップまで履歴を保持します。Ctrl+Z（Undo）とCtrl+Y（Redo）で操作できます。',
  },
  {
    q: 'スプリント期間を設定するには？',
    a: 'ボード名の横にある「設定」アイコンをクリックし、スプリント開始日・終了日を設定します。ボードヘッダーに残り日数が表示されます。',
  },
];

export const HelpPage = () => {
  const muiTheme = useTheme();
  const isDark = muiTheme.palette.mode === 'dark';

  const [expanded, setExpanded] = useState<string | false>(false);

  const bg       = isDark ? '#1A1A1A' : COLORS.bg;
  const cardBg   = isDark ? '#2A2A2A' : COLORS.white;
  const border   = isDark ? '#EEEEEE' : COLORS.black;
  const textMain = isDark ? '#EEEEEE' : COLORS.black;
  const textSub  = isDark ? '#888888' : COLORS.grayDark;

  const sectionCard = (title: string, icon: React.ReactNode, children: React.ReactNode) => (
    <Box sx={{
      border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
      backgroundColor: cardBg, overflow: 'hidden', mb: 2.5,
    }}>
      <Box sx={{ px: 2.5, py: 1.5, backgroundColor: COLORS.black, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ color: COLORS.yellow }}>{icon}</Box>
        <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
          {title}
        </Typography>
      </Box>
      <Box sx={{ p: 2.5 }}>
        {children}
      </Box>
    </Box>
  );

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
          <HelpOutlined sx={{ fontSize: 20, color: COLORS.black }} />
        </Box>
        <Box>
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '1.1rem', color: textMain, letterSpacing: '0.05em' }}>
            ヘルプ
          </Typography>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: textSub }}>
            FACTFLOW 操作ガイド
          </Typography>
        </Box>
      </Box>

      {/* キーボードショートカット */}
      {sectionCard('キーボードショートカット', <Keyboard sx={{ fontSize: 18 }} />, (
        <Box sx={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 1,
        }}>
          {SHORTCUTS.map(s => (
            <Box key={s.key} sx={{
              display: 'flex', alignItems: 'center', gap: 1.5,
              p: 1.25, border: `1.5px solid ${isDark ? '#444' : COLORS.gray}`,
              backgroundColor: isDark ? '#1E1E1E' : COLORS.bgAlt,
            }}>
              <Chip
                label={s.key}
                size="small"
                sx={{
                  fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.65rem',
                  borderRadius: 0, backgroundColor: COLORS.black, color: COLORS.yellow,
                  border: `1.5px solid ${COLORS.yellow}`, flexShrink: 0,
                }}
              />
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: textSub }}>
                {s.desc}
              </Typography>
            </Box>
          ))}
        </Box>
      ))}

      {/* クイック追加記法 */}
      {sectionCard('クイック追加記法', <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 900, fontSize: '0.9rem', color: COLORS.yellow }}>!</Typography>, (
        <Box>
          <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: textSub, mb: 2 }}>
            カード追加時のテキストに以下の記法を含めると、属性を同時に設定できます。
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {QUICK_ADD_SYNTAX.map((s, i) => (
              <Box key={i} sx={{
                display: 'flex', alignItems: 'flex-start', gap: 2,
                p: 1.5, border: `1.5px solid ${isDark ? '#444' : COLORS.gray}`,
                backgroundColor: isDark ? '#1E1E1E' : COLORS.bgAlt,
              }}>
                <Chip
                  label={s.syntax}
                  size="small"
                  sx={{
                    fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.7rem',
                    borderRadius: 0, backgroundColor: COLORS.yellow, color: COLORS.black,
                    border: `1.5px solid ${COLORS.black}`, flexShrink: 0,
                  }}
                />
                <Box>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: textMain }}>{s.desc}</Typography>
                  <Typography sx={{ fontFamily: 'monospace', fontSize: '0.68rem', color: textSub, mt: 0.25 }}>
                    例: {s.example}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      ))}

      {/* 機能ガイド */}
      <Box sx={{
        border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
        backgroundColor: cardBg, overflow: 'hidden', mb: 2.5,
      }}>
        <Box sx={{ px: 2.5, py: 1.5, backgroundColor: COLORS.black }}>
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
            機能ガイド
          </Typography>
        </Box>
        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {FEATURES.map((f, fi) => (
            <Box key={f.title}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Box sx={{ color: COLORS.yellow }}>{f.icon}</Box>
                <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.8rem', color: textMain }}>
                  {f.title}
                </Typography>
              </Box>
              <Box sx={{ pl: 3, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {f.items.map((item, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <Box sx={{ width: 4, height: 4, mt: 0.7, backgroundColor: COLORS.yellow, flexShrink: 0 }} />
                    <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: textSub }}>
                      {item}
                    </Typography>
                  </Box>
                ))}
              </Box>
              {fi < FEATURES.length - 1 && <Divider sx={{ mt: 2, borderColor: isDark ? '#333' : COLORS.gray }} />}
            </Box>
          ))}
        </Box>
      </Box>

      {/* FAQ */}
      <Box sx={{
        border: `2.5px solid ${border}`, boxShadow: `4px 4px 0 ${border}`,
        backgroundColor: cardBg, overflow: 'hidden',
      }}>
        <Box sx={{ px: 2.5, py: 1.5, backgroundColor: COLORS.black }}>
          <Typography sx={{ fontFamily: '"Space Mono", monospace', fontWeight: 700, fontSize: '0.75rem', color: COLORS.yellow, letterSpacing: '0.1em' }}>
            よくある質問 (FAQ)
          </Typography>
        </Box>
        {FAQ.map((item, i) => (
          <Accordion
            key={i}
            expanded={expanded === `faq-${i}`}
            onChange={(_, isExpanded) => setExpanded(isExpanded ? `faq-${i}` : false)}
            disableGutters
            elevation={0}
            sx={{
              backgroundColor: 'transparent',
              borderBottom: i < FAQ.length - 1 ? `1.5px solid ${isDark ? '#333' : COLORS.gray}` : 'none',
              '&::before': { display: 'none' },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMore sx={{ color: COLORS.yellow }} />}
              sx={{
                px: 2.5, py: 0.5,
                '&:hover': { backgroundColor: isDark ? '#333' : COLORS.bgAlt },
                '& .MuiAccordionSummary-content': { my: 1.25 },
              }}
            >
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: textMain }}>
                Q. {item.q}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 2.5, pb: 2, pt: 0 }}>
              <Typography sx={{ fontFamily: 'monospace', fontSize: '0.78rem', color: textSub, lineHeight: 1.7 }}>
                {item.a}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </Box>
  );
};
