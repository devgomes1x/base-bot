const fs = require('fs');
const path = require('path');

class Logger {
    constructor() {
        this.logsDir = path.join(process.cwd(), 'logs');
        this.ensureLogsDirectory();
    }
    
    ensureLogsDirectory() {
        if (!fs.existsSync(this.logsDir)) {
            fs.mkdirSync(this.logsDir, { recursive: true });
        }
    }
    
    getTimestamp() {
        return new Date().toISOString();
    }
    
    formatMessage(level, message, data = null) {
        const timestamp = this.getTimestamp();
        let logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
        
        if (data) {
            logMessage += `\nData: ${JSON.stringify(data, null, 2)}`;
        }
        
        return logMessage;
    }
    
    writeToFile(level, message) {
        const date = new Date().toISOString().split('T')[0];
        const filename = `${date}.log`;
        const filepath = path.join(this.logsDir, filename);
        
        fs.appendFileSync(filepath, message + '\n');
    }
    
    info(message, data = null) {
        const formattedMessage = this.formatMessage('info', message, data);
        console.log(`ℹ️  ${message}`);
        this.writeToFile('info', formattedMessage);
    }
    
    warn(message, data = null) {
        const formattedMessage = this.formatMessage('warn', message, data);
        console.warn(`⚠️  ${message}`);
        this.writeToFile('warn', formattedMessage);
    }
    
    error(message, error = null) {
        const formattedMessage = this.formatMessage('error', message, error);
        console.error(`❌ ${message}`);
        if (error) {
            console.error(error);
        }
        this.writeToFile('error', formattedMessage);
    }
    
    debug(message, data = null) {
        if (process.env.NODE_ENV === 'development') {
            const formattedMessage = this.formatMessage('debug', message, data);
            console.log(`🐛 ${message}`);
            this.writeToFile('debug', formattedMessage);
        }
    }
    
    success(message, data = null) {
        const formattedMessage = this.formatMessage('success', message, data);
        console.log(`✅ ${message}`);
        this.writeToFile('success', formattedMessage);
    }
}

module.exports = new Logger();

