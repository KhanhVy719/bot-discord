const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'shuffle',
    aliases: ['mix'],
    description: 'Xáo trộn danh sách phát',
    usage: '!shuffle',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        if (queue.tracks.length < 2) {
            return message.reply({ embeds: [createErrorEmbed('Cần ít nhất 2 bài trong queue để xáo trộn!')] });
        }

        queue.shuffle();
        message.reply({ embeds: [createSuccessEmbed(`🔀 Đã xáo trộn **${queue.tracks.length}** bài trong queue!`)] });
    },
};
