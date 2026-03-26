import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const commands = [
  new SlashCommandBuilder()
    .setName('addcraft')
    .setDescription('Adicionar um craft novo')
    .addStringOption(option =>
      option.setName('item')
        .setDescription('Nome do item')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('materiais')
        .setDescription('Ex: aço=5,couro=20,tecido=18')
        .setRequired(true)),

  new SlashCommandBuilder()
    .setName('editcraft')
    .setDescription('Editar um craft existente')
    .addStringOption(option =>
      option.setName('item')
        .setDescription('Nome do item')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('materiais')
        .setDescription('Ex: aço=10,couro=15')
        .setRequired(true)),

  new SlashCommandBuilder()
    .setName('removecraft')
    .setDescription('Remover um craft')
    .addStringOption(option =>
      option.setName('item')
        .setDescription('Nome do item')
        .setRequired(true)),

  new SlashCommandBuilder()
    .setName('craft')
    .setDescription('Ver os materiais de um craft')
    .addStringOption(option =>
      option.setName('item')
        .setDescription('Nome do item')
        .setRequired(true)),

  new SlashCommandBuilder()
    .setName('listcrafts')
    .setDescription('Listar todos os crafts')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

try {
  console.log('A registar slash commands...');
  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
    { body: commands }
  );
  console.log('Slash commands registados com sucesso.');
} catch (error) {
  console.error(error);
}