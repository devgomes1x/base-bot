const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

async function loadCommands(client) {
    const commands = [];
    const commandsPath = path.join(__dirname, '../commands');
    
    // Verificar se a pasta de comandos existe
    if (!fs.existsSync(commandsPath)) {
        console.log('📁 Pasta de comandos não encontrada, criando...');
        fs.mkdirSync(commandsPath, { recursive: true });
        return;
    }
    
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        
        try {
            // Limpar cache do require para recarregamento
            delete require.cache[require.resolve(filePath)];
            const command = require(filePath);
            
            // Verificar se o comando tem as propriedades necessárias
            if ('data' in command && 'execute' in command) {
                client.commands.set(command.data.name, command);
                commands.push(command.data.toJSON());
                console.log(`✅ Comando carregado: ${command.data.name}`);
            } else {
                console.log(`⚠️ Comando em ${file} está faltando propriedades "data" ou "execute".`);
            }
        } catch (error) {
            console.error(`❌ Erro ao carregar comando ${file}:`, error);
        }
    }
    
    // Registrar comandos slash no Discord
    if (commands.length > 0) {
        await registerSlashCommands(commands);
    }
    
    console.log(`📋 Total de comandos carregados: ${client.commands.size}`);
}

async function registerSlashCommands(commands) {
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    
    try {
        console.log('🔄 Registrando comandos slash...');
        
        // Registrar comandos globalmente ou em uma guild específica
        if (process.env.GUILD_ID) {
            // Registrar apenas na guild especificada (mais rápido para desenvolvimento)
            await rest.put(
                Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
                { body: commands }
            );
            console.log('✅ Comandos slash registrados na guild especificada.');
        } else {
            // Registrar globalmente (pode demorar até 1 hora para aparecer)
            await rest.put(
                Routes.applicationCommands(process.env.CLIENT_ID),
                { body: commands }
            );
            console.log('✅ Comandos slash registrados globalmente.');
        }
    } catch (error) {
        console.error('❌ Erro ao registrar comandos slash:', error);
    }
}

module.exports = { loadCommands };

