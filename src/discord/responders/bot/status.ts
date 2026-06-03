import { Responder, ResponderType } from "#base";
import {
    addBotActivity,
    clearBotActivity,
    createBotActivity,
    getActivityKindLabel,
    getStatusLabel,
    icon,
    parseActivityKind,
    parsePresenceStatus,
    setBotStatus,
} from "#functions";
import { menus } from "#menus";
import { settings } from "#settings";
import {
    ActionRowBuilder,
    ContainerBuilder,
    MessageFlags,
    ModalBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
    TextInputBuilder,
    TextInputStyle,
} from "discord.js";

new Responder({
    customId: "bot/status/presence",
    type: ResponderType.StringSelect,
    cache: "cached",
    async run(interaction) {
        const status = parsePresenceStatus(interaction.values[0]);
        if (!status) {
            await interaction.update(menus.bot.status(`${icon.alert} Status inválido.`));
            return;
        }

        setBotStatus(interaction.client, status);
        await interaction.update(menus.bot.status(`${icon.check} Status alterado para **${getStatusLabel(status)}**.`));
    },
});

new Responder({
    customId: "bot/status/activity/open",
    type: ResponderType.Button,
    cache: "cached",
    async run(interaction) {
        const modal = new ModalBuilder()
            .setCustomId("bot/status/activity/modal")
            .setTitle("Adicionar atividade")
            .addComponents(
                new ActionRowBuilder<TextInputBuilder>().addComponents(
                    new TextInputBuilder()
                        .setCustomId("name")
                        .setLabel("Texto da atividade")
                        .setPlaceholder("Ex: autenticando membros")
                        .setStyle(TextInputStyle.Short)
                        .setMaxLength(128)
                        .setRequired(true)
                ),
                new ActionRowBuilder<TextInputBuilder>().addComponents(
                    new TextInputBuilder()
                        .setCustomId("type")
                        .setLabel("Tipo")
                        .setPlaceholder("Jogando, Transmitindo, Ouvindo, Assistindo ou Competindo")
                        .setStyle(TextInputStyle.Short)
                        .setMaxLength(32)
                        .setRequired(true)
                ),
                new ActionRowBuilder<TextInputBuilder>().addComponents(
                    new TextInputBuilder()
                        .setCustomId("url")
                        .setLabel("Link acessível")
                        .setPlaceholder("Opcional; só funciona em Transmitindo")
                        .setStyle(TextInputStyle.Short)
                        .setMaxLength(200)
                        .setRequired(false)
                )
            );

        await interaction.showModal(modal);
    },
});

new Responder({
    customId: "bot/status/activity/clear",
    type: ResponderType.Button,
    cache: "cached",
    async run(interaction) {
        clearBotActivity(interaction.client);
        await interaction.update(menus.bot.status(`${icon.check} Todas as atividades foram removidas.`));
    },
});

new Responder({
    customId: "bot/status/activity/modal",
    type: ResponderType.Modal,
    cache: "cached",
    async run(interaction) {
        const name = interaction.fields.getTextInputValue("name").trim();
        const rawType = interaction.fields.getTextInputValue("type");
        const rawUrl = interaction.fields.getTextInputValue("url");
        const kind = parseActivityKind(rawType);

        if (!kind) {
            await interaction.reply(createResultContainer(
                settings.colors.danger,
                `${icon.alert} Tipo de atividade inválido.`,
                "Use: Jogando, Transmitindo, Ouvindo, Assistindo ou Competindo."
            ));
            return;
        }

        const result = createBotActivity(name, kind, rawUrl);
        if (!result.success) {
            await interaction.reply(createResultContainer(
                settings.colors.danger,
                `${icon.alert} Link inválido.`,
                result.error
            ));
            return;
        }

        addBotActivity(interaction.client, result.activity);
        await interaction.reply(menus.bot.status(
            `${icon.check} Atividade adicionada: **${getActivityKindLabel(kind)} ${name}**.\n${result.note ?? `${icon.rocket} Presença atualizada com sucesso.`}`
        ));
    },
});

function createResultContainer(color: string, title: string, description: string) {
    const container = new ContainerBuilder()
        .setAccentColor(parseInt(color.replace("#", ""), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`## ${title}`)
        )
        .addSeparatorComponents(
            new SeparatorBuilder()
                .setDivider(true)
                .setSpacing(SeparatorSpacingSize.Small)
        )
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(description)
        );

    return {
        components: [container],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    };
}
