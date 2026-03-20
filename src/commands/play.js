const { getOrCreateQueue } = require('../player/manager');
const { createErrorEmbed, createAddedTrackEmbed, createSuccessEmbed } = require('../utils/embeds');
const { ytSearch, ytGetStream } = require('../utils/ytdlp');

module.exports = {
    name: 'play',
    aliases: ['p'],
    description: 'Phát nhạc từ YouTube, SoundCloud hoặc URL',
    usage: '!play <tên bài hát hoặc URL>',

    async execute(message, args, client) {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) {
            return message.reply({ embeds: [createErrorEmbed('Bạn cần vào voice channel trước!')] });
        }

        if (!args.length) {
            return message.reply({ embeds: [createErrorEmbed('Vui lòng cung cấp tên bài hát hoặc URL!\nVí dụ: `!play never gonna give you up`')] });
        }

        const query = args.join(' ');
        const node = client.shoukaku.getIdealNode();

        if (!node) {
            return message.reply({ embeds: [createErrorEmbed('Không có Lavalink node nào khả dụng!')] });
        }

        const isYouTubeUrl = query.match(/(?:youtube\.com|youtu\.be)/i);
        const isYtSearch = query.toLowerCase().startsWith('yt:');
        const isScSearch = query.toLowerCase().startsWith('sc:');
        const isUrl = query.startsWith('http');

        let track = null;
        let tracks = [];
        let isPlaylist = false;
        let playlistName = '';

        if (isYouTubeUrl || isYtSearch) {
            // Use yt-dlp for YouTube
            const searchMsg = await message.reply({ embeds: [createSuccessEmbed('🔍 Đang tìm trên YouTube (yt-dlp)...')] }).catch(() => null);

            if (isYtSearch) {
                const searchQuery = query.slice(3).trim();
                const results = await ytSearch(searchQuery);

                if (!results.length) {
                    if (searchMsg) searchMsg.edit({ embeds: [createErrorEmbed('Không tìm thấy bài hát nào trên YouTube!')] }).catch(() => {});
                    return;
                }

                // Get stream URL for the first result
                const stream = await ytGetStream(results[0].uri);
                if (!stream) {
                    if (searchMsg) searchMsg.edit({ embeds: [createErrorEmbed('Không thể lấy stream URL!')] }).catch(() => {});
                    return;
                }

                // Resolve the stream URL through Lavalink as HTTP source
                const result = await node.rest.resolve(stream.streamUrl);
                if (!result || !result.data || result.loadType === 'error' || result.loadType === 'empty') {
                    if (searchMsg) searchMsg.edit({ embeds: [createErrorEmbed('Không thể phát bài này!')] }).catch(() => {});
                    return;
                }

                const lavalinkTrack = result.loadType === 'search' ? result.data[0] : result.data;
                // Override info with yt-dlp metadata
                track = {
                    encoded: lavalinkTrack.encoded,
                    info: stream.info,
                };

                if (searchMsg) searchMsg.delete().catch(() => {});
            } else {
                // Direct YouTube URL
                const stream = await ytGetStream(query);
                if (!stream) {
                    if (searchMsg) searchMsg.edit({ embeds: [createErrorEmbed('Không thể lấy stream URL!')] }).catch(() => {});
                    return;
                }

                const result = await node.rest.resolve(stream.streamUrl);
                if (!result || !result.data || result.loadType === 'error' || result.loadType === 'empty') {
                    if (searchMsg) searchMsg.edit({ embeds: [createErrorEmbed('Không thể phát bài này!')] }).catch(() => {});
                    return;
                }

                const lavalinkTrack = result.loadType === 'search' ? result.data[0] : result.data;
                track = {
                    encoded: lavalinkTrack.encoded,
                    info: stream.info,
                };

                if (searchMsg) searchMsg.delete().catch(() => {});
            }
        } else {
            // SoundCloud or other sources via Lavalink directly
            let searchQuery = query;
            if (isScSearch) {
                searchQuery = `scsearch:${query.slice(3).trim()}`;
            } else if (!isUrl) {
                searchQuery = `scsearch:${query}`;
            }

            const result = await node.rest.resolve(searchQuery);

            if (!result || result.loadType === 'error') {
                return message.reply({ embeds: [createErrorEmbed('Lỗi khi tìm bài hát!')] });
            }

            if (!result.data || result.loadType === 'empty' || (result.loadType === 'search' && result.data.length === 0)) {
                return message.reply({ embeds: [createErrorEmbed('Không tìm thấy bài hát nào!')] });
            }

            if (result.loadType === 'playlist') {
                tracks = result.data.tracks;
                isPlaylist = true;
                playlistName = result.data.info?.name || 'Unknown';
            } else {
                track = result.loadType === 'search' ? result.data[0] : result.data;
            }
        }

        // Get or create queue
        const queue = getOrCreateQueue(client, message.guild.id, message.channel);

        if (!queue.player) {
            try {
                await queue.connect(voiceChannel);
            } catch (err) {
                queue.destroy();
                return message.reply({ embeds: [createErrorEmbed(`Không thể kết nối: ${err.message}`)] });
            }
        }

        if (isPlaylist) {
            queue.addTracks(tracks);
            const embed = createSuccessEmbed(`Đã thêm **${tracks.length}** bài từ playlist **${playlistName}** vào queue!`);
            message.reply({ embeds: [embed] });
            if (!queue.current) queue.play();
        } else if (track) {
            queue.addTrack(track);
            if (!queue.current) {
                queue.play();
            } else {
                const embed = createAddedTrackEmbed(track, queue.tracks.length);
                message.reply({ embeds: [embed] });
            }
        }
    },
};
