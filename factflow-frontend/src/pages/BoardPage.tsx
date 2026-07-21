import { Box } from '@mui/material';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { BoardToolbar } from '../components/layout/BoardToolbar';
import KpiBar from '../components/layout/KpiBar';
import FilterBar from '../components/layout/FilterBar';
import { KanbanBoard } from '../components/kanban/KanbanBoard';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useBoardStore } from '../store/boardStore';
import { NotificationsPage } from './NotificationsPage';
import { ProfilePage } from './ProfilePage';
import { DisplaySettingsPage } from './DisplaySettingsPage';
import { HelpPage } from './HelpPage';
import { SystemSettingsPage } from './SystemSettingsPage';
import { GlobalDashboardPage } from './GlobalDashboardPage';

// ============================================================
// BoardPage — メインページ（activePage に応じてコンテンツを切り替え）
// ============================================================

export const BoardPage = () => {
  // グローバルキーボードショートカット（Ctrl+Z/Y, Esc）
  useKeyboardShortcuts();

  const { uiPrefs } = useBoardStore();
  const activePage = uiPrefs.activePage ?? 'board';

  // ボードページ以外ではツールバー・KPIバー・フィルターバーを非表示
  const isBoardPage = activePage === 'board';

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':    return <GlobalDashboardPage />;
      case 'notifications': return <NotificationsPage />;
      case 'profile':      return <ProfilePage />;
      case 'display':      return <DisplaySettingsPage />;
      case 'help':         return <HelpPage />;
      case 'settings':     return <SystemSettingsPage />;
      default:             return <KanbanBoard />;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* ヘッダー（常時表示） */}
      <Header />

      {/* KPIバー・フィルターバー・ツールバー（ボードページのみ） */}
      {isBoardPage && (
        <>
          <KpiBar />
          <FilterBar />
          <BoardToolbar />
        </>
      )}

      {/* メインエリア: サイドバー + コンテンツ */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        {renderContent()}
      </Box>
    </Box>
  );
};
