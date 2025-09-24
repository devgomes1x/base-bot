module.exports = {
    // Configurações do bot
    bot: {
        name: 'Discord Bot Base',
        version: '1.0.0',
        description: 'Base reutilizável para bots Discord',
        prefix: '!', // Prefixo para comandos de texto (opcional)
    },
    
    // Configurações de desenvolvimento
    development: {
        debug: process.env.NODE_ENV !== 'production',
        logLevel: process.env.LOG_LEVEL || 'info'
    },
    
    // Cores para embeds
    colors: {
        primary: '#5865F2',
        success: '#57F287',
        warning: '#FEE75C',
        error: '#ED4245',
        info: '#5865F2'
    },
    
    // Emojis personalizados (opcional)
    emojis: {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        loading: '⏳',
        info: 'ℹ️'
    },
    
    // Configurações de cooldown (em segundos)
    cooldowns: {
        default: 3,
        moderation: 5,
        utility: 2
    }
};

