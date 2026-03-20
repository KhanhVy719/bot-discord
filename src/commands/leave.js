const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'leave',
    aliases: ['disconnect', 'bye'],
    description: 'Bot rời voice channel',
    usage: '!leave',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue) {
            return message.reply({ embeds: [createErrorEmbed('Bot không ở trong voice channel nào!')] });
        }

        queue.destroy();
        message.reply({ embeds: [createSuccessEmbed('👋 Đã rời voice channel!')] });
    },
};
