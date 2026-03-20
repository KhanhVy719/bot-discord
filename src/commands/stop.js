const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'stop',
    aliases: ['clear', 'dc'],
    description: 'Dừng phát nhạc, xóa queue và rời kênh',
    usage: '!stop',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        queue.stop();
        queue.destroy();
        message.reply({ embeds: [createSuccessEmbed('⏹️ Đã dừng phát nhạc và xóa queue.')] });
    },
};
