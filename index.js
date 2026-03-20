require('dotenv').config();
const { MusicClient } = require('./src/client');

const client = new MusicClient();

client.login(process.env.DISCORD_TOKEN).catch((err) => {
    console.error('❌ Failed to login:', err.message);
    process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    client.destroy();
    process.exit(0);
});

process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err);
});
