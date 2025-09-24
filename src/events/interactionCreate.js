const { Events } = require('discord.js');
const { handleCooldown } = require('../utils/cooldownManager');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        // Verificar se é um comando slash
        if (!interaction.isChatInputCommand()) return;
        
        const command = client.commands.get(interaction.commandName);
        
        if (!command) {
            console.error(`❌ Comando ${interaction.commandName} não encontrado.`);
            return;
        }
        
        try {
            // Verificar cooldown
            const cooldownResult = handleCooldown(interaction, command);
            if (cooldownResult.onCooldown) {
                return await interaction.reply({
                    content: `⏳ Aguarde ${cooldownResult.timeLeft.toFixed(1)} segundos antes de usar este comando novamente.`,
                    ephemeral: true
                });
            }
            
            // Executar o comando
            await command.execute(interaction, client);
            
            console.log(`📝 Comando ${interaction.commandName} executado por ${interaction.user.tag}`);
            
        } catch (error) {
            console.error(`❌ Erro ao executar comando ${interaction.commandName}:`, error);
            
            const errorMessage = {
                content: '❌ Ocorreu um erro ao executar este comando!',
                ephemeral: true
            };
            
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(errorMessage);
            } else {
                await interaction.reply(errorMessage);
            }
        }
    }
};

