const { Events } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        console.log(`🤖 ${client.user.tag} está online!`);
        console.log(`📊 Conectado a ${client.guilds.cache.size} servidor(es)`);
        console.log(`👥 Servindo ${client.users.cache.size} utilizador(es)`);
        
        // Definir status do bot
        client.user.setActivity({
            name: `${config.bot.name} v${config.bot.version}`,
            type: 0 // 0 = Playing, 1 = Streaming, 2 = Listening, 3 = Watching
        });
        
        console.log('✅ Bot inicializado com sucesso!');
    }
};

