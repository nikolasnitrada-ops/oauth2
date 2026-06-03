import { Command } from "#base";
import { menus } from "#menus";
import { ApplicationCommandType } from "discord.js";

new Command({
    name: "status",
    description: "Altera o status e a atividade do bot.",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: ["Administrator"],

    async run(interaction) {
        await interaction.reply(menus.bot.status());
    },
});
