import { db } from "#database";
import { icon } from "#functions";
import { settings } from "#settings";
import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ContainerBuilder,
    InteractionReplyOptions,
    MessageFlags,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
    time,
    type Client,
    userMention,
} from "discord.js";

const maxItems = 10;

export async function authorizedMembersMenu(client: Client<true>, page: number) {
    const total = await db.users.countDocuments({ "auth.token": { $exists: true } });
    const totalPages = Math.max(1, Math.ceil(total / maxItems));
    page = Math.min(Math.max(page, 0), totalPages - 1);

    const documents = await db.users.find({ "auth.token": { $exists: true } })
        .sort({ id: 1 })
        .skip(page * maxItems)
        .limit(maxItems);

    const lines = await Promise.all(documents.map(async document => {
        const user = await client.users.fetch(document.id).catch(() => null);
        const name = user?.username ?? "Usuário não encontrado";
        const expiresAt = document.auth?.token?.espiresAt;
        const expires = expiresAt ? `\n${icon.clock} Expira ${time(expiresAt, "R")}` : "";

        return `${icon.user} ${userMention(document.id)} **${name}**\n${icon.database} ID: \`${document.id}\`${expires}`;
    }));

    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.azoxo.replace("#", ""), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`## ${icon.users} Membros autorizados`),
            new TextDisplayBuilder().setContent(`${icon.info} Total no banco: **${total}**\n${icon.folder} Página **${page + 1}/${totalPages}**`)
        )
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(lines.length ? lines.join("\n\n") : "Nenhum membro autorizado ainda.")
        );

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder({
            customId: `manage/members/authorized/${page - 1}`,
            emoji: icon.arrow_left,
            disabled: page <= 0,
            style: ButtonStyle.Secondary,
        }),
        new ButtonBuilder({
            customId: "manage/members/authorized/0",
            emoji: icon.folder,
            disabled: page <= 0,
            style: ButtonStyle.Secondary,
        }),
        new ButtonBuilder({
            customId: `manage/members/authorized/${page + 1}`,
            emoji: icon.arrow_right,
            disabled: page >= totalPages - 1,
            style: ButtonStyle.Secondary,
        })
    );

    container.addActionRowComponents(row);

    return {
        components: [container],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    } satisfies InteractionReplyOptions;
}
