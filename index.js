const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { loadCommands } = require('./src/handlers/commandHandler');
const { loadEvents } = require('./src/handlers/eventHandler');
const config = require('./config/config');
require('dotenv').config();

// Criar instância do cliente Discord
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates
    ]
});

// Inicializar coleções
client.commands = new Collection();
client.cooldowns = new Collection();

// Função principal de inicialização
async function init() {
    try {
        console.log('🚀 Iniciando o bot...');
        
        // Carregar comandos e eventos
        await loadCommands(client);
        await loadEvents(client);
        
        // Fazer login no Discord
        await client.login(process.env.DISCORD_TOKEN);
        
    } catch (error) {
        console.error('❌ Erro ao inicializar o bot:', error);
        process.exit(1);
    }
}

// Tratamento de erros não capturados
process.on('unhandledRejection', error => {
    console.error('❌ Erro não tratado:', error);
});

process.on('uncaughtException', error => {
    console.error('❌ Exceção não capturada:', error);
    process.exit(1);
});

// Inicializar o bot
init();

