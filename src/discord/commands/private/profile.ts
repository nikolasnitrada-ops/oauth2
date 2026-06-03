import { Command } from "discord/base/Command.js";
import { db } from "#database";
import { res } from "functions/utils/embeds.js";
import { ApplicationCommandType, ApplicationCommandOptionType, ContainerBuilder, TextDisplayBuilder, MessageFlags, SeparatorBuilder, SeparatorSpacingSize } from "discord.js";
import { API } from "#functions";
import { icon } from "functions/utils/emojis.js";


new Command({
    name: "perfil",
    description: "Exibe o perfil do usuário",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Mencione um usuario",
            type: ApplicationCommandOptionType.User,
            required: true,
        }
    ],
    async run(interaction){
        const { options } = interaction;

        await interaction.deferReply({ ephemeral: true });

        const user = options.getUser("usuario", true)
        const userData = await db.users.get(user.id);
        const token = await userData.getAcessToken();

        if (!token) {
            await interaction.editReply({ 
                components: [...res.danger(`${icon.alert} Usuário não autenticado.`).components!],
                flags: MessageFlags.IsComponentsV2
            });
            return;
        }
        let result = await API.discord.users.fetchInfo(token);
        if (!result.success) {
            const token = await userData.getAcessToken(true);
            token ? result = await API.discord.users.fetchInfo(token) : null;
        }
        if (!result.success){
            await interaction.editReply({ 
                components: [...res.danger(`${icon.alert} Este usuario revogou a autorização`).components!],
                flags: MessageFlags.IsComponentsV2
            });
            return;
        }

        const container = new ContainerBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`## ${icon["1386462139568623829"]} Perfil de ${user}`)
            )
            .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`**Nome de usuário:** ${user.username}`),
                new TextDisplayBuilder().setContent(`**Email:** ${result.data.email ?? "Não disponível"}`)
            );

        await interaction.editReply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 
        });
    }
})