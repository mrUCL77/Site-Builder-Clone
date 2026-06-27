import {
  Client, GatewayIntentBits, Partials,
  EmbedBuilder, TextChannel,
  SlashCommandBuilder, REST, Routes,
  ChatInputCommandInteraction, InteractionType,
  MessageFlags,
} from "discord.js";
import { logger } from "./logger";

const GUILD_INVITE = "https://discord.gg/QzrNwnUR6j";
const BOT_NAME = "THUNDERseller";

let client: Client | null = null;
let notifyChannelId: string | null = null;
let botUserId: string | null = null;

// ─── Slash commands definition ─────────────────────────────────────────────
const COMMANDS = [
  new SlashCommandBuilder()
    .setName("help")
    .setDescription("🆘 عرض قائمة الأوامر المتاحة")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("🏓 التحقق من حالة البوت")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("services")
    .setDescription("🎮 عرض خدمات البوستنج المتاحة")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("prices")
    .setDescription("💰 عرض أسعار الخدمات")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("payment")
    .setDescription("💳 عرض طرق الدفع المتاحة")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("discord")
    .setDescription("🔗 الحصول على رابط سيرفرنا")
    .toJSON(),
];

// ─── Reply helpers ─────────────────────────────────────────────────────────
function helpEmbed() {
  return new EmbedBuilder()
    .setColor(0xa855f7)
    .setTitle("⚡ THUNDER LVL — قائمة الأوامر")
    .setDescription("مرحباً! أنا **THUNDERseller** بوت خدمة عملاء THUNDER LVL")
    .addFields(
      { name: "/help",     value: "عرض هذه القائمة",              inline: true },
      { name: "/ping",     value: "التحقق من حالة البوت",          inline: true },
      { name: "/services", value: "عرض خدمات البوستنج المتاحة",   inline: true },
      { name: "/prices",   value: "عرض الأسعار",                   inline: true },
      { name: "/payment",  value: "طرق الدفع المتاحة",            inline: true },
      { name: "/discord",  value: "رابط السيرفر",                  inline: true },
    )
    .setFooter({ text: `THUNDER LVL • ${GUILD_INVITE}` })
    .setTimestamp();
}

function servicesEmbed() {
  return new EmbedBuilder()
    .setColor(0xa855f7)
    .setTitle("🎮 خدمات THUNDER LVL")
    .addFields(
      { name: "⚡ Valorant", value: "رفع رتبة من Iron وصل Radiant — تبدأ من **299 EGP**", inline: false },
      { name: "♟️ TFT", value: "رفع رتبة Teamfight Tactics — تبدأ من **249 EGP**", inline: false },
      { name: "🏆 League of Legends", value: "رفع رتبة LoL — تبدأ من **349 EGP**", inline: false },
      { name: "🔫 PUBG", value: "رفع النقاط في المباريات المصنفة — تبدأ من **199 EGP**", inline: false },
    )
    .setFooter({ text: "سجّل الآن على موقعنا لطلب الخدمة!" })
    .setTimestamp();
}

function pricesEmbed() {
  return new EmbedBuilder()
    .setColor(0xfbbf24)
    .setTitle("💰 أسعار THUNDER LVL")
    .addFields(
      { name: "🎮 Valorant",        value: "Iron → Gold: **299 EGP**\nGold → Plat: **499 EGP**\nPlat → Diamond: **799 EGP**", inline: true },
      { name: "🏆 League of Legends", value: "Bronze → Gold: **349 EGP**\nGold → Plat: **549 EGP**", inline: true },
      { name: "🔫 PUBG",            value: "Bronze → Gold: **199 EGP**\nGold → Platinum: **349 EGP**", inline: true },
    )
    .setFooter({ text: "الأسعار تختلف حسب الرتبة الحالية والمطلوبة" })
    .setTimestamp();
}

function paymentEmbed() {
  return new EmbedBuilder()
    .setColor(0x22d3ee)
    .setTitle("💳 طرق الدفع")
    .addFields(
      { name: "🇪🇬 مصر",  value: "📱 فودافون كاش\n💸 انستاباي\n🟡 فوري\n🏦 تحويل بنكي", inline: true },
      { name: "🌍 دولي",  value: "🅿️ PayPal\n🌍 Wise\n₮ USDT (TRC20)\n🔶 Binance Pay", inline: true },
    )
    .setFooter({ text: "ادفع من خلال الموقع وابعت إثبات الدفع" })
    .setTimestamp();
}

