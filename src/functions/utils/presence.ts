import { ActivityType, type ActivitiesOptions, type Client, type PresenceStatusData } from "discord.js";

export type ActivityKind = "playing" | "streaming" | "listening" | "watching" | "competing";
export type BotPresenceStatus = PresenceStatusData | "away";

const statusLabels: Record<BotPresenceStatus, string> = {
    online: "Disponível",
    away: "Ausente",
    idle: "Idle",
    dnd: "Não perturbar",
    invisible: "Invisível",
};

const activityLabels: Record<ActivityKind, string> = {
    playing: "Jogando",
    streaming: "Transmitindo",
    listening: "Ouvindo",
    watching: "Assistindo",
    competing: "Competindo",
};

const activityTypes: Record<ActivityKind, ActivityType> = {
    playing: ActivityType.Playing,
    streaming: ActivityType.Streaming,
    listening: ActivityType.Listening,
    watching: ActivityType.Watching,
    competing: ActivityType.Competing,
};

const maxActivities = 5;

let currentStatus: BotPresenceStatus = "online";
let currentActivities: ActivitiesOptions[] = [];

export function getBotPresenceState() {
    return {
        status: currentStatus,
        activities: currentActivities,
    };
}

export function setBotStatus(client: Client<true>, status: BotPresenceStatus) {
    currentStatus = status;
    applyBotPresence(client);
}

export function setBotActivity(client: Client<true>, activity: ActivitiesOptions) {
    currentActivities = [activity];
    applyBotPresence(client);
}

export function addBotActivity(client: Client<true>, activity: ActivitiesOptions) {
    currentActivities = [...currentActivities, activity].slice(-maxActivities);
    applyBotPresence(client);
}

export function clearBotActivity(client: Client<true>) {
    currentActivities = [];
    applyBotPresence(client);
}

export function applyBotPresence(client: Client<true>) {
    client.user.setPresence({
        status: resolveDiscordStatus(currentStatus),
        afk: currentStatus === "away",
        activities: currentActivities,
    });
}

export function parsePresenceStatus(value: string): BotPresenceStatus | null {
    return isPresenceStatus(value) ? value : null;
}

export function parseActivityKind(value: string): ActivityKind | null {
    const normalized = value.trim().toLowerCase();

    const aliases: Record<string, ActivityKind> = {
        jogar: "playing",
        jogando: "playing",
        playing: "playing",
        game: "playing",
        jogo: "playing",
        transmitir: "streaming",
        transmitindo: "streaming",
        streaming: "streaming",
        stream: "streaming",
        ouvir: "listening",
        ouvindo: "listening",
        listening: "listening",
        assistir: "watching",
        assistindo: "watching",
        watching: "watching",
        competir: "competing",
        competindo: "competing",
        competing: "competing",
    };

    return aliases[normalized] ?? null;
}

export function createBotActivity(name: string, kind: ActivityKind, rawUrl: string) {
    const activity: ActivitiesOptions = {
        name,
        type: activityTypes[kind],
    };

    const url = normalizeUrl(rawUrl);
    if (url === null) {
        return {
            success: false as const,
            error: "O link precisa começar com http:// ou https://.",
        };
    }

    const note = url && kind !== "streaming"
        ? "O link foi ignorado porque o Discord só deixa link clicável em Transmitindo."
        : null;

    if (url && kind === "streaming") {
        activity.url = url;
    }

    return {
        success: true as const,
        activity,
        note,
    };
}

export function getStatusLabel(status: BotPresenceStatus) {
    return statusLabels[status];
}

export function getActivityKindLabel(kind: ActivityKind) {
    return activityLabels[kind];
}

export function getActivityTypeLabel(type?: ActivityType) {
    const pair = Object.entries(activityTypes)
        .find(([, activityType]) => activityType === type);

    return pair ? activityLabels[pair[0] as ActivityKind] : "Atividade";
}

function isPresenceStatus(value: string): value is BotPresenceStatus {
    return value === "online"
        || value === "away"
        || value === "idle"
        || value === "dnd"
        || value === "invisible";
}

function resolveDiscordStatus(status: BotPresenceStatus): PresenceStatusData {
    return status === "away" ? "idle" : status;
}

function normalizeUrl(rawUrl: string) {
    const value = rawUrl.trim();
    if (!value) return undefined;

    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:"
            ? url.toString()
            : null;
    } catch {
        return null;
    }
}
