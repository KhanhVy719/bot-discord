const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'volume',
    aliases: ['vol', 'v'],
    description: 'Chỉnh âm lượng (0-100)',
    usage: '!volume <0-100>',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        if (!args.length) {
            return message.reply({ embeds: [createSuccessEmbed(`🔊 Âm lượng hiện tại: **${queue.volume}%**`)] });
        }

        const vol = parseInt(args[0]);
        if (isNaN(vol) || vol < 0 || vol > 100) {
            return message.reply({ embeds: [createErrorEmbed('Âm lượng phải từ 0 đến 100!')] });
        }

        queue.setVolume(vol);

        const icon = vol === 0 ? '🔇' : vol < 30 ? '🔈' : vol < 70 ? '🔉' : '🔊';
        message.reply({ embeds: [createSuccessEmbed(`${icon} Âm lượng đã đặt: **${vol}%**`)] });
    },
};
