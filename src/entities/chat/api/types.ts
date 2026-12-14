import type { ChatReply, ChatTableData, ChatToolCall, NormalizedChat } from '../model/types';

export interface ApiChatEntryDto {
  uid: string;
  entryType: 'USER' | 'ASSISTANT';
  message: string;
  table?: ChatTableData;
  toolCalls?: ChatToolCall[];
  createdAt?: string;
}

export interface ApiChatDto {
  uid: string;
  name: string;
  createdAt?: string;
  entries?: ApiChatEntryDto[];
}

export interface ApiChatsPageDto {
  chats: ApiChatDto[];
}

export interface ApiSendMessageResponse extends ApiChatDto {
  entries: ApiChatEntryDto[];
}

export interface SendMessageResult {
  reply: ChatReply;
  finalChat?: NormalizedChat;
}
