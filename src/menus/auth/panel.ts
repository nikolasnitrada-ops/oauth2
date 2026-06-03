import { icon } from "#functions";
import { settings } from "#settings";
import { ButtonBuilder, ButtonStyle, InteractionReplyOptions, ContainerBuilder, TextDisplayBuilder, MessageFlags, SeparatorBuilder, SeparatorSpacingSize, ActionRowBuilder } from "discord.js";

export function authPanelMenu(){
    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.azoxo.replace('#', ''), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`# ${icon.verificar} Autorização OAuth2`)
        )
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent("Clique abaixo para iniciar a autorização OAuth2."),
            new TextDisplayBuilder().setContent("O aplicativo solicitará acesso à sua identidade, email, conexões, lista de servidores e permissão para adicionar sua conta a servidores.")
        );

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder({
            customId: "auth/start",
            label: "Autenticar",
            emoji: icon.verificar,
            style: ButtonStyle.Success
        })
    );

    container.addActionRowComponents(row);

    return {
        components: [container],
        flags: MessageFlags.IsComponentsV2
    } satisfies InteractionReplyOptions;
}
