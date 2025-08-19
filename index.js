// ملف: index.js

const { Client } = require("discord.js-selfbot-v13");
const { joinVoiceChannel, getVoiceConnection } = require("@discordjs/voice");

// التوكن والمعرفات تجي من القفل (Environment Variables)
const TOKEN = process.env.USER_TOKEN;
const GUILD_ID = process.env.GUILD_ID;
const VOICE_CHANNEL_ID = process.env.VOICE_CHANNEL_ID;

const client = new Client({ checkUpdate: false });

async function connectVoice() {
  const guild = client.guilds.cache.get(GUILD_ID);
  const channel = guild?.channels.cache.get(VOICE_CHANNEL_ID);

  if (!channel || !channel.isVoiceBased()) {
    console.log("❌ الروم غير موجود أو مش صوتي");
    return;
  }

  try {
    // إذا فيه اتصال سابق، افصله
    const oldConnection = getVoiceConnection(GUILD_ID);
    if (oldConnection) oldConnection.destroy();

    // دخول جديد للروم
    joinVoiceChannel({
      channelId: VOICE_CHANNEL_ID,
      guildId: GUILD_ID,
      adapterCreator: guild.voiceAdapterCreator,
      selfMute: false,
      selfDeaf: true
    });

    console.log("🎧 دخلت الروم الصوتي");
  } catch (err) {
    console.error("⚠️ خطأ:", err);
  }
}

client.on("ready", () => {
  console.log(`✅ Logged in as ${client.user.username}`);
  connectVoice();

  // نبضات كل 30 ثانية
  setInterval(() => {
    const connection = getVoiceConnection(GUILD_ID);
    if (connection) {
      console.log("💓 heartbeat للروم شغال");
    } else {
      console.log("🔄 إعادة الاتصال...");
      connectVoice();
    }
  }, 30_000);
});

client.on("voiceStateUpdate", (oldState, newState) => {
  if (newState.id === client.user.id && !newState.channelId) {
    console.log("❌ طلعت من الروم – بحاول أرجع");
    setTimeout(connectVoice, 5_000);
  }
});

client.login(TOKEN);
