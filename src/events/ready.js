module.exports = {
    name: 'ready',
    once: true,
    execute(client) {
        console.log(`✅ Bot logged in as ${client.user.tag}`);
        console.log(`📡 Prefix: ${client.prefix}`);
        console.log(`🏠 Serving ${client.guilds.cache.size} guilds`);

        client.user.setActivity(`${client.prefix}play | Music`, { type: 2 }); // Listening
    },
};
