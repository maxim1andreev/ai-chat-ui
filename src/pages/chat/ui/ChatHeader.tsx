import {
  ServiceCloseOutline,
  SystemCloseFullscreenOutline,
  SystemOpenInFullOutline,
} from '@admiral-ds/icons';
import { Button, T } from '@admiral-ds/react-ui';

type ChatHeaderProps = {
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onClose: () => void;
};

export function ChatHeader({
  isExpanded,
  onToggleExpanded,
  onClose,
}: ChatHeaderProps) {
  const expandLabel = isExpanded ? 'Восстановить размер чата' : 'Развернуть чат';
  const ExpandIcon = isExpanded ? SystemCloseFullscreenOutline : SystemOpenInFullOutline;

  return (
    <header className="chat-widget-topbar">
      <T as="span" font="Button/Button 2">
        AI Chat
      </T>

      <div className="chat-widget-controls">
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
