import { ServicePlusOutline } from '@admiral-ds/icons';
import { Button, T } from '@admiral-ds/react-ui';
import { getChatPreview, type ChatState } from '../../../entities/chat';

type ChatHistoryProps = {
  chats: ChatState[];
  activeChatId: string | null;
  isCreatingChat: boolean;
  onCreateChat: () => void;
  onSelectChat: (chatId: string) => void;
};

export function ChatHistory({
  chats,
  activeChatId,
  isCreatingChat,
  onCreateChat,
  onSelectChat,
}: ChatHistoryProps) {
  return (
    <aside className="chat-widget-history" aria-label="История чатов">
      <Button
        appearance="secondary"
        dimension="m"
        iconStart={<ServicePlusOutline aria-hidden="true" />}
        onClick={onCreateChat}
        loading={isCreatingChat}
      >
        Новый чат
      </Button>

      <div className="chat-widget-history-list">
        {chats.map((chat) => (
          <button
            key={chat.id}
            type="button"
            className={`chat-widget-history-item ${chat.id === activeChatId ? 'active' : ''}`}
            onClick={() => onSelectChat(chat.id)}
          >
            <T as="span" font="Body/Body 2 Short">
              {chat.title}
            </T>
            <T as="span" font="Caption/Caption 1">
              {getChatPreview(chat)}
            </T>
          </button>
        ))}
      </div>
    </aside>
  );
}
