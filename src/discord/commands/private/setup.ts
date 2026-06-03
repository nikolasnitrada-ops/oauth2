import { Command } from "#base";
import { menus } from "#menus";
import { ApplicationCommandType, codeBlock, MessageFlags, ContainerBuilder, TextDisplayBuilder } from "discord.js";

new Command({
    name: "setup",
    description: "Envia a embed de autorização do servidor",
    type: ApplicationCommandType.ChatInput,

    async run(interaction) {

        await interaction.deferReply({ ephemeral: true });

        await interaction.channel?.send(menus.auth.panel())
        .then(message => {
            const container = new ContainerBuilder()
                .setAccentColor(parseInt("22c55e".replace('#', ''), 16))
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`✅ Painel de autorização enviado com sucesso! [Link](${message.url})`)
                );

            return interaction.editReply({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });
        })
        .catch(err => {
            const container = new ContainerBuilder()
                .setAccentColor(parseInt("ED4245".replace('#', ''), 16))
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`❌ Erro ao enviar o painel de autorização!\n${codeBlock(String(err))}`)
                );

            return interaction.editReply({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });
        });
    }
});