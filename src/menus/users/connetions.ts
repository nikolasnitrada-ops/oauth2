import { settings } from "#settings";
import { User, RESTGetAPICurrentUserConnectionsResult as UserConnections, InteractionReplyOptions, ContainerBuilder, TextDisplayBuilder, MessageFlags, SeparatorBuilder, SeparatorSpacingSize } from "discord.js";

export function userConnectionsMenu(user: User, connections: UserConnections) {
    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.success.replace('#', ''), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`## Conexões do usuário`)
        )
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`> Conexões de ${user}`)
        );

    if (connections.length < 1) {
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent("O usuário não tem conexões")
        );
    } else {
        for (const connection of connections) {
            container.addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`**${connection.name}** - Tipo: ${connection.type}`)
            );
        }
    }

    return {
        components: [container],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
    } satisfies InteractionReplyOptions;
};
