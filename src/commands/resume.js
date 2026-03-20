const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'resume',
    aliases: ['unpause'],
    description: 'Tiếp tục phát nhạc',
    usage: '!resume',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        if (!queue.paused) {
            return message.reply({ embeds: [createErrorEmbed('Nhạc không bị tạm dừng!')] });
        }

        queue.resume();
        message.reply({ embeds: [createSuccessEmbed('▶️ Đã tiếp tục phát nhạc.')] });
    },
};
