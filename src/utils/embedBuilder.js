const { EmbedBuilder } = require('discord.js');
const config = require('../../config/config');

class CustomEmbedBuilder {
    static success(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle(`${config.emojis.success} ${title}`)
            .setDescription(description)
            .setTimestamp();
    }
    
    static error(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.error)
            .setTitle(`${config.emojis.error} ${title}`)
            .setDescription(description)
            .setTimestamp();
    }
    
    static warning(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.warning)
            .setTitle(`${config.emojis.warning} ${title}`)
            .setDescription(description)
            .setTimestamp();
    }
    
    static info(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle(`${config.emojis.info} ${title}`)
            .setDescription(description)
            .setTimestamp();
    }
    
    static loading(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`${config.emojis.loading} ${title}`)
            .setDescription(description)
            .setTimestamp();
    }
    
    static custom(color, title, description) {
        return new EmbedBuilder()
            .setColor(color)
            .setTitle(title)
            .setDescription(description)
            .setTimestamp();
    }
}

module.exports = { CustomEmbedBuilder };

