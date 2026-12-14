import { CategoryChatOutline } from '@admiral-ds/icons';
import { FloatingButton } from '@admiral-ds/react-ui';
import { AssistantRuntimeProvider } from '@assistant-ui/react';
import { renderSpecConfig, useChatSession } from '../../../features/chat-session';
import { useChatPanel } from '../model/useChatPanel';
import { ChatConversation } from './ChatConversation';
import { ChatHeader } from './ChatHeader';
import { ChatHistory } from './ChatHistory';
import './chatPage.css';

export function ChatPage() {
  const panel = useChatPanel();
  const session = useChatSession(panel.showChat);
  const { anchorPosition, isExpanded, isHistoryOpen, isOpen } = panel;

  return (
    <AssistantRuntimeProvider runtime={session.runtime} config={renderSpecConfig}>
      <div
        className="chat-widget-anchor"
        style={
          !isOpen && anchorPosition
            ? { left: anchorPosition.x, top: anchorPosition.y, right: 'auto', bottom: 'auto' }
            : undefined
        }
      >
        {!isOpen && (
          <div
            className="chat-widget-launcher-drag-area"
            ref={panel.launcherRef}
            onMouseDown={panel.handleLauncherMouseDown}
            onTouchStart={panel.handleLauncherTouchStart}
          >
            <FloatingButton
              className="chat-widget-launcher"
              appearance="primary"
              dimension="xl"
              tooltip="Открыть AI чат"
              onClick={panel.toggleOpen}
              aria-label="Открыть AI чат"
            >
              <CategoryChatOutline aria-hidden="true" />
            </FloatingButton>
          </div>
        )}

        {isOpen && (
          <div
            className={`chat-widget-panel ${isHistoryOpen ? 'history-open' : ''} ${isExpanded ? 'is-expanded' : ''}`}
            role="dialog"
            aria-label="AI чат"
          >
            <div className="chat-widget-shell">
              <ChatHeader
                title={session.activeChat?.title}
                isExpanded={isExpanded}
                onToggleHistory={panel.toggleHistory}
                onToggleExpanded={panel.toggleExpanded}
                onClose={panel.toggleOpen}
              />
              <div className={`chat-widget-body ${isHistoryOpen ? 'history-open' : ''}`}>
                {isHistoryOpen && (
                  <ChatHistory
                    chats={session.chats}
                    activeChatId={session.activeChatId}
                    isCreatingChat={session.isCreatingChat}
                    onCreateChat={session.handleCreateChat}
                    onSelectChat={session.handleSelectChat}
                  />
                )}
                <ChatConversation
                  initError={session.initError}
                  error={session.error}
                  isSending={session.isSending}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </AssistantRuntimeProvider>
  );
}
