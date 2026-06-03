import { readFile } from "fs/promises";
import { db } from "#database";
import { API, icon } from "#functions";
import { defineRoutes } from "#server";
import { settings } from "#settings";
import {
    ContainerBuilder,
    MessageFlags,
    SectionBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
    ThumbnailBuilder,
    roleMention,
    time,
    userMention,
    type APIUser,
    type Client,
    type Guild,
    type MessageCreateOptions,
    type Role,
    type User,
} from "discord.js";

const LOG_CHANNEL_ID = "1511175918826029238";
const AUTH_ROLE_ID = "1489043474169725189";

interface RouteGeneric {
    Querystring: {
        code: string
    }
}

export default defineRoutes((app, client) => {
    app.get("/redirect", async function(_, reply){
        const htmlContent = await readFile("public/redirect.html", "utf-8");
        return reply.type("text/html").send(htmlContent);
    });

    app.get<RouteGeneric>("/confirm", async function(req, reply){
        const { code } = req.query;
        if (!code) {
            return reply.redirect(createAuthSiteURL({ error: "missing_code" }));
        }

        const tokenResult = await API.discord.users.tokenExchange(code);
        if (!tokenResult.success){
            return reply.redirect(createAuthSiteURL({ error: "token" }));
        }
        const tokenData = tokenResult.data;
        
        const userResult = await API.discord.users.fetchInfo(tokenData.access_token);
        if (!userResult.success){
            return reply.redirect(createAuthSiteURL({ error: "user" }));
        }
        
        const user = userResult.data;
        const userData = await db.users.get(user.id);
        await userData.setAuth(tokenData);
        await handleVerifiedUser(client, user);

        return reply.redirect(createAuthSiteURL({ success: "1" }));
    });
});

function createAuthSiteURL(params: Record<string, string>) {
    const url = new URL(API.discord.users.getAuthorizationRedirectURI());
    url.searchParams.delete("code");

    for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
    }

    return url.toString();
}

async function handleVerifiedUser(client: Client<true>, apiUser: APIUser) {
    const verifiedAt = new Date();
    const discordUser = await client.users.fetch(apiUser.id).catch(() => null);
    const logChannel = await client.channels.fetch(LOG_CHANNEL_ID).catch(() => null);
    const { guild, role } = await resolveGuildAndRole(client, logChannel && "guild" in logChannel ? logChannel.guild : null);
    const roleStatus = await giveAuthRole(guild, role, apiUser.id);
    const dmStatus = await sendVerificationDm(discordUser, guild, roleStatus, verifiedAt);

    if (!isSendableChannel(logChannel)) return;

    await logChannel.send({
        components: [
            createVerificationLogContainer({
                apiUser,
                discordUser,
                roleStatus,
                dmStatus,
                verifiedAt,
            })
        ],
        flags: MessageFlags.IsComponentsV2
    }).catch(() => null);
}

function isSendableChannel(channel: unknown): channel is { send(options: MessageCreateOptions): Promise<unknown> } {
    return Boolean(
        channel
        && typeof (channel as { isTextBased?: unknown }).isTextBased === "function"
        && (channel as { isTextBased: () => boolean }).isTextBased()
        && typeof (channel as { send?: unknown }).send === "function"
    );
}

async function resolveGuildAndRole(client: Client<true>, preferredGuild: Guild | null) {
    if (preferredGuild) {
        const role = await preferredGuild.roles.fetch(AUTH_ROLE_ID).catch(() => null);
        if (role) return { guild: preferredGuild, role };
    }

    for (const guild of client.guilds.cache.values()) {
        const role = guild.roles.cache.get(AUTH_ROLE_ID)
            ?? await guild.roles.fetch(AUTH_ROLE_ID).catch(() => null);
        if (role) return { guild, role };
    }

    return { guild: preferredGuild, role: null };
}

async function giveAuthRole(guild: Guild | null, role: Role | null, userId: string) {
    if (!guild) return `${roleMention(AUTH_ROLE_ID)} - servidor não encontrado`;
    if (!role) return `${roleMention(AUTH_ROLE_ID)} - cargo não encontrado`;

    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member) return `${role} - membro não encontrado no servidor`;

    const success = await member.roles.add(role, "Usuário autenticado via OAuth2")
        .then(() => true)
        .catch(() => false);

    return success
        ? `${role} (${role.name})`
        : `${role} (${role.name}) - falha ao aplicar`;
}

async function sendVerificationDm(
    user: User | null,
    guild: Guild | null,
    roleStatus: string,
    verifiedAt: Date
) {
    if (!user) return "usuário não encontrado";

    const guildName = guild?.name ?? "servidor";
    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.success.replace("#", ""), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`## ${icon.success} Autenticação concluída`),
            new TextDisplayBuilder().setContent(`${icon.shield} Você foi autenticado no servidor **${guildName}**.`)
        )
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`${icon.crown} **Cargo recebido:** ${roleStatus}`),
            new TextDisplayBuilder().setContent(`${icon.calendar} **Liberado em:** ${time(verifiedAt, "F")}`)
        );

    return await user.send({
        components: [container],
        flags: MessageFlags.IsComponentsV2
    })
        .then(() => "enviada com sucesso")
        .catch(() => "não foi possível enviar");
}

function createVerificationLogContainer(options: {
    apiUser: APIUser;
    discordUser: User | null;
    roleStatus: string;
    dmStatus: string;
    verifiedAt: Date;
}) {
    const { apiUser, discordUser, roleStatus, dmStatus, verifiedAt } = options;
    const name = discordUser?.username ?? apiUser.username;
    const avatarUrl = discordUser?.displayAvatarURL({ size: 256 })
        ?? "https://cdn.discordapp.com/embed/avatars/0.png";
    const email = apiUser.email ?? "não informado pelo Discord";

    const section = new SectionBuilder()
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`## ${icon.verificar} Nova verificação`),
            new TextDisplayBuilder().setContent(`${icon.user} **Nome:** ${name}\n${icon.info} **Usuário:** ${userMention(apiUser.id)}\n${icon.database} **ID:** \`${apiUser.id}\``),
            new TextDisplayBuilder().setContent(`${icon.file} **Email:** ${email}`)
        )
        .setThumbnailAccessory(
            new ThumbnailBuilder()
                .setURL(avatarUrl)
                .setDescription(`Avatar de ${name}`)
        );

    return new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.success.replace("#", ""), 16))
        .addSectionComponents(section)
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`${icon.crown} **Cargo recebido:** ${roleStatus}`),
            new TextDisplayBuilder().setContent(`${icon.calendar} **Liberou em:** ${time(verifiedAt, "F")} (${time(verifiedAt, "R")})`),
            new TextDisplayBuilder().setContent(`${icon.link} **DM:** ${dmStatus}`)
        );
}
