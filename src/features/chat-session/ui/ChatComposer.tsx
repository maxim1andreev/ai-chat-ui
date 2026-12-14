import { Button, TextArea } from '@admiral-ds/react-ui';
import { SendOutlined } from '@ant-design/icons';
import { ComposerPrimitive } from '@assistant-ui/react';
import './chatComposer.css';

export function ChatComposer({ isSending }: { isSending: boolean }) {
  return (
    <ComposerPrimitive.Root className="chat-widget-form">
      <ComposerPrimitive.Input asChild disabled={isSending}>
        <TextArea
          placeholder="Напишите сообщение..."
          rows={2}
          autoHeight={false}
          resizable={false}
        />
      </ComposerPrimitive.Input>

      <ComposerPrimitive.Send asChild>
        <Button
          appearance="primary"
          dimension="m"
          className="chat-widget-send"
          iconEnd={<SendOutlined />}
          loading={isSending}
        >
          Отправить
        </Button>
      </ComposerPrimitive.Send>
    </ComposerPrimitive.Root>
  );
}
