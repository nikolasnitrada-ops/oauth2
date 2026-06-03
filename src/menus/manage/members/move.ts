import { settings } from "#settings";
import { ButtonStyle, MessageFlags, ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize } from "discord.js";
import { ButtonBuilder } from "discord.js";
import { GuildMember, InteractionReplyOptions, OAuth2Guild, StringSelectMenuBuilder, ActionRowBuilder } from "discord.js";
import { icon } from "functions/utils/emojis.js";

export function moveMemberMenu(guilds: OAuth2Guild[], page: number, member?: GuildMember){
    const maxItens = 9;
    const amount = guilds.length;
    const total = Math.max(1, Math.ceil(amount/maxItens))

    const spliced = guilds.slice(page*maxItens, page*maxItens + maxItens);

    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors[member ? "warning" : "danger"].replace('#', ''), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
                member ? `## ${icon["1386462139568623829"]} Adicionar membro` : `## ${icon["1386462139568623829"]} Mover todos os membros`
            )
        );

    if (member) {
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`> ${member.roles.highest} ${member} **@${member.user.username}**`)
        );
    }

    container
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
                member
                ? "- Selecione abaixo os servidores que deseja adicionar o membro"
                : "- Selecione abaixo os servidores que deseja mover os membros"
            )
        );

    if (spliced.length < 1) {
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`${icon.alert} Nenhum servidor disponível para esta ação.`)
        );

        return {
            components: [container],
            flags: MessageFlags.IsComponentsV2
        } satisfies InteractionReplyOptions;
    }

    const prefix = member
    ? `manage/members/add/${member.id}`
    : "manage/members/move"

    const selectRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
        new StringSelectMenuBuilder({
            customId: `${prefix}/${page}`,
            placeholder: `Selecione ${member ? "Os Servidores" : "O servidor"}`,
            options: spliced.map(guild => ({
                label: guild.name,
                value: guild.id
            })),
            maxValues: member ? spliced.length : 1
        })
    );

    const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder({
            customId: `${prefix}/${page-1}`,
            emoji: icon.arrow_left,
            disabled: page === 0,
            style: ButtonStyle.Secondary
        }),
        new ButtonBuilder({
            customId: `${prefix}/00`,
            emoji: icon.folder,
            disabled: page === 0,
            style: ButtonStyle.Secondary
        }),
        new ButtonBuilder({
            customId: `${prefix}/${page+1}`,
            emoji: icon.arrow_right,
            disabled: page >= total-1,
            style: ButtonStyle.Secondary,
        })
    );

    container
        .addActionRowComponents(selectRow)
        .addActionRowComponents(buttonRow);

    return { 
        components: [container],
        flags: MessageFlags.IsComponentsV2
    } satisfies InteractionReplyOptions;
}
