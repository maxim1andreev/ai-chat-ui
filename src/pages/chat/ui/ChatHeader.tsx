import {
  ServiceCloseOutline,
  SystemCloseFullscreenOutline,
  SystemOpenInFullOutline,
  SystemViewHistoryOutline,
} from '@admiral-ds/icons';
import { Button, T } from '@admiral-ds/react-ui';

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
  const ExpandIcon = isExpanded ? SystemCloseFullscreenOutline : SystemOpenInFullOutline;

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
          iconStart={<SystemViewHistoryOutline aria-hidden="true" />}
          onClick={onToggleHistory}
        >
          История
        </Button>
        <Button
          appearance="tertiary"
          dimension="s"
          type="button"
          iconStart={<ExpandIcon aria-hidden="true" />}
          aria-label={expandLabel}
          title={expandLabel}
          onClick={onToggleExpanded}
        />
        <Button
          appearance="tertiary"
          dimension="s"
          iconStart={<ServiceCloseOutline aria-hidden="true" />}
          onClick={onClose}
          aria-label="Свернуть чат"
        />
      </div>
    </header>
  );
}
