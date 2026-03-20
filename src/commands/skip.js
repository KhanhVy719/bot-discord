const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'skip',
    aliases: ['s', 'next'],
    description: 'Bỏ qua bài hiện tại',
    usage: '!skip',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        const skipped = queue.current.info.title;
        queue.skip();
        message.reply({ embeds: [createSuccessEmbed(`⏭️ Đã bỏ qua: **${skipped}**`)] });
    },
};
