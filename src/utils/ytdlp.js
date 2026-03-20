const { execFile } = require('child_process');
const { promisify } = require('util');
const path = require('path');

const execFileAsync = promisify(execFile);

// yt-dlp executable path - override with env var if needed
const YT_DLP_PATH = process.env.YT_DLP_PATH || 
    (process.platform === 'win32' 
        ? path.join(process.env.APPDATA || '', 'Python', 'Python314', 'Scripts', 'yt-dlp.exe')
        : 'yt-dlp');

/**
 * Search YouTube via yt-dlp and return track info
 * @param {string} query - Search query or URL
 * @param {number} maxResults - Maximum results for search
 * @returns {Promise<Array>} Array of track objects
 */
async function ytSearch(query, maxResults = 1) {
    const isUrl = query.startsWith('http');

    const args = [
        '--dump-json',
        '--no-download',
        '--no-playlist',
        '--flat-playlist',
        '-f', 'bestaudio[ext=webm]/bestaudio/best',
        '--no-warnings',
        '--no-check-certificates',
    ];

    if (!isUrl) {
        args.push(`ytsearch${maxResults}:${query}`);
    } else {
        args.push(query);
    }

    try {
        const { stdout } = await execFileAsync(YT_DLP_PATH, args, {
            timeout: 15000,
            maxBuffer: 1024 * 1024 * 5,
        });

        const lines = stdout.trim().split('\n');
        const results = [];

        for (const line of lines) {
            try {
                const data = JSON.parse(line);
                results.push({
                    title: data.title || 'Unknown',
                    author: data.uploader || data.channel || 'Unknown',
                    uri: data.webpage_url || data.url || data.original_url,
                    length: (data.duration || 0) * 1000, // Convert to ms
                    artworkUrl: data.thumbnail || null,
                    sourceName: 'youtube',
                });
            } catch {
                // Skip invalid JSON lines
            }
        }

        return results;
    } catch (error) {
        console.error('yt-dlp search error:', error.message);
        return [];
    }
}

/**
 * Get direct audio stream URL from a YouTube video via yt-dlp
 * @param {string} url - YouTube URL
 * @returns {Promise<{streamUrl: string, info: object}|null>}
 */
async function ytGetStream(url) {
    try {
        const { stdout } = await execFileAsync(YT_DLP_PATH, [
            '--dump-json',
            '--no-download',
            '-f', 'bestaudio[ext=webm]/bestaudio/best',
            '--no-warnings',
            '--no-check-certificates',
            '--no-playlist',
            url,
        ], {
            timeout: 20000,
            maxBuffer: 1024 * 1024 * 5,
        });

        const data = JSON.parse(stdout.trim().split('\n')[0]);

        return {
            streamUrl: data.url,
            info: {
                title: data.title || 'Unknown',
                author: data.uploader || data.channel || 'Unknown',
                uri: data.webpage_url || url,
                length: (data.duration || 0) * 1000,
                artworkUrl: data.thumbnail || null,
                sourceName: 'youtube',
            },
        };
    } catch (error) {
        console.error('yt-dlp stream error:', error.message);
        return null;
    }
}

module.exports = { ytSearch, ytGetStream };
