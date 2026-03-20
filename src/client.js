const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { Shoukaku, Connectors } = require('shoukaku');
const fs = require('fs');
const path = require('path');

class MusicClient extends Client {
    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildVoiceStates,
            ],
        });

        this.prefix = process.env.PREFIX || '!';
        this.commands = new Collection();
        this.queues = new Map();

        // Lavalink nodes
        const nodes = [
            {
                name: 'Main',
                url: `${process.env.LAVALINK_HOST || 'localhost'}:${process.env.LAVALINK_PORT || 2333}`,
                auth: process.env.LAVALINK_PASSWORD || 'youshallnotpass',
            },
        ];

        // Initialize Shoukaku
        this.shoukaku = new Shoukaku(new Connectors.DiscordJS(this), nodes, {
            moveOnDisconnect: false,
            resumable: false,
            resumableTimeout: 30,
            reconnectTries: 10,
            restTimeout: 10000,
        });

        this.shoukaku.on('error', (_, error) => {
            console.error('🔴 Lavalink error:', error.message);
        });

        this.shoukaku.on('ready', (name) => {
            console.log(`🟢 Lavalink node "${name}" connected`);
        });

        this.shoukaku.on('disconnect', (name, reason) => {
            console.log(`🔴 Lavalink node "${name}" disconnected. Reason:`, reason || 'Unknown');
        });

        this._loadCommands();
        this._loadEvents();
    }

    _loadCommands() {
        const commandsPath = path.join(__dirname, 'commands');
        const commandFiles = fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'));

        for (const file of commandFiles) {
            const command = require(path.join(commandsPath, file));
            this.commands.set(command.name, command);
            if (command.aliases) {
                for (const alias of command.aliases) {
                    this.commands.set(alias, command);
                }
            }
        }

        console.log(`📦 Loaded ${commandFiles.length} commands`);
    }

    _loadEvents() {
        const eventsPath = path.join(__dirname, 'events');
        const eventFiles = fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'));

        for (const file of eventFiles) {
            const event = require(path.join(eventsPath, file));
            if (event.once) {
                this.once(event.name, (...args) => event.execute(this, ...args));
            } else {
                this.on(event.name, (...args) => event.execute(this, ...args));
            }
        }

        console.log(`📦 Loaded ${eventFiles.length} events`);
    }
}

module.exports = { MusicClient };
