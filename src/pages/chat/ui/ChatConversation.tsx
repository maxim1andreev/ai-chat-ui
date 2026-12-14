import { T } from '@admiral-ds/react-ui';
import { ThreadPrimitive } from '@assistant-ui/react';
import { ChatMessageView } from '../../../entities/chat';
import { ChatComposer } from '../../../features/chat-session';

function ErrorNotice({ message }: { message: string }) {
  if (!message) return null;

  return (
    <div className="chat-widget-notice" role="status">
      <T as="span" font="Caption/Caption 1">
        {message}
      </T>
    </div>
  );
}

export function ChatConversation({ initError, error, isSending }: {
  initError: string;
  error: string;
  isSending: boolean;
}) {
  return (
    <ThreadPrimitive.Root className="chat-widget-conversation">
      <ErrorNotice message={initError} />

      <ThreadPrimitive.Viewport
        className="chat-widget-messages"
        aria-live="polite"
        scrollToBottomOnRunStart={false}
      >
        <ThreadPrimitive.Messages>
          {({ message }) => (
            <ChatMessageView
              isUser={message.role === 'user'}
              isPending={message.metadata.isOptimistic === true}
            />
          )}
        </ThreadPrimitive.Messages>
      </ThreadPrimitive.Viewport>

      <ErrorNotice message={error} />

      <ChatComposer isSending={isSending} />
    </ThreadPrimitive.Root>
  );
}
