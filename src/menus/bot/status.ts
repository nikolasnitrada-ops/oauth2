import { getActivityTypeLabel, getBotPresenceState, getStatusLabel, icon } from "#functions";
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
    StringSelectMenuBuilder,
    TextDisplayBuilder,
} from "discord.js";

export function botStatusMenu(feedback?: string) {
    const state = getBotPresenceState();
    const activityText = state.activities.length
        ? state.activities
            .map((activity, index) => `${index + 1}. ${getActivityTypeLabel(activity.type)} **${activity.name}**`)
            .join("\n")
        : "Nenhuma atividade configurada";

    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.azoxo.replace("#", ""), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`## ${icon.settings} Status do bot`),
            new TextDisplayBuilder().setContent(`${icon.info} **Status atual:** ${getStatusLabel(state.status)}\n${icon.rocket} **Atividades:**\n${activityText}`)
        )
        .addSeparatorComponents(
            new SeparatorBuilder()
                .setDivider(true)
                .setSpacing(SeparatorSpacingSize.Small)
        );

    if (feedback) {
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(feedback)
        );
    }

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`${icon.link} A bolinha roxa com play é a atividade **Transmitindo**. **Ausente** e **Idle** ficam separados no painel.`)
    );

    const statusRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
        new StringSelectMenuBuilder({
            customId: "bot/status/presence",
            placeholder: "Escolha o status do bot",
            options: [
                {
                    label: "Disponível",
                    description: "Mostra o bot como online.",
                    value: "online",
                    emoji: icon.success.toString(),
                },
                {
                    label: "Ausente",
                    description: "Mostra o bot como ausente.",
                    value: "away",
                    emoji: icon.clock.toString(),
                },
                {
                    label: "Idle",
                    description: "Mostra o bot em idle.",
                    value: "idle",
                    emoji: icon.clock.toString(),
                },
                {
                    label: "Não perturbar",
                    description: "Mostra o bot como ocupado.",
                    value: "dnd",
                    emoji: icon.warning.toString(),
                },
                {
                    label: "Invisível",
                    description: "Mostra o bot como offline.",
                    value: "invisible",
                    emoji: icon.lock.toString(),
                },
            ],
        })
    );

    const buttonsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder({
            customId: "bot/status/activity/open",
            label: "Adicionar atividade",
            emoji: icon.rocket,
            style: ButtonStyle.Primary,
        }),
        new ButtonBuilder({
            customId: "bot/status/activity/clear",
            label: "Limpar atividades",
            emoji: icon.ban,
            style: ButtonStyle.Secondary,
        })
    );

    container
        .addActionRowComponents(statusRow)
        .addActionRowComponents(buttonsRow);

    return {
        components: [container],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    } satisfies InteractionReplyOptions;
}
