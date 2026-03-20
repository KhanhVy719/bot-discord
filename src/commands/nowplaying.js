const { EmbedBuilder } = require('discord.js');
const { createErrorEmbed, createProgressBar, formatDuration, COLORS } = require('../utils/embeds');

module.exports = {
    name: 'nowplaying',
    aliases: ['np', 'now'],
    description: 'Hiển thị bài đang phát',
    usage: '!nowplaying',

    async execute(message, args, client) {
        const queue = client.queues.get(message.guild.id);

        if (!queue || !queue.current) {
            return message.reply({ embeds: [createErrorEmbed('Hiện không có bài nào đang phát!')] });
        }

        const track = queue.current;
        const info = track.info;
        const position = queue.player?.position || 0;

        const loopText = queue.loop === 'off' ? '❌ Tắt' : queue.loop === 'track' ? '🔂 Bài hiện tại' : '🔁 Toàn bộ queue';
        const statusText = queue.paused ? '⏸️ Tạm dừng' : '▶️ Đang phát';

        const embed = new EmbedBuilder()
            .setColor(COLORS.PRIMARY)
            .setTitle('🎵 Now Playing')
            .setDescription(
                `**[${info.title}](${info.uri})**\n\n` +
                `${createProgressBar(position, info.length)}`
            )
            .addFields(
                { name: '👤 Tác giả', value: info.author || 'Unknown', inline: true },
                { name: '🔊 Âm lượng', value: `${queue.volume}%`, inline: true },
                { name: '📊 Trạng thái', value: statusText, inline: true },
                { name: '🔁 Lặp lại', value: loopText, inline: true },
                { name: '📋 Queue', value: `${queue.tracks.length} bài`, inline: true }
            )
            .setThumbnail(info.artworkUrl || null)
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
