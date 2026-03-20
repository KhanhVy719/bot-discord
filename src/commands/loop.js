const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'loop',
    aliases: ['repeat', 'lp'],
    description: 'Chế độ lặp lại: off, track, queue',
    usage: '!loop <off|track|queue>',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        const modes = ['off', 'track', 'queue'];

        if (!args.length) {
            // Cycle through modes: off -> track -> queue -> off
            const currentIndex = modes.indexOf(queue.loop);
            const nextMode = modes[(currentIndex + 1) % modes.length];
            queue.setLoop(nextMode);
        } else {
            const mode = args[0].toLowerCase();
            if (!modes.includes(mode)) {
                return message.reply({ embeds: [createErrorEmbed('Chế độ không hợp lệ! Chọn: `off`, `track`, hoặc `queue`')] });
            }
            queue.setLoop(mode);
        }

        const icons = { off: '❌', track: '🔂', queue: '🔁' };
        const labels = { off: 'Tắt', track: 'Lặp bài hiện tại', queue: 'Lặp toàn bộ queue' };
        
        message.reply({ 
            embeds: [createSuccessEmbed(`${icons[queue.loop]} Chế độ lặp: **${labels[queue.loop]}**`)] 
        });
    },
};
