# Exemplos de Uso

Este ficheiro contém exemplos práticos de como usar e expandir a base do bot Discord.

## 📝 Exemplo de Comando Simples

```javascript
// src/commands/userinfo.js
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Mostra informações sobre um utilizador')
        .addUserOption(option =>
            option.setName('utilizador')
                .setDescription('O utilizador para obter informações')
                .setRequired(false)
        ),
    
    category: 'utility',
    cooldown: 3,
    
    async execute(interaction, client) {
        const user = interaction.options.getUser('utilizador') || interaction.user;
        const member = interaction.guild.members.cache.get(user.id);
        
        const embed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle(`📋 Informações de ${user.tag}`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: '🆔 ID', value: user.id, inline: true },
                { name: '📅 Conta criada', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`, inline: true },
                { name: '🤖 Bot', value: user.bot ? 'Sim' : 'Não', inline: true }
            );
        
        if (member) {
            embed.addFields(
                { name: '📥 Entrou no servidor', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`, inline: true },
                { name: '🎭 Roles', value: member.roles.cache.filter(role => role.name !== '@everyone').map(role => role.toString()).join(', ') || 'Nenhuma', inline: false }
            );
        }
        
        await interaction.reply({ embeds: [embed] });
    }
};
```

## 🛡️ Exemplo de Comando com Verificação de Permissões

```javascript
// src/commands/kick.js
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { PermissionChecker } = require('../utils/permissionChecker');
const { CustomEmbedBuilder } = require('../utils/embedBuilder');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Expulsa um membro do servidor')
        .addUserOption(option =>
            option.setName('membro')
                .setDescription('O membro a ser expulso')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('motivo')
                .setDescription('Motivo da expulsão')
                .setRequired(false)
        ),
    
    category: 'moderation',
    cooldown: config.cooldowns.moderation,
    
    async execute(interaction, client) {
        // Verificar se o utilizador tem permissão
        if (!PermissionChecker.canKickMembers(interaction.member)) {
            const embed = CustomEmbedBuilder.error(
                'Sem Permissão',
                'Não tens permissão para expulsar membros.'
            );
            return await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        
        // Verificar se o bot tem permissão
        const botPermissions = PermissionChecker.checkBotPermissions(
            interaction.guild,
            [PermissionFlagsBits.KickMembers]
        );
        
        if (!botPermissions.hasAll) {
            const embed = CustomEmbedBuilder.error(
                'Bot sem Permissão',
                'Não tenho permissão para expulsar membros.'
            );
            return await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        
        const targetUser = interaction.options.getUser('membro');
        const targetMember = interaction.guild.members.cache.get(targetUser.id);
        const reason = interaction.options.getString('motivo') || 'Nenhum motivo fornecido';
        
        // Verificações de segurança
        if (!targetMember) {
            const embed = CustomEmbedBuilder.error(
                'Membro não encontrado',
                'Este utilizador não está no servidor.'
            );
            return await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        
        if (targetMember.id === interaction.user.id) {
            const embed = CustomEmbedBuilder.error(
                'Ação Inválida',
                'Não podes expulsar-te a ti mesmo.'
            );
            return await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        
        if (!targetMember.kickable) {
            const embed = CustomEmbedBuilder.error(
                'Não é Possível Expulsar',
                'Não posso expulsar este membro (role superior ou proprietário).'
            );
            return await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        
        try {
            await targetMember.kick(reason);
            
            const embed = CustomEmbedBuilder.success(
                'Membro Expulso',
                `${targetUser.tag} foi expulso do servidor.`
            ).addFields(
                { name: 'Motivo', value: reason, inline: true },
                { name: 'Moderador', value: interaction.user.tag, inline: true }
            );
            
            await interaction.reply({ embeds: [embed] });
            
        } catch (error) {
            console.error('Erro ao expulsar membro:', error);
            const embed = CustomEmbedBuilder.error(
                'Erro',
                'Ocorreu um erro ao tentar expulsar o membro.'
            );
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};
```

## 🎉 Exemplo de Evento Personalizado

```javascript
// src/events/guildMemberAdd.js
const { Events, EmbedBuilder } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member, client) {
        // Canal de boas-vindas (configurar no config.js)
        const welcomeChannelId = '123456789012345678'; // Substitua pelo ID do canal
        const welcomeChannel = member.guild.channels.cache.get(welcomeChannelId);
        
        if (!welcomeChannel) return;
        
        const embed = new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle(`${config.emojis.success} Bem-vindo(a)!`)
            .setDescription(`Olá ${member.user.toString()}, bem-vindo(a) ao **${member.guild.name}**!`)
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: '👤 Membro', value: `${member.user.tag}`, inline: true },
                { name: '📊 Total de Membros', value: `${member.guild.memberCount}`, inline: true },
                { name: '📅 Conta Criada', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: member.guild.name, iconURL: member.guild.iconURL() });
        
        try {
            await welcomeChannel.send({ embeds: [embed] });
        } catch (error) {
            console.error('Erro ao enviar mensagem de boas-vindas:', error);
        }
    }
};
```

## 🔧 Exemplo de Utilitário Personalizado

```javascript
// src/utils/timeFormatter.js

class TimeFormatter {
    static formatDuration(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        const parts = [];
        
        if (days > 0) parts.push(`${days}d`);
        if (hours % 24 > 0) parts.push(`${hours % 24}h`);
        if (minutes % 60 > 0) parts.push(`${minutes % 60}m`);
        if (seconds % 60 > 0) parts.push(`${seconds % 60}s`);
        
        return parts.join(' ') || '0s';
    }
    
    static formatTimestamp(timestamp, format = 'F') {
        return `<t:${Math.floor(timestamp / 1000)}:${format}>`;
    }
    
    static getRelativeTime(timestamp) {
        return `<t:${Math.floor(timestamp / 1000)}:R>`;
    }
}

module.exports = { TimeFormatter };
```

## 📊 Exemplo de Comando com Paginação

```javascript
// src/commands/serverinfo.js
const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Mostra informações detalhadas sobre o servidor'),
    
    category: 'utility',
    cooldown: 5,
    
    async execute(interaction, client) {
        const guild = interaction.guild;
        
        // Página 1 - Informações Gerais
        const generalEmbed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle(`📋 ${guild.name} - Informações Gerais`)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .addFields(
                { name: '🆔 ID', value: guild.id, inline: true },
                { name: '👑 Proprietário', value: `<@${guild.ownerId}>`, inline: true },
                { name: '📅 Criado em', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
                { name: '👥 Membros', value: `${guild.memberCount}`, inline: true },
                { name: '🔊 Canais', value: `${guild.channels.cache.size}`, inline: true },
                { name: '🎭 Roles', value: `${guild.roles.cache.size}`, inline: true }
            )
            .setTimestamp();
        
        // Página 2 - Estatísticas
        const statsEmbed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle(`📊 ${guild.name} - Estatísticas`)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .addFields(
                { name: '👤 Humanos', value: `${guild.members.cache.filter(m => !m.user.bot).size}`, inline: true },
                { name: '🤖 Bots', value: `${guild.members.cache.filter(m => m.user.bot).size}`, inline: true },
                { name: '💬 Canais de Texto', value: `${guild.channels.cache.filter(c => c.type === 0).size}`, inline: true },
                { name: '🔊 Canais de Voz', value: `${guild.channels.cache.filter(c => c.type === 2).size}`, inline: true },
                { name: '📂 Categorias', value: `${guild.channels.cache.filter(c => c.type === 4).size}`, inline: true },
                { name: '🎉 Emojis', value: `${guild.emojis.cache.size}`, inline: true }
            )
            .setTimestamp();
        
        const embeds = [generalEmbed, statsEmbed];
        let currentPage = 0;
        
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('previous')
                    .setLabel('◀️ Anterior')
                    .setStyle(ButtonStyle.Primary)
                    .setDisabled(true),
                new ButtonBuilder()
                    .setCustomId('next')
                    .setLabel('Próximo ▶️')
                    .setStyle(ButtonStyle.Primary)
                    .setDisabled(embeds.length <= 1)
            );
        
        const response = await interaction.reply({
            embeds: [embeds[currentPage]],
            components: [row]
        });
        
        const collector = response.createMessageComponentCollector({
            time: 60000 // 1 minuto
        });
        
        collector.on('collect', async (buttonInteraction) => {
            if (buttonInteraction.user.id !== interaction.user.id) {
                return await buttonInteraction.reply({
                    content: 'Apenas quem executou o comando pode usar estes botões.',
                    ephemeral: true
                });
            }
            
            if (buttonInteraction.customId === 'previous') {
                currentPage--;
            } else if (buttonInteraction.customId === 'next') {
                currentPage++;
            }
            
            // Atualizar botões
            row.components[0].setDisabled(currentPage === 0);
            row.components[1].setDisabled(currentPage === embeds.length - 1);
            
            await buttonInteraction.update({
                embeds: [embeds[currentPage]],
                components: [row]
            });
        });
        
        collector.on('end', async () => {
            row.components.forEach(button => button.setDisabled(true));
            try {
                await response.edit({ components: [row] });
            } catch (error) {
                // Mensagem pode ter sido apagada
            }
        });
    }
};
```

## 🎮 Exemplo de Comando Interativo

```javascript
// src/commands/quiz.js
const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { CustomEmbedBuilder } = require('../utils/embedBuilder');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('quiz')
        .setDescription('Inicia um quiz simples'),
    
    category: 'fun',
    cooldown: 10,
    
    async execute(interaction, client) {
        const questions = [
            {
                question: 'Qual é a capital de Portugal?',
                options: ['Lisboa', 'Porto', 'Coimbra', 'Braga'],
                correct: 0
            },
            {
                question: 'Quantos continentes existem?',
                options: ['5', '6', '7', '8'],
                correct: 2
            },
            {
                question: 'Qual é o maior planeta do sistema solar?',
                options: ['Terra', 'Marte', 'Júpiter', 'Saturno'],
                correct: 2
            }
        ];
        
        let currentQuestion = 0;
        let score = 0;
        
        const showQuestion = (questionIndex) => {
            const q = questions[questionIndex];
            
            const embed = new EmbedBuilder()
                .setColor(config.colors.info)
                .setTitle(`🧠 Quiz - Pergunta ${questionIndex + 1}/${questions.length}`)
                .setDescription(q.question)
                .addFields(
                    { name: '📊 Pontuação', value: `${score}/${questionIndex}`, inline: true },
                    { name: '⏱️ Tempo', value: '30 segundos', inline: true }
                )
                .setTimestamp();
            
            const row = new ActionRowBuilder();
            q.options.forEach((option, index) => {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`answer_${index}`)
                        .setLabel(`${String.fromCharCode(65 + index)}. ${option}`)
                        .setStyle(ButtonStyle.Secondary)
                );
            });
            
            return { embeds: [embed], components: [row] };
        };
        
        const response = await interaction.reply(showQuestion(currentQuestion));
        
        const collector = response.createMessageComponentCollector({
            time: 30000 // 30 segundos por pergunta
        });
        
        collector.on('collect', async (buttonInteraction) => {
            if (buttonInteraction.user.id !== interaction.user.id) {
                return await buttonInteraction.reply({
                    content: 'Apenas quem iniciou o quiz pode responder.',
                    ephemeral: true
                });
            }
            
            const answerIndex = parseInt(buttonInteraction.customId.split('_')[1]);
            const correct = answerIndex === questions[currentQuestion].correct;
            
            if (correct) score++;
            
            const resultEmbed = CustomEmbedBuilder[correct ? 'success' : 'error'](
                correct ? 'Correto!' : 'Incorreto!',
                `A resposta correta era: **${questions[currentQuestion].options[questions[currentQuestion].correct]}**`
            );
            
            await buttonInteraction.update({ embeds: [resultEmbed], components: [] });
            
            currentQuestion++;
            
            if (currentQuestion < questions.length) {
                setTimeout(async () => {
                    try {
                        await response.edit(showQuestion(currentQuestion));
                        collector.resetTimer();
                    } catch (error) {
                        console.error('Erro ao mostrar próxima pergunta:', error);
                    }
                }, 2000);
            } else {
                // Quiz terminado
                setTimeout(async () => {
                    const finalEmbed = new EmbedBuilder()
                        .setColor(score >= questions.length / 2 ? config.colors.success : config.colors.warning)
                        .setTitle('🏆 Quiz Terminado!')
                        .setDescription(`Parabéns! Completaste o quiz.`)
                        .addFields(
                            { name: '📊 Pontuação Final', value: `${score}/${questions.length}`, inline: true },
                            { name: '📈 Percentagem', value: `${Math.round((score / questions.length) * 100)}%`, inline: true }
                        )
                        .setTimestamp();
                    
                    try {
                        await response.edit({ embeds: [finalEmbed], components: [] });
                    } catch (error) {
                        console.error('Erro ao mostrar resultado final:', error);
                    }
                }, 2000);
                
                collector.stop();
            }
        });
        
        collector.on('end', async (collected, reason) => {
            if (reason === 'time' && currentQuestion < questions.length) {
                const timeoutEmbed = CustomEmbedBuilder.warning(
                    'Tempo Esgotado',
                    'O quiz foi cancelado por inatividade.'
                );
                
                try {
                    await response.edit({ embeds: [timeoutEmbed], components: [] });
                } catch (error) {
                    console.error('Erro ao mostrar timeout:', error);
                }
            }
        });
    }
};
```

## 📝 Notas Importantes

1. **Permissões**: Sempre verifique as permissões antes de executar ações que as requerem
2. **Tratamento de Erros**: Use try-catch blocks para capturar e tratar erros
3. **Cooldowns**: Implemente cooldowns apropriados para evitar spam
4. **Embeds**: Use embeds para tornar as respostas mais atrativas
5. **Interações**: Lembre-se de que interações têm um tempo limite de 15 minutos
6. **Ephemeral**: Use `ephemeral: true` para mensagens que só o utilizador deve ver

Estes exemplos mostram diferentes padrões e técnicas que pode usar para expandir a base do bot conforme as suas necessidades.

