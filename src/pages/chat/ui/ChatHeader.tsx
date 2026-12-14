import { Button, T } from '@admiral-ds/react-ui';
import {
  CloseOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';

type ChatHeaderProps = {
  title?: string;
  isExpanded: boolean;
  onToggleHistory: () => void;
  onToggleExpanded: () => void;
  onClose: () => void;
};

export function ChatHeader({
  title,
  isExpanded,
  onToggleHistory,
  onToggleExpanded,
  onClose,
}: ChatHeaderProps) {
  const expandLabel = isExpanded ? 'Восстановить размер чата' : 'Развернуть чат';

  return (
    <header className="chat-widget-topbar">
      <div className="chat-widget-heading">
        <T as="span" font="Button/Button 2">
          AI Chat
        </T>
        <T as="span" font="Caption/Caption 1">
          {title || 'Диалог'}
        </T>
      </div>

      <div className="chat-widget-controls">
        <Button
          appearance="tertiary"
          dimension="s"
          iconStart={<UnorderedListOutlined />}
          onClick={onToggleHistory}
        >
          История
        </Button>
        <Button
          appearance="tertiary"
          dimension="s"
          type="button"
          iconStart={isExpanded ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
          aria-label={expandLabel}
          title={expandLabel}
          onClick={onToggleExpanded}
        />
        <Button
          appearance="tertiary"
          dimension="s"
          iconStart={<CloseOutlined />}
          onClick={onClose}
          aria-label="Свернуть чат"
        />
      </div>
    </header>
  );
}
