import { Client, GatewayIntentBits, Partials, EmbedBuilder, TextChannel } from "discord.js";
import { logger } from "./logger";

const OWNER_DISCORD_TAG = "kdb.2";
const GUILD_INVITE = "https://discord.gg/QzrNwnUR6j";

let client: Client | null = null;
let notifyChannelId: string | null = null;

export function initDiscordBot() {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) {
    logger.warn("DISCORD_BOT_TOKEN not set — Discord bot disabled");
    return;
  }

  client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.DirectMessages,
      GatewayIntentBits.GuildMembers,
    ],
    partials: [Partials.Channel, Partials.Message],
  });

  client.once("ready", async () => {
    logger.info({ tag: client!.user?.tag }, "Discord bot ready");

    // Find a notifications channel in the first guild
    for (const guild of client!.guilds.cache.values()) {
      const ch = guild.channels.cache.find(
        (c) => c.isTextBased() && ["notifications", "بوتات", "bot", "general", "عام"].includes(c.name.toLowerCase())
      );
      if (ch) {
        notifyChannelId = ch.id;
        break;
      }
    }
    if (!notifyChannelId && client!.guilds.cache.size > 0) {
      const guild = client!.guilds.cache.first()!;
      const ch = guild.channels.cache.find((c) => c.isTextBased());
      if (ch) notifyChannelId = ch.id;
    }
  });

  client.login(token).catch((err) => {
    logger.error({ err }, "Discord bot login failed");
  });
}

export async function sendDM(discordUserId: string, content: string): Promise<boolean> {
  if (!client) return false;
  try {
    const user = await client.users.fetch(discordUserId);
    await user.send(content);
    return true;
  } catch (err) {
    logger.warn({ err, discordUserId }, "Failed to send Discord DM");
    return false;
  }
}

export async function sendChannelNotification(embed: EmbedBuilder): Promise<boolean> {
  if (!client || !notifyChannelId) return false;
  try {
    const ch = await client.channels.fetch(notifyChannelId) as TextChannel;
    await ch.send({ embeds: [embed] });
    return true;
  } catch (err) {
    logger.warn({ err }, "Failed to send Discord channel notification");
    return false;
  }
}

export async function notifyNewOrder(opts: {
  orderId: number;
  username: string;
  discordUserId: string | null;
  serviceName: string;
  game: string;
  price: number;
  currency: string;
}) {
  const msg =
    `✅ **طلب جديد #${opts.orderId}**\n` +
    `👤 العميل: **${opts.username}**\n` +
    `🎮 اللعبة: **${opts.game}** — ${opts.serviceName}\n` +
    `💰 السعر: **${opts.price} ${opts.currency}**\n` +
    `⏳ الحالة: قيد الانتظار — بانتظار تأكيد الدفع`;

  // DM the customer
  if (opts.discordUserId) {
    await sendDM(
      opts.discordUserId,
      `✅ **تم استلام طلبك #${opts.orderId} بنجاح!**\n` +
      `🎮 الخدمة: ${opts.serviceName} (${opts.game})\n` +
      `💰 المبلغ: ${opts.price} ${opts.currency}\n\n` +
      `📢 يرجى إتمام الدفع وإرسال إثبات الدفع من خلال الموقع.\n` +
      `🔗 ${GUILD_INVITE}`
    );
  }

  // Notify channel
  const embed = new EmbedBuilder()
    .setColor(0x7c3aed)
    .setTitle(`🆕 طلب جديد #${opts.orderId}`)
    .addFields(
      { name: "العميل", value: opts.username, inline: true },
      { name: "اللعبة", value: opts.game, inline: true },
      { name: "الخدمة", value: opts.serviceName, inline: false },
      { name: "السعر", value: `${opts.price} ${opts.currency}`, inline: true },
    )
    .setTimestamp();

  await sendChannelNotification(embed);
}

export async function notifyOrderStatus(opts: {
  orderId: number;
  discordUserId: string | null;
  newStatus: string;
  accountDetails?: string | null;
}) {
  const statusMap: Record<string, string> = {
    in_progress: "🔄 جاري العمل على طلبك",
    completed: "✅ تم إتمام طلبك بنجاح",
    cancelled: "❌ تم إلغاء طلبك",
    pending: "⏳ طلبك قيد الانتظار",
  };

  if (!opts.discordUserId) return;

  let msg = `**${statusMap[opts.newStatus] || opts.newStatus}** — طلب #${opts.orderId}`;

  if (opts.newStatus === "completed" && opts.accountDetails) {
    msg +=
      `\n\n📦 **تفاصيل الأكونت:**\n\`\`\`\n${opts.accountDetails}\n\`\`\`` +
      `\n\n⚠️ يرجى تغيير كلمة المرور فور الاستلام.`;
  }

  await sendDM(opts.discordUserId, msg);
}

export async function notifyPaymentConfirmed(opts: {
  orderId: number;
  discordUserId: string | null;
  username: string;
}) {
  if (opts.discordUserId) {
    await sendDM(
      opts.discordUserId,
      `💚 **تم تأكيد دفعك لطلب #${opts.orderId}!**\n` +
      `سيبدأ فريقنا بالعمل على طلبك قريباً. شكراً لثقتك بـ THUNDER LVL! ⚡`
    );
  }

  const embed = new EmbedBuilder()
    .setColor(0x22c55e)
    .setTitle(`💰 دفع مؤكد — طلب #${opts.orderId}`)
    .addFields({ name: "العميل", value: opts.username })
    .setTimestamp();
  await sendChannelNotification(embed);
}

export async function notifyAdminNewChatMessage(opts: {
  username: string;
  message: string;
  conversationId: number;
}) {
  const embed = new EmbedBuilder()
    .setColor(0xf59e0b)
    .setTitle(`💬 رسالة جديدة من ${opts.username}`)
    .setDescription(opts.message.slice(0, 500))
    .setFooter({ text: `محادثة #${opts.conversationId}` })
    .setTimestamp();
  await sendChannelNotification(embed);
}
