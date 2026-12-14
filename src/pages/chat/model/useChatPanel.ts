import { useState } from 'react';
import { useLauncherDrag } from './useLauncherDrag';

export function useChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { consumeDragClick, ...launcher } = useLauncherDrag();

  function toggleOpen() {
    if (consumeDragClick()) return;

    setIsOpen((open) => !open);
  }

  function toggleExpanded() {
    setIsExpanded((expanded) => !expanded);
  }

  return {
    ...launcher,
    isExpanded,
    isOpen,
    toggleExpanded,
    toggleOpen,
  };
}
