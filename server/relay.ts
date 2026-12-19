export type RelayKind = 'idea' | 'support';

export interface RelayMessage {
  chat: { id: number; type?: string };
  from?: { id?: number; first_name?: string; username?: string; is_bot?: boolean };
  text?: string;
  reply_to_message?: {
    text?: string;
    from?: { id?: number; is_bot?: boolean };
  };
}

export function parseAdminIds(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  const ids = raw.split(',').map((id) => id.trim());
  if (ids.some((id) => !/^[1-9]\d{0,18}$/.test(id))) return [];
  return [...new Set(ids)];
}

export function isPrivateSender(message: RelayMessage): boolean {
  return message.chat.type === 'private' && Boolean(message.from?.id) &&
    String(message.from?.id) === String(message.chat.id);
}

export function getSelectedKind(text: string): RelayKind | undefined {
  const normalized = text.trim().toLowerCase();
  if (/^\/start(?:@\w+)?\s+idea$/.test(normalized) || /^\/idea(?:@\w+)?$/.test(normalized)) return 'idea';
  if (/^\/start(?:@\w+)?\s+support$/.test(normalized) || /^\/support(?:@\w+)?$/.test(normalized)) return 'support';
  return undefined;
}

export function buildAdminMessage(message: RelayMessage, kind: RelayKind): string {
  const name = (message.from?.first_name || 'Пользователь').replace(/[\r\n]/g, ' ').slice(0, 100);
  const username = message.from?.username && /^[A-Za-z0-9_]{1,32}$/.test(message.from.username)
    ? ` (@${message.from.username})` : '';
  const label = kind === 'idea' ? 'Предложение услуги и цены' : 'Обращение в поддержку';
  return `#FK_DIALOG:${message.chat.id}\n${label}\nОт: ${name}${username}\n\n${message.text?.trim() || ''}\n\nЧтобы ответить пользователю, ответьте на это сообщение.`;
}

export function extractReplyTarget(message: RelayMessage, botId: string): string | undefined {
  const original = message.reply_to_message;
  if (!original?.from?.is_bot || String(original.from.id) !== botId) return undefined;
  const target = /^#FK_DIALOG:([1-9]\d{0,18})\n/.exec(original.text || '')?.[1];
  return target;
}
