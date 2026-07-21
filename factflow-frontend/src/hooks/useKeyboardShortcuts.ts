import { useEffect } from 'react';
import { useBoardStore } from '../store/boardStore';

// ============================================================
// useKeyboardShortcuts — グローバルキーボードショートカット
//
// Ctrl/Cmd + Z  → Undo
// Ctrl/Cmd + Y  → Redo
// Ctrl/Cmd + Shift + Z → Redo (Mac流)
// Escape        → フィルターリセット（テキスト入力中は無効）
// ============================================================

export function useKeyboardShortcuts() {
  const { undo, redo, resetFilter, canUndo, canRedo } = useBoardStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMac  = navigator.platform.toUpperCase().includes('MAC');
      const mod    = isMac ? e.metaKey : e.ctrlKey;
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      // Undo: Ctrl/Cmd + Z
      if (mod && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        if (canUndo) undo();
        return;
      }

      // Redo: Ctrl/Cmd + Y  または  Ctrl/Cmd + Shift + Z
      if ((mod && e.key === 'y') || (mod && e.shiftKey && e.key === 'z')) {
        e.preventDefault();
        if (canRedo) redo();
        return;
      }

      // Escape: フィルターリセット（入力中は無効）
      if (e.key === 'Escape' && !isInput) {
        resetFilter();
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, resetFilter, canUndo, canRedo]);
}
