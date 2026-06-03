import { Command } from "#base";
import { hasMemberManagerRole, icon } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandType, MessageFlags } from "discord.js";
import { res } from "functions/utils/embeds.js";

new Command({
    name: "ver_membros",
    description: "Veja todos os membros autorizados pelo bot.",
    type: ApplicationCommandType.ChatInput,

    async run(interaction) {
        if (!interaction.inCachedGuild() || !hasMemberManagerRole(interaction.member)) {
            await interaction.reply({
                components: [...res.danger(`${icon.lock} Você não tem permissão para ver os membros autorizados.`).components!],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }

        await interaction.reply(await menus.manage.members.authorized(interaction.client, 0));
    },
});
