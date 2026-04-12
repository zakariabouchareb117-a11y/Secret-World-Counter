const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.TELEGRAM_ADMIN_CHAT_ID;

const BASE = `https://api.telegram.org/bot${TOKEN}`;

async function callTelegram(method: string, body: object): Promise<any> {
  if (!TOKEN || !ADMIN_CHAT_ID) return null;
  try {
    const res = await fetch(`${BASE}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.json();
  } catch (e) {
    console.error("[Telegram]", method, e);
    return null;
  }
}

export async function notifyNewRegistration(userId: number, username: string, email: string) {
  if (!TOKEN || !ADMIN_CHAT_ID) return;

  const text =
    `🔔 *طلب تسجيل جديد*\n\n` +
    `👤 الاسم: *${username}*\n` +
    `📧 الإيميل: \`${email}\`\n` +
    `🆔 معرّف: \`${userId}\`\n\n` +
    `هل تريد الموافقة على هذا الحساب؟`;

  await callTelegram("sendMessage", {
    chat_id: ADMIN_CHAT_ID,
    text,
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "✅ موافقة", callback_data: `approve_${userId}` },
          { text: "❌ رفض", callback_data: `reject_${userId}` },
        ],
      ],
    },
  });
}

export async function notifyApproval(username: string, approved: boolean) {
  if (!TOKEN || !ADMIN_CHAT_ID) return;
  const icon = approved ? "✅" : "❌";
  const action = approved ? "تمت الموافقة" : "تم الرفض";
  await callTelegram("sendMessage", {
    chat_id: ADMIN_CHAT_ID,
    text: `${icon} *${action}* على حساب: *${username}*`,
    parse_mode: "Markdown",
  });
}

export async function sendMessageToAdmin(text: string) {
  if (!TOKEN || !ADMIN_CHAT_ID) return;
  await callTelegram("sendMessage", {
    chat_id: ADMIN_CHAT_ID,
    text,
    parse_mode: "Markdown",
  });
}

export async function answerCallback(callbackQueryId: string, text: string) {
  await callTelegram("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    text,
    show_alert: true,
  });
}

export async function editMessageReplyMarkup(chatId: string | number, messageId: number, text: string) {
  await callTelegram("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "Markdown",
  });
}

export async function setWebhook(url: string) {
  if (!TOKEN) return;
  const res = await callTelegram("setWebhook", { url, drop_pending_updates: true });
  console.log("[Telegram] Webhook set:", res?.description || res);
}

export async function deleteWebhook() {
  if (!TOKEN) return;
  await callTelegram("deleteWebhook", { drop_pending_updates: false });
}
