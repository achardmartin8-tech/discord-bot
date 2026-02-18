const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionsBitField,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// ================== CONFIG ==================

const TOKEN = "process.env.TOKEN";

const ROL_STAFF = "1473442601251242165";
const CANAL_LOGS = "1468812791342305424";

const CAT_COMPRAS = "1470939104878526668";
const CAT_PARTNER = "1470939367643021332";
const CAT_CONSULTAS = "1470938751063556111";

// ============================================

client.once("ready", () => {
  console.log(`🟢 Bot conectado como ${client.user.tag}`);
});

// PANEL PRINCIPAL
client.on("messageCreate", async (msg) => {
  if (msg.content === "!panel") {
    const embed = new EmbedBuilder()
      .setTitle("🛒 Tienda Oficial — tiincho's community")
      .setDescription("Seleccioná una opción para abrir tu ticket")
      .setColor("Green");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("comprar")
        .setLabel("🛒 Comprar")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId("partner")
        .setLabel("🤝 Partner")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId("consultas")
        .setLabel("❓ Consultas")
        .setStyle(ButtonStyle.Secondary)
    );

    msg.channel.send({ embeds: [embed], components: [row] });
  }
});

// INTERACCIONES
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  const { guild, member, customId } = interaction;

  let categoria;
  let nombre;
  let embedTicket;

  // -------- COMPRAS --------
  if (customId === "comprar") {
    categoria = CAT_COMPRAS;
    nombre = "compra";

    embedTicket = new EmbedBuilder()
      .setTitle("🛒 Ticket de Compra")
      .setDescription(
        `Gracias por abrir un ticket de **compra**.\n\n` +
        `📌 Enviá:\n` +
        `• Producto deseado\n` +
        `• Método de pago\n` +
        `• Comprobante (si ya pagaste)\n\n` +
        `⏳ Un staff te atenderá en breve.`
      )
      .setColor("Green");
  }

  // -------- PARTNER --------
  if (customId === "partner") {
    categoria = CAT_PARTNER;
    nombre = "partner";

    embedTicket = new EmbedBuilder()
      .setTitle("🤝 Ticket de Partner")
      .setDescription(
        `Gracias por abrir un ticket de **partner**.\n\n` +
        `📌 Enviá:\n` +
        `• Información de tu comunidad\n` +
        `• Propuesta\n` +
        `• Beneficios mutuos\n\n` +
        `⏳ Un staff evaluará tu solicitud.`
      )
      .setColor("Blue");
  }

  // -------- CONSULTAS --------
  if (customId === "consultas") {
    categoria = CAT_CONSULTAS;
    nombre = "consulta";

    embedTicket = new EmbedBuilder()
      .setTitle("❓ Ticket de Consulta")
      .setDescription(
        `Gracias por abrir un ticket de **consulta**.\n\n` +
        `📌 Detallá tu duda o problema.\n\n` +
        `⏳ Un staff te responderá lo antes posible.`
      )
      .setColor("Grey");
  }

  // -------- CREAR TICKET --------
  if (categoria) {
    const canal = await guild.channels.create({
      name: `${nombre}-${interaction.user.username}`,
      type: ChannelType.GuildText,
      parent: categoria,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages
          ]
        },
        {
          id: ROL_STAFF,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages
          ]
        }
      ]
    });

    const rowCerrar = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("cerrar_ticket")
        .setLabel("❌ Cerrar Ticket")
        .setStyle(ButtonStyle.Danger)
    );

    canal.send({
      content: `🎫 Ticket creado por ${interaction.user}`,
      embeds: [embedTicket],
      components: [rowCerrar]
    });

    interaction.reply({ content: `✅ Ticket creado: ${canal}`, ephemeral: true });

    log(guild, `🎫 Ticket ${nombre} abierto por ${interaction.user.tag}`);
  }

  // -------- CERRAR TICKET --------
  if (customId === "cerrar_ticket") {
    if (!member.roles.cache.has(ROL_STAFF)) {
      return interaction.reply({
        content: "❌ Solo el staff puede cerrar tickets.",
        ephemeral: true
      });
    }

    await interaction.reply({
      content: "🗑️ Cerrando ticket...",
      ephemeral: true
    });

    log(guild, `❌ Ticket cerrado por ${interaction.user.tag}`);

    setTimeout(() => {
      interaction.channel.delete();
    }, 3000);
  }
});

// LOGS
function log(guild, mensaje) {
  const canal = guild.channels.cache.get(CANAL_LOGS);
  if (canal) canal.send(mensaje);
}

client.login(TOKEN);
