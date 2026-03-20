export type BlacklistedProcess = {
  id: string;
  label: string;
  aliases: string[];
};

export const BLACKLISTED_PROCESSES: BlacklistedProcess[] = [
  {
    id: 'zoom',
    label: 'Zoom',
    aliases: ['zoom', 'zoom.us', 'zoom workplace'],
  },
  {
    id: 'discord',
    label: 'Discord',
    aliases: ['discord', 'discordapp'],
  },
  {
    id: 'telegram',
    label: 'Telegram',
    aliases: ['telegram', 'telegram desktop'],
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    aliases: ['whatsapp', 'whatsapp desktop'],
  },
  {
    id: 'slack',
    label: 'Slack',
    aliases: ['slack', 'slack.exe', 'slack desktop'],
  },
];
