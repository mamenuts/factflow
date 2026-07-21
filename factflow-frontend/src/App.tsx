import { useMemo, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createFactflowTheme, COLOR_THEMES } from './styles/theme';
import type { ColorThemeId } from './styles/theme';
import { useBoardStore } from './store/boardStore';
import { BoardPage } from './pages/BoardPage';
import './styles/globals.css';

// ============================================================
// App — ルーティング + ダーク/ライトテーマ切替
// uiPrefs.darkMode を Zustand ストアから読んで ThemeProvider に渡す
// また document.documentElement の data-theme 属性も同期して CSS変数にも反映
// ============================================================

function AppInner() {
  const darkMode = useBoardStore(s => s.uiPrefs?.darkMode ?? false);
  const colorThemeId = useBoardStore(s => s.uiPrefs?.colorThemeId) as ColorThemeId | undefined;
  const theme = useMemo(
    () => createFactflowTheme(darkMode, colorThemeId),
    [darkMode, colorThemeId]
  );

  // CSS変数への反映（globals.cssの[data-theme="dark"]を有効化）
  useEffect(() => {
    const isDark = colorThemeId
      ? (COLOR_THEMES.find(t => t.id === colorThemeId)?.dark ?? darkMode)
      : darkMode;
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [darkMode, colorThemeId]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/board" element={<BoardPage />} />
          <Route path="*" element={<Navigate to="/board" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

function App() {
  return <AppInner />;
}

export default App;
