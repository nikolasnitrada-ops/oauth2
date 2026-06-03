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
} from "discord.js";

export function authStartMenu(url: string){
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder({
            url,
            label: "Autorizar",
            style: ButtonStyle.Link,
        }),
        new ButtonBuilder({
            customId: "auth/verify",
            label: "Verificar",
            style: ButtonStyle.Success
        })
    );

    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.azoxo.replace("#", ""), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent("## Autorizar aplicativo")
        )
        .addSeparatorComponents(
            new SeparatorBuilder()
                .setDivider(true)
                .setSpacing(SeparatorSpacingSize.Small)
        )
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
                "Ao continuar, o aplicativo solicitará acesso à sua identidade, email, conexões, lista de servidores e permissão para adicionar sua conta a servidores."
            )
        )
        .addActionRowComponents(row);

    return {
        components: [container],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    } satisfies InteractionReplyOptions;
}
