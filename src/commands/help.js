const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Mostra informações sobre os comandos disponíveis')
        .addStringOption(option =>
            option.setName('comando')
                .setDescription('Comando específico para obter ajuda')
                .setRequired(false)
        ),
    
    category: 'utility',
    cooldown: config.cooldowns.utility,
    
    async execute(interaction, client) {
        const commandName = interaction.options.getString('comando');
        
        if (commandName) {
            // Mostrar ajuda para um comando específico
            const command = client.commands.get(commandName);
            
            if (!command) {
                const embed = new EmbedBuilder()
                    .setColor(config.colors.error)
                    .setTitle(`${config.emojis.error} Comando não encontrado`)
                    .setDescription(`O comando \`${commandName}\` não existe.`)
                    .setTimestamp();
                
                return await interaction.reply({ embeds: [embed], ephemeral: true });
            }
            
            const embed = new EmbedBuilder()
                .setColor(config.colors.info)
                .setTitle(`📖 Ajuda: /${command.data.name}`)
                .setDescription(command.data.description)
                .addFields(
                    { name: '📂 Categoria', value: command.category || 'Geral', inline: true },
                    { name: '⏱️ Cooldown', value: `${command.cooldown || config.cooldowns.default}s`, inline: true }
                )
                .setTimestamp();
            
            // Adicionar opções se existirem
            if (command.data.options && command.data.options.length > 0) {
                const optionsText = command.data.options.map(option => {
                    const required = option.required ? '(obrigatório)' : '(opcional)';
                    return `\`${option.name}\` ${required} - ${option.description}`;
                }).join('\n');
                
                embed.addFields({ name: '⚙️ Opções', value: optionsText });
            }
            
            return await interaction.reply({ embeds: [embed] });
        }
        
        // Mostrar lista geral de comandos
        const categories = {};
        
        client.commands.forEach(command => {
            const category = command.category || 'Geral';
            if (!categories[category]) {
                categories[category] = [];
            }
            categories[category].push(command);
        });
        
        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`📚 ${config.bot.name} - Comandos`)
            .setDescription(`Use \`/help <comando>\` para obter ajuda detalhada sobre um comando específico.\n\n**Total de comandos:** ${client.commands.size}`)
            .setThumbnail(client.user.displayAvatarURL())
            .setTimestamp()
            .setFooter({ 
                text: `${config.bot.name} v${config.bot.version}`,
                iconURL: client.user.displayAvatarURL()
            });
        
        // Adicionar campos para cada categoria
        Object.keys(categories).forEach(category => {
            const commands = categories[category];
            const commandList = commands.map(cmd => `\`/${cmd.data.name}\``).join(', ');
            embed.addFields({ 
                name: `📂 ${category.charAt(0).toUpperCase() + category.slice(1)}`, 
                value: commandList,
                inline: false
            });
        });
        
        await interaction.reply({ embeds: [embed] });
    }
};

