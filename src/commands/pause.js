const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'pause',
    aliases: [],
    description: 'Tạm dừng phát nhạc',
    usage: '!pause',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        if (queue.paused) {
            return message.reply({ embeds: [createErrorEmbed('Nhạc đã tạm dừng rồi! Dùng `!resume` để tiếp tục.')] });
        }

        queue.pause();
        message.reply({ embeds: [createSuccessEmbed('⏸️ Đã tạm dừng phát nhạc.')] });
    },
};
