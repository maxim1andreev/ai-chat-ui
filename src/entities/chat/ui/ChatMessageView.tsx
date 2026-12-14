import { Spinner, T } from '@admiral-ds/react-ui';
import { MessagePrimitive } from '@assistant-ui/react';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { ChatTable } from './ChatTable';
import './chatMessage.css';

const messageParts = {
  data: { by_name: { table: ChatTable } },
  Text: function MarkdownText({ text }: { text: string }) {
    return (
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
        {text}
      </ReactMarkdown>
    );
  },
};

export function ChatMessageView({ isUser, isPending }: { isUser: boolean; isPending: boolean }) {
  if (isPending) {
    return (
      <MessagePrimitive.Root className="chat-widget-message-row">
        <article className="chat-widget-bubble chat-widget-bubble-assistant">
          <div className="chat-widget-loading">
            <Spinner />
            <T as="span" font="Caption/Caption 1">
              AI печатает...
            </T>
          </div>
        </article>
      </MessagePrimitive.Root>
    );
  }

  return (
    <MessagePrimitive.Root
      className={`chat-widget-message-row ${isUser ? 'chat-widget-message-row-user' : ''}`}
    >
      <article
        className={`chat-widget-bubble ${
          isUser ? 'chat-widget-bubble-user' : 'chat-widget-bubble-assistant'
        }`}
      >
        <div className="chat-widget-bubble-meta">
          <span className="chat-widget-bubble-badge">{isUser ? 'Вы' : 'AI'}</span>
        </div>
        <div className="chat-widget-markdown">
          <MessagePrimitive.Parts components={messageParts} />
        </div>
      </article>
    </MessagePrimitive.Root>
  );
}
