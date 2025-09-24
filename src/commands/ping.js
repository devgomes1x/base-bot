const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Verifica a latência do bot'),
    
    category: 'utility',
    cooldown: config.cooldowns.utility,
    
    async execute(interaction, client) {
        const sent = await interaction.reply({ 
            content: '🏓 Calculando ping...', 
            fetchReply: true 
        });
        
        const embed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle('🏓 Pong!')
            .addFields(
                { 
                    name: '📡 Latência da API', 
                    value: `${sent.createdTimestamp - interaction.createdTimestamp}ms`, 
                    inline: true 
                },
                { 
                    name: '💓 Heartbeat', 
                    value: `${Math.round(client.ws.ping)}ms`, 
                    inline: true 
                }
            )
            .setTimestamp()
            .setFooter({ 
                text: `Solicitado por ${interaction.user.tag}`, 
                iconURL: interaction.user.displayAvatarURL() 
            });
        
        await interaction.editReply({ 
            content: null, 
            embeds: [embed] 
        });
    }
};

