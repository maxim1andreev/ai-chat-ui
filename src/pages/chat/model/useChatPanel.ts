import { useState } from 'react';
import { useLauncherDrag } from './useLauncherDrag';

export function useChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const { consumeDragClick, ...launcher } = useLauncherDrag();

  function showChat() {
    setIsOpen(true);
  }

  function toggleOpen() {
    if (consumeDragClick()) return;

    setIsHistoryOpen(false);
    setIsOpen(!isOpen);
  }

  function toggleHistory() {
    setIsHistoryOpen((open) => !open);
  }

  function toggleExpanded() {
    setIsExpanded((expanded) => !expanded);
  }

  return {
    ...launcher,
    isExpanded,
    isHistoryOpen,
    isOpen,
    showChat,
    toggleExpanded,
    toggleHistory,
    toggleOpen,
  };
}
