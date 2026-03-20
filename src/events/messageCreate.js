const { createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'messageCreate',
    once: false,
    async execute(client, message) {
        if (message.author.bot) return;
        if (!message.content.startsWith(client.prefix)) return;
        if (!message.guild) return;

        const args = message.content.slice(client.prefix.length).trim().split(/\s+/);
        const commandName = args.shift().toLowerCase();

        const command = client.commands.get(commandName);
        if (!command) return;

        try {
            await command.execute(message, args, client);
        } catch (error) {
            console.error(`Error executing command ${commandName}:`, error);
            const embed = createErrorEmbed('Đã xảy ra lỗi khi thực hiện lệnh!');
            message.reply({ embeds: [embed] }).catch(() => {});
        }
    },
};
