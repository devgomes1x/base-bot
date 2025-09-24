# Discord Bot Base

Uma base completa e reutilizável para criação de bots Discord em Node.js, com estrutura modular e funcionalidades essenciais já implementadas.

## 🚀 Características

- ✅ Estrutura modular e organizada
- ✅ Sistema de comandos slash automático
- ✅ Gestão de eventos
- ✅ Sistema de cooldowns
- ✅ Verificação de permissões
- ✅ Embeds personalizados
- ✅ Sistema de logging
- ✅ Configuração flexível
- ✅ Tratamento de erros robusto
- ✅ Comandos de exemplo incluídos

## 📁 Estrutura do Projeto

```
discord-bot-base/
├── config/
│   └── config.js          # Configurações do bot
├── src/
│   ├── commands/          # Comandos slash
│   │   ├── help.js
│   │   └── ping.js
│   ├── events/            # Eventos do Discord
│   │   ├── ready.js
│   │   └── interactionCreate.js
│   ├── handlers/          # Carregadores de comandos e eventos
│   │   ├── commandHandler.js
│   │   └── eventHandler.js
│   └── utils/             # Utilitários
│       ├── cooldownManager.js
│       ├── embedBuilder.js
│       ├── logger.js
│       └── permissionChecker.js
├── logs/                  # Logs do bot (criado automaticamente)
├── .env                   # Variáveis de ambiente
├── index.js               # Ficheiro principal
└── package.json
```

## ⚙️ Configuração

### 1. Instalação das Dependências

```bash
npm install
```

### 2. Configuração do Bot Discord

1. Aceda ao [Discord Developer Portal](https://discord.com/developers/applications)
2. Crie uma nova aplicação
3. Vá para a secção "Bot" e crie um bot
4. Copie o token do bot
5. Na secção "OAuth2 > General", copie o Client ID

### 3. Configuração das Variáveis de Ambiente

Edite o ficheiro `.env` e preencha as seguintes informações:

```env
DISCORD_TOKEN=seu_token_do_bot_aqui
CLIENT_ID=seu_client_id_aqui
GUILD_ID=id_do_servidor_para_testes (opcional)
```

**Nota:** Se definir `GUILD_ID`, os comandos serão registrados apenas nesse servidor (mais rápido para desenvolvimento). Caso contrário, serão registrados globalmente.

### 4. Convite do Bot

Use o seguinte URL para convidar o bot para o seu servidor (substitua `CLIENT_ID`):

```
https://discord.com/api/oauth2/authorize?client_id=CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

## 🏃‍♂️ Execução

```bash
node index.js
```

Para desenvolvimento com reinicialização automática:

```bash
npm install -g nodemon
nodemon index.js
```

## 📝 Como Criar Novos Comandos

1. Crie um novo ficheiro em `src/commands/`
2. Use a seguinte estrutura:

```javascript
const { SlashCommandBuilder } = require('discord.js');
const config = require('../../config/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('nome_do_comando')
        .setDescription('Descrição do comando'),
    
    category: 'categoria', // opcional
    cooldown: 5, // em segundos, opcional
    
    async execute(interaction, client) {
        // Lógica do comando aqui
        await interaction.reply('Olá mundo!');
    }
};
```

3. Reinicie o bot para carregar o novo comando

## 🎯 Como Criar Novos Eventos

1. Crie um novo ficheiro em `src/events/`
2. Use a seguinte estrutura:

```javascript
const { Events } = require('discord.js');

module.exports = {
    name: Events.NomeDoEvento,
    once: false, // true se deve executar apenas uma vez
    async execute(arg1, arg2, client) {
        // Lógica do evento aqui
    }
};
```

3. Reinicie o bot para carregar o novo evento

## 🛠️ Utilitários Disponíveis

### CustomEmbedBuilder

```javascript
const { CustomEmbedBuilder } = require('./src/utils/embedBuilder');

// Embed de sucesso
const successEmbed = CustomEmbedBuilder.success('Título', 'Descrição');

// Embed de erro
const errorEmbed = CustomEmbedBuilder.error('Título', 'Descrição');

// Outros tipos: warning, info, loading, custom
```

### PermissionChecker

```javascript
const { PermissionChecker } = require('./src/utils/permissionChecker');

// Verificar se o membro é administrador
if (PermissionChecker.isAdmin(interaction.member)) {
    // Lógica para administradores
}

// Verificar permissões específicas
if (PermissionChecker.hasPermission(interaction.member, PermissionFlagsBits.ManageMessages)) {
    // Lógica para quem pode gerir mensagens
}
```

### Logger

```javascript
const logger = require('./src/utils/logger');

logger.info('Informação importante');
logger.warn('Aviso');
logger.error('Erro', errorObject);
logger.success('Operação bem-sucedida');
logger.debug('Informação de debug'); // Apenas em desenvolvimento
```

## 🎨 Personalização

### Configurações

Edite `config/config.js` para personalizar:

- Cores dos embeds
- Emojis utilizados
- Tempos de cooldown padrão
- Informações do bot

### Adição de Funcionalidades

A estrutura modular permite adicionar facilmente:

- Novos comandos em `src/commands/`
- Novos eventos em `src/events/`
- Novos utilitários em `src/utils/`
- Middleware personalizado nos handlers

## 🔧 Desenvolvimento

### Estrutura de Comandos Recomendada

- **Utility**: Comandos de utilidade geral (ping, help, info)
- **Moderation**: Comandos de moderação (kick, ban, mute)
- **Fun**: Comandos de entretenimento
- **Admin**: Comandos administrativos

### Boas Práticas

1. Sempre use `interaction.reply()` ou `interaction.editReply()` nos comandos
2. Implemente verificações de permissões quando necessário
3. Use embeds para respostas mais atrativas
4. Adicione cooldowns apropriados aos comandos
5. Trate erros adequadamente
6. Use o sistema de logging para debug

## 📋 Comandos Incluídos

- `/ping` - Verifica a latência do bot
- `/help` - Mostra informações sobre comandos disponíveis

## 🐛 Resolução de Problemas

### Bot não responde aos comandos

1. Verifique se o token está correto
2. Confirme se o bot tem as permissões necessárias
3. Verifique se os comandos foram registrados (mensagem no console)

### Comandos não aparecem no Discord

1. Se usar `GUILD_ID`, verifique se está correto
2. Comandos globais podem demorar até 1 hora para aparecer
3. Tente reinvitar o bot com o scope `applications.commands`

### Erros de permissão

1. Verifique se o bot tem as permissões necessárias no servidor
2. Confirme se a role do bot está acima das roles que tenta gerir
3. Use `PermissionChecker.checkBotPermissions()` para verificar

## 📄 Licença

Este projeto está sob a licença ISC. Sinta-se livre para usar, modificar e distribuir.

## 🤝 Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para:

- Reportar bugs
- Sugerir novas funcionalidades
- Submeter pull requests
- Melhorar a documentação

---

**Nota**: Esta base foi criada para ser um ponto de partida sólido para bots Discord. Adapte e expanda conforme as suas necessidades específicas.

