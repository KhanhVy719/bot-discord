const { createNowPlayingEmbed } = require('../utils/embeds');

class GuildQueue {
    constructor(client, guildId, textChannel) {
        this.client = client;
        this.guildId = guildId;
        this.textChannel = textChannel;
        this.tracks = [];
        this.current = null;
        this.player = null;
        this.volume = 80;
        this.loop = 'off'; // 'off' | 'track' | 'queue'
        this.paused = false;
        this.stayConnected = false;
    }

    async connect(voiceChannel) {
        this.player = await this.client.shoukaku.joinVoiceChannel({
            guildId: this.guildId,
            channelId: voiceChannel.id,
            shardId: 0,
            deaf: true,
        });

        this.player.on('end', (data) => {
            if (data.reason === 'replaced') return;
            this._onTrackEnd();
        });

        this.player.on('stuck', () => {
            console.log(`⚠️ Track stuck in guild ${this.guildId}`);
            this._onTrackEnd();
        });

        this.player.on('exception', (data) => {
            const msg = data?.exception?.message || data?.message || JSON.stringify(data);
            console.error(`❌ Track error in guild ${this.guildId}:`, msg);
            this.textChannel.send(`❌ Lỗi phát nhạc: ${msg}`).catch(() => {});
            this._onTrackEnd();
        });

        this.player.on('closed', () => {
            this.destroy();
        });

        return this.player;
    }

    addTrack(track) {
        this.tracks.push(track);
    }

    addTracks(tracks) {
        this.tracks.push(...tracks);
    }

    async play() {
        if (this.tracks.length === 0) {
            this.current = null;
            if (this.stayConnected) {
                // Stay in channel, just clear current track
                return;
            }
            this.textChannel.send('📭 Queue trống, bot sẽ rời kênh.').catch(() => {});
            this.destroy();
            return;
        }

        this.current = this.tracks.shift();
        this.paused = false;

        await this.player.playTrack({ track: { encoded: this.current.encoded } });
        await this.player.setGlobalVolume(this.volume);

        const embed = createNowPlayingEmbed(this.current, this.volume, this.loop);
        this.textChannel.send({ embeds: [embed] }).catch(() => {});
    }

    pause() {
        if (!this.player || !this.current) return false;
        this.player.setPaused(true);
        this.paused = true;
        return true;
    }

    resume() {
        if (!this.player || !this.current) return false;
        this.player.setPaused(false);
        this.paused = false;
        return true;
    }

    skip() {
        if (!this.player || !this.current) return false;
        this.player.stopTrack();
        return true;
    }

    stop() {
        this.tracks = [];
        this.loop = 'off';
        if (this.player && this.current) {
            this.player.stopTrack();
        }
        this.current = null;
    }

    shuffle() {
        for (let i = this.tracks.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.tracks[i], this.tracks[j]] = [this.tracks[j], this.tracks[i]];
        }
    }

    setVolume(vol) {
        this.volume = vol;
        if (this.player) {
            this.player.setGlobalVolume(vol);
        }
    }

    setLoop(mode) {
        this.loop = mode;
    }

    _onTrackEnd() {
        if (this.loop === 'track' && this.current) {
            // Replay current track
            this.tracks.unshift(this.current);
        } else if (this.loop === 'queue' && this.current) {
            // Add current track to end of queue
            this.tracks.push(this.current);
        }

        this.play();
    }

    destroy() {
        this.tracks = [];
        this.current = null;
        this.paused = false;

        if (this.player) {
            this.client.shoukaku.leaveVoiceChannel(this.guildId);
            this.player = null;
        }

        this.client.queues.delete(this.guildId);
    }
}

function getOrCreateQueue(client, guildId, textChannel) {
    let queue = client.queues.get(guildId);
    if (!queue) {
        queue = new GuildQueue(client, guildId, textChannel);
        client.queues.set(guildId, queue);
    } else {
        queue.textChannel = textChannel;
    }
    return queue;
}

module.exports = { GuildQueue, getOrCreateQueue };
