import { Responder, ResponderType } from "#base";
import { hasMemberManagerRole, icon } from "#functions";
import { menus } from "#menus";
import { settings } from "#settings";
import { ContainerBuilder, MessageFlags, TextDisplayBuilder } from "discord.js";
import { z } from "zod";

const schema = z.object({
    page: z.number({ coerce: true }),
});

new Responder({
    customId: "manage/members/authorized/:page",
    parse: params => schema.parse(params),
    type: ResponderType.Button,
    cache: "cached",
    async run(interaction, { page }) {
        if (!hasMemberManagerRole(interaction.member)) {
            await interaction.reply({
                components: [new ContainerBuilder()
                    .setAccentColor(parseInt(settings.colors.danger.replace("#", ""), 16))
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`${icon.lock} Você não tem permissão para ver os membros autorizados.`)
                    )],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }

        await interaction.deferUpdate();
        await interaction.editReply(await menus.manage.members.authorized(interaction.client, page));
    },
});
