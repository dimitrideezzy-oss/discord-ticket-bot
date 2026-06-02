const {
  Client,
  GatewayIntentBits,
  Partials,
  PermissionsBitField,
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

// 🔑 TOKEN (Render = process.env.TOKEN)
const TOKEN = process.env.TOKEN;

// 📁 CONFIG
const CATEGORY_NAME = "Tickets";

// 📩 PANEL TICKET
client.on("messageCreate", async (message) => {
  if (message.content === "!ticketpanel") {

    message.delete().catch(() => {}); // 👈 cache la commande

    const embed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle("🌿 Contacter le Staff")
      .setDescription(
`Une **question** ?  
Un **doute** ?  
Quelque chose à nous **signaler** ?  

Alors tu es au **bon endroit** !

Tu peux nous contacter de manière **privée**, directement avec notre équipe de modération.

---

Clique sur le bouton **📩 Ouvrir un ticket** et explique ta demande le plus clairement possible.`
      );

    const button = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("create_ticket")
        .setLabel("Ouvrir un ticket")
        .setEmoji("📩")
        .setStyle(ButtonStyle.Primary)
    );

    message.channel.send({ embeds: [embed], components: [button] });
  }
});

// 🎫 INTERACTIONS
client.on("interactionCreate", async (interaction) => {

  // 📩 OUVRIR TICKET
  if (interaction.customId === "create_ticket") {

    const guild = interaction.guild;
    const user = interaction.user;

    // ❌ anti double ticket
    const existing = guild.channels.cache.find(c => c.name === `ticket-${user.id}`);
    if (existing) {
      return interaction.reply({ content: "❌ Tu as déjà un ticket ouvert.", ephemeral: true });
    }

    // 📁 catégorie
    let category = guild.channels.cache.find(
      c => c.name === CATEGORY_NAME && c.type === ChannelType.GuildCategory
    );

    if (!category) {
      category = await guild.channels.create({
        name: CATEGORY_NAME,
        type: ChannelType.GuildCategory
      });
    }

    // 🎫 salon ticket
    const channel = await guild.channels.create({
      name: `ticket-${user.username}`,
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory
          ]
        }
      ]
    });

    // 🔒 bouton fermer
    const closeButton = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("close_ticket")
        .setLabel("Fermer le ticket")
        .setEmoji("🔒")
        .setStyle(ButtonStyle.Danger)
    );

    channel.send({
      content: `👋 Bonjour ${user} !\nExplique ton problème ici, un staff va te répondre.`,
      components: [closeButton]
    });

    interaction.reply({
      content: `✅ Ticket créé : ${channel}`,
      ephemeral: true
    });
  }

  // 🔒 FERMER TICKET
  if (interaction.customId === "close_ticket") {

    await interaction.reply("🔒 Fermeture du ticket...");

    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 3000);
  }
});

client.login(process.env.TOKEN);