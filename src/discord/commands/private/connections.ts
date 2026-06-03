import { Command } from "#base";
import { ApplicationCommandOptionType, ApplicationCommandType, MessageFlags } from "discord.js";
import { db } from "#database";
import { res } from "functions/utils/embeds.js";
import { API } from "#functions";
import { menus } from "#menus";

new Command({
    name: "conexões",
    description: "Veja as conexões de um usuario",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuario",
            description: "Mencione um usuario",
            type: ApplicationCommandOptionType.User,
            required: true,
        }
    ],
    async run(interaction) {
        const { options } = interaction;

        await interaction.deferReply({ ephemeral: true });

        const user = options.getUser("usuario", true)
        const userData = await db.users.get(user.id);
        const token = await userData.getAcessToken();

        if (!token) {
            await interaction.editReply({ 
                components: [...res.danger("Usuário não autenticado.").components!],
                flags: MessageFlags.IsComponentsV2
            });
            return;
        }
        let result = await API.discord.users.fetchConnections(token);
        if (!result.success) {
            const token = await userData.getAcessToken(true);
            token ? result = await API.discord.users.fetchConnections(token) : null;
        }
        if (!result.success) {
            await interaction.editReply({ 
                components: [...res.danger("Este usuario revogou a autorização").components!],
                flags: MessageFlags.IsComponentsV2
            });
            return;
        }

        interaction.editReply(menus.users.connections(user, result.data))
    }
});