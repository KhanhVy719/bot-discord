const { EmbedBuilder } = require('discord.js');

const COLORS = {
    PRIMARY: 0x7c3aed,   // Purple
    SUCCESS: 0x22c55e,   // Green
    WARNING: 0xf59e0b,   // Amber
    ERROR: 0xef4444,     // Red
    INFO: 0x3b82f6,      // Blue
};

function formatDuration(ms) {
    if (!ms || ms === 0) return 'LIVE';
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const hours = Math.floor(mins / 60);
    const remainMins = mins % 60;

    if (hours > 0) {
        return `${hours}:${String(remainMins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${remainMins}:${String(secs).padStart(2, '0')}`;
}

function createProgressBar(current, total, length = 15) {
    if (!total || total === 0) return '🔴 LIVE';
    const progress = Math.round((current / total) * length);
    const bar = '▬'.repeat(progress) + '🔘' + '▬'.repeat(length - progress);
    return `${formatDuration(current)} ${bar} ${formatDuration(total)}`;
}

function createNowPlayingEmbed(track, volume, loop) {
    const info = track.info;
    const loopText = loop === 'off' ? '❌ Tắt' : loop === 'track' ? '🔂 Bài hiện tại' : '🔁 Toàn bộ queue';

    return new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('🎵 Đang phát')
        .setDescription(`**[${info.title}](${info.uri})**`)
        .addFields(
            { name: '👤 Tác giả', value: info.author || 'Unknown', inline: true },
            { name: '⏱️ Thời lượng', value: formatDuration(info.length), inline: true },
            { name: '🔊 Âm lượng', value: `${volume}%`, inline: true },
            { name: '🔁 Lặp lại', value: loopText, inline: true }
        )
        .setThumbnail(info.artworkUrl || null)
        .setTimestamp();
}

function createQueueEmbed(queue, page = 0, perPage = 10) {
    const totalPages = Math.ceil(queue.tracks.length / perPage) || 1;
    const start = page * perPage;
    const tracks = queue.tracks.slice(start, start + perPage);

    const trackList = tracks.length > 0
        ? tracks.map((t, i) => `**${start + i + 1}.** [${t.info.title}](${t.info.uri}) — \`${formatDuration(t.info.length)}\``).join('\n')
        : '_Không có bài nào trong queue_';

    const embed = new EmbedBuilder()
        .setColor(COLORS.INFO)
        .setTitle('📋 Danh sách phát')
        .setTimestamp();

    if (queue.current) {
        embed.setDescription(
            `**Đang phát:** [${queue.current.info.title}](${queue.current.info.uri}) — \`${formatDuration(queue.current.info.length)}\`\n\n` +
            `**Tiếp theo:**\n${trackList}`
        );
    } else {
        embed.setDescription(trackList);
    }

    const loopText = queue.loop === 'off' ? 'Tắt' : queue.loop === 'track' ? '🔂 Bài' : '🔁 Queue';
    embed.setFooter({ text: `Trang ${page + 1}/${totalPages} • ${queue.tracks.length} bài trong queue • Lặp: ${loopText}` });

    return embed;
}

function createSuccessEmbed(message) {
    return new EmbedBuilder()
        .setColor(COLORS.SUCCESS)
        .setDescription(`✅ ${message}`);
}

function createErrorEmbed(message) {
    return new EmbedBuilder()
        .setColor(COLORS.ERROR)
        .setDescription(`❌ ${message}`);
}

function createInfoEmbed(message) {
    return new EmbedBuilder()
        .setColor(COLORS.INFO)
        .setDescription(`ℹ️ ${message}`);
}

function createAddedTrackEmbed(track, position) {
    const info = track.info;
    return new EmbedBuilder()
        .setColor(COLORS.SUCCESS)
        .setTitle('✅ Đã thêm vào queue')
        .setDescription(`**[${info.title}](${info.uri})**`)
        .addFields(
            { name: '👤 Tác giả', value: info.author || 'Unknown', inline: true },
            { name: '⏱️ Thời lượng', value: formatDuration(info.length), inline: true },
            { name: '📍 Vị trí', value: `#${position}`, inline: true }
        )
        .setThumbnail(info.artworkUrl || null);
}

module.exports = {
    COLORS,
    formatDuration,
    createProgressBar,
    createNowPlayingEmbed,
    createQueueEmbed,
    createSuccessEmbed,
    createErrorEmbed,
    createInfoEmbed,
    createAddedTrackEmbed,
};