// ─── Bot initialization ────────────────────────────────────────────────────
export async function initDiscordBot() {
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
    botUserId = client!.user!.id;
    logger.info({ tag: client!.user?.tag, id: botUserId }, "⚡ Discord bot ready");

    // Register slash commands globally
    const rest = new REST({ version: "10" }).setToken(token);
    try {
      await rest.put(Routes.applicationCommands(botUserId!), { body: COMMANDS });
      logger.info("Discord slash commands registered globally");
    } catch (err) {
      logger.warn({ err }, "Failed to register slash commands");
    }

    // Find best notification channel
    for (const guild of client!.guilds.cache.values()) {
      const ch = guild.channels.cache.find(
        (c) => c.isTextBased() && (
          c.name.includes("bot") || c.name.includes("notifications") ||
          c.name.includes("بوت") || c.name.includes("general") ||
          c.name.includes("عام") || c.name.includes("welcome")
        )
      );
      if (ch) { notifyChannelId = ch.id; break; }
    }
    if (!notifyChannelId && client!.guilds.cache.size > 0) {
      const ch = client!.guilds.cache.first()!.channels.cache.find((c) => c.isTextBased());
      if (ch) notifyChannelId = ch.id;
    }

    // Send startup message
    if (notifyChannelId) {
      const embed = new EmbedBuilder()
        .setColor(0xa855f7)
        .setTitle("⚡ THUNDERseller متصل!")
        .setDescription("البوت جاهز لاستقبال الطلبات والإشعارات.")
        .setTimestamp();
      sendChannelNotification(embed).catch(() => {});
    }
  });

  // ── Slash command handler ──
  client.on("interactionCreate", async (interaction) => {
    if (interaction.type !== InteractionType.ApplicationCommand) return;
    const cmd = interaction as ChatInputCommandInteraction;

    switch (cmd.commandName) {
      case "help":
        await cmd.reply({ embeds: [helpEmbed()], flags: MessageFlags.Ephemeral });
        break;
      case "ping":
        await cmd.reply({
          embeds: [new EmbedBuilder()
            .setColor(0x22d3ee)
            .setTitle("🏓 Pong!")
            .setDescription(`البوت يعمل بشكل طبيعي ✅\nالـ Latency: **${client!.ws.ping}ms**`)
            .setTimestamp()],
          flags: MessageFlags.Ephemeral,
        });
        break;
      case "services":
        await cmd.reply({ embeds: [servicesEmbed()] });
        break;
      case "prices":
        await cmd.reply({ embeds: [pricesEmbed()] });
        break;
      case "payment":
        await cmd.reply({ embeds: [paymentEmbed()], flags: MessageFlags.Ephemeral });
        break;
      case "discord":
        await cmd.reply({
          embeds: [new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle("🔗 سيرفر THUNDER LVL")
            .setDescription(`انضم إلينا على ديسكورد!\n${GUILD_INVITE}`)
            .setTimestamp()],
        });
        break;
    }
  });

  client.login(token).catch((err) => {
    logger.error({ err }, "Discord bot login failed");
  });
}

// ─── Utility functions ──────────────────────────────────────────────────────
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
    logger.warn({ err }, "Failed to send Discord notification");
    return false;
  }
}

export async function notifyNewOrder(opts: {
  orderId: number; username: string; discordUserId: string | null;
  serviceName: string; game: string; price: number; currency: string;
}) {
  if (opts.discordUserId) {
    await sendDM(opts.discordUserId,
      `⚡ **تم استلام طلبك #${opts.orderId} بنجاح!**\n` +
      `🎮 الخدمة: **${opts.serviceName}** (${opts.game})\n` +
      `💰 المبلغ: **${opts.price} ${opts.currency}**\n\n` +
      `📢 أكمل الدفع من الموقع وسنبدأ فوراً! ⚡\n${GUILD_INVITE}`
    );
  }
  await sendChannelNotification(
    new EmbedBuilder().setColor(0xa855f7).setTitle(`🆕 طلب جديد #${opts.orderId}`)
      .addFields(
        { name: "العميل", value: opts.username, inline: true },
        { name: "اللعبة", value: opts.game, inline: true },
        { name: "الخدمة", value: opts.serviceName, inline: false },
        { name: "السعر", value: `${opts.price} ${opts.currency}`, inline: true },
      ).setTimestamp()
  );
}

export async function notifyOrderStatus(opts: {
  orderId: number; discordUserId: string | null;
  newStatus: string; accountDetails?: string | null;
}) {
  if (!opts.discordUserId) return;
  const statusMap: Record<string, string> = {
    in_progress: "🔄 جاري العمل على طلبك",
    completed:   "✅ تم إتمام طلبك بنجاح!",
    cancelled:   "❌ تم إلغاء طلبك",
    pending:     "⏳ طلبك قيد الانتظار",
  };
  let msg = `**${statusMap[opts.newStatus] || opts.newStatus}** — طلب #${opts.orderId}`;
  if (opts.newStatus === "completed" && opts.accountDetails) {
    msg += `\n\n📦 **تفاصيل الأكونت:**\n\`\`\`\n${opts.accountDetails}\n\`\`\`\n⚠️ غير كلمة المرور فور الاستلام!`;
  }
  await sendDM(opts.discordUserId, msg);
}

export async function notifyPaymentConfirmed(opts: {
  orderId: number; discordUserId: string | null; username: string;
}) {
  if (opts.discordUserId) {
    await sendDM(opts.discordUserId,
      `💚 **تم تأكيد دفعك لطلب #${opts.orderId}!**\n` +
      `سيبدأ فريقنا فوراً. شكراً لثقتك بـ **THUNDER LVL** ⚡`
    );
  }
  await sendChannelNotification(
    new EmbedBuilder().setColor(0x22c55e).setTitle(`💰 دفع مؤكد — طلب #${opts.orderId}`)
      .addFields({ name: "العميل", value: opts.username }).setTimestamp()
  );
}

export async function notifyAdminNewChatMessage(opts: {
  username: string; message: string; conversationId: number;
}) {
  await sendChannelNotification(
    new EmbedBuilder().setColor(0xfbbf24).setTitle(`💬 رسالة جديدة من ${opts.username}`)
      .setDescription(opts.message.slice(0, 500))
      .setFooter({ text: `محادثة #${opts.conversationId}` }).setTimestamp()
  );
}
