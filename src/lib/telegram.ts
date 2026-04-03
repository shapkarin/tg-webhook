const API_BASE = 'https://api.telegram.org';

export interface TelegramBotInfo {
  id: number;
  is_bot: boolean;
  first_name: string;
  username: string;
  can_join_groups?: boolean;
  can_read_all_group_messages?: boolean;
  supports_inline_queries?: boolean;
}

export interface WebhookInfo {
  url: string;
  has_custom_certificate: boolean;
  pending_update_count: number;
  ip_address?: string;
  last_error_date?: number;
  last_error_message?: string;
  last_synchronization_error_date?: number;
  max_connections?: number;
  allowed_updates?: string[];
}

export const tgApi = async (token: string, method: string, params: Record<string, any> = {}) => {
  const body = new URLSearchParams();
  for (const k in params) {
    if (params[k] !== null && params[k] !== undefined && params[k] !== '') {
      body.append(k, typeof params[k] === 'object' ? JSON.stringify(params[k]) : String(params[k]));
    }
  }

  const url = `${API_BASE}/bot${token}/${method}`;

  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: body.toString()
    });
    return await resp.json();
  } catch (error) {
    console.error(`Telegram API Error (${method}):`, error);
    throw error;
  }
};

export const fetchBotInfo = async (token: string): Promise<TelegramBotInfo | null> => {
  try {
    const data = await tgApi(token, 'getMe');
    if (data.ok) return data.result;
    return null;
  } catch (error) {
    return null;
  }
};

export const getWebhookInfo = async (token: string): Promise<WebhookInfo | null> => {
    try {
      const data = await tgApi(token, 'getWebhookInfo');
      if (data.ok) return data.result;
      return null;
    } catch (error) {
      return null;
    }
}

export const setWebhook = async (token: string, params: Record<string, any>) => {
  return await tgApi(token, 'setWebhook', params);
};

export const deleteWebhook = async (token: string, dropPending: boolean = false) => {
  const params: Record<string, any> = {};
  if (dropPending) params.drop_pending_updates = 'true';
  return await tgApi(token, 'deleteWebhook', params);
};

export const getUpdates = async (token: string, params: Record<string, any> = {}, signal?: AbortSignal) => {
  const body = new URLSearchParams();
  for (const k in params) {
    if (params[k] !== null && params[k] !== undefined && params[k] !== '') {
      body.append(k, typeof params[k] === 'object' ? JSON.stringify(params[k]) : String(params[k]));
    }
  }

  const url = `${API_BASE}/bot${token}/getUpdates`;

  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: body.toString(),
      signal
    });
    return await resp.json();
  } catch (error) {
    throw error;
  }
};

export const sendMessage = async (token: string, chatId: number | string, text: string) => {
  return await tgApi(token, 'sendMessage', { chat_id: chatId, text });
};

// Mock responses for Demo Mode
export const mockBotInfo: TelegramBotInfo = {
  id: 123456789,
  is_bot: true,
  first_name: 'Demo Bot',
  username: 'demo_bot'
};

export const mockWebhookInfo: WebhookInfo = {
  url: 'https://example.com/demo/webhook',
  has_custom_certificate: false,
  pending_update_count: 0,
  max_connections: 40,
  allowed_updates: ['message', 'callback_query']
};
