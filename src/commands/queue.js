const { createQueueEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'queue',
    aliases: ['q', 'list'],
    description: 'Hiển thị danh sách phát',
    usage: '!queue [trang]',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        const page = Math.max(0, (parseInt(args[0]) || 1) - 1);
        const maxPage = Math.ceil(queue.tracks.length / 10) || 1;

        if (page >= maxPage) {
            return message.reply({ embeds: [createErrorEmbed(`Chỉ có ${maxPage} trang!`)] });
        }

        const embed = createQueueEmbed(queue, page);
        message.reply({ embeds: [embed] });
    },
};
