const fs = require('fs');
const path = require('path');

async function loadEvents(client) {
    const eventsPath = path.join(__dirname, '../events');
    
    // Verificar se a pasta de eventos existe
    if (!fs.existsSync(eventsPath)) {
        console.log('📁 Pasta de eventos não encontrada, criando...');
        fs.mkdirSync(eventsPath, { recursive: true });
        return;
    }
    
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
    
    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        
        try {
            // Limpar cache do require para recarregamento
            delete require.cache[require.resolve(filePath)];
            const event = require(filePath);
            
            // Verificar se o evento tem as propriedades necessárias
            if ('name' in event && 'execute' in event) {
                if (event.once) {
                    client.once(event.name, (...args) => event.execute(...args, client));
                } else {
                    client.on(event.name, (...args) => event.execute(...args, client));
                }
                console.log(`✅ Evento carregado: ${event.name}`);
            } else {
                console.log(`⚠️ Evento em ${file} está faltando propriedades "name" ou "execute".`);
            }
        } catch (error) {
            console.error(`❌ Erro ao carregar evento ${file}:`, error);
        }
    }
    
    console.log(`🎯 Total de eventos carregados: ${eventFiles.length}`);
}

module.exports = { loadEvents };

