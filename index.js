import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import {
  Client,
  GatewayIntentBits,
  EmbedBuilder
} from 'discord.js';

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const craftsPath = path.resolve('data/crafts.json');

function loadCrafts() {
  if (!fs.existsSync(craftsPath)) {
    fs.mkdirSync(path.dirname(craftsPath), { recursive: true });
    fs.writeFileSync(craftsPath, JSON.stringify({}, null, 2), 'utf8');
  }

  return JSON.parse(fs.readFileSync(craftsPath, 'utf8'));
}

function saveCrafts(data) {
  fs.writeFileSync(craftsPath, JSON.stringify(data, null, 2), 'utf8');
}

function parseMateriais(input) {
  const materiais = {};
  const partes = input.split(',');

  for (const parte of partes) {
    const [nome, quantidade] = parte.split('=').map(v => v.trim());

    if (!nome || !quantidade || isNaN(Number(quantidade))) {
      throw new Error(`Formato inválido em: ${parte}`);
    }

    materiais[nome] = Number(quantidade);
  }

  return materiais;
}

function formatMateriais(materiais) {
  return Object.entries(materiais)
    .map(([nome, quantidade]) => `- **${nome}**: ${quantidade}`)
    .join('\n');
}

client.once('clientReady', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const crafts = loadCrafts();

  try {
    if (interaction.commandName === 'addcraft') {
      const item = interaction.options.getString('item', true).toLowerCase();
      const materiaisInput = interaction.options.getString('materiais', true);

      if (crafts[item]) {
        return interaction.reply({
          content: `❌ O craft **${item}** já existe.`,
          ephemeral: true
        });
      }

      const materiais = parseMateriais(materiaisInput);
      crafts[item] = materiais;
      saveCrafts(crafts);

      return interaction.reply({
        content: `✅ Craft **${item}** adicionado com sucesso.`
      });
    }

    if (interaction.commandName === 'editcraft') {
      const item = interaction.options.getString('item', true).toLowerCase();
      const materiaisInput = interaction.options.getString('materiais', true);

      if (!crafts[item]) {
        return interaction.reply({
          content: `❌ O craft **${item}** não existe.`,
          ephemeral: true
        });
      }

      const materiais = parseMateriais(materiaisInput);
      crafts[item] = materiais;
      saveCrafts(crafts);

      return interaction.reply({
        content: `✅ Craft **${item}** editado com sucesso.`
      });
    }

    if (interaction.commandName === 'removecraft') {
      const item = interaction.options.getString('item', true).toLowerCase();

      if (!crafts[item]) {
        return interaction.reply({
          content: `❌ O craft **${item}** não existe.`,
          ephemeral: true
        });
      }

      delete crafts[item];
      saveCrafts(crafts);

      return interaction.reply({
        content: `🗑️ Craft **${item}** removido com sucesso.`
      });
    }

    if (interaction.commandName === 'craft') {
      const item = interaction.options.getString('item', true).toLowerCase();

      if (!crafts[item]) {
        return interaction.reply({
          content: `❌ O craft **${item}** não existe.`,
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setTitle(`🛠️ Craft: ${item}`)
        .setDescription(formatMateriais(crafts[item]))
        .setColor(0x00AE86);

      return interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === 'listcrafts') {
      const items = Object.keys(crafts);

      if (items.length === 0) {
        return interaction.reply({
          content: '❌ Não existem crafts registados.',
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setTitle('📜 Lista de Crafts')
        .setDescription(items.map(item => `- **${item}**`).join('\n'))
        .setColor(0x5865F2);

      return interaction.reply({ embeds: [embed] });
    }
  } catch (error) {
    console.error(error);

    return interaction.reply({
      content: `❌ Erro: ${error.message}`,
      ephemeral: true
    });
  }
});

client.login(process.env.DISCORD_TOKEN);