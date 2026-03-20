const { getOrCreateQueue } = require('../player/manager');
const { createSuccessEmbed, createErrorEmbed } = require('../utils/embeds');

module.exports = {
    name: 'treo',
    aliases: ['stay', '247', 'join'],
    description: 'Treo bot 24/7 trong voice channel (không tự rời khi hết nhạc)',
    usage: '!treo',

    async execute(message, args, client) {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) {
            return message.reply({ embeds: [createErrorEmbed('Bạn cần vào voice channel trước!')] });
        }

        const queue = getOrCreateQueue(client, message.guild.id, message.channel);

        if (!queue.player) {
            try {
                await queue.connect(voiceChannel);
            } catch (err) {
                queue.destroy();
                return message.reply({ embeds: [createErrorEmbed(`Không thể kết nối: ${err.message}`)] });
            }
        }

        queue.stayConnected = true;
        message.reply({ embeds: [createSuccessEmbed(`🔒 Bot sẽ treo 24/7 trong **${voiceChannel.name}**!\nDùng \`!leave\` để tắt.`)] });
    },
};
