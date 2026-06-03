import { Responder, ResponderType } from "#base";
import { db } from "#database";
import { getInvitableGuilds, hasMemberManagerRole, icon } from "#functions";
import { menus } from "#menus";
import { sleep } from "@magicyan/discord";
import { userMention, ContainerBuilder, TextDisplayBuilder, MessageFlags, SeparatorBuilder, SeparatorSpacingSize } from "discord.js";
import { GuildMember } from "discord.js";
import { z } from "zod";
import { settings } from "#settings";

const shema = z.object({
    mentionId: z.string(),
    page: z.number({ coerce: true })
});

const customId = `manage/members/add/:mentionId/:page`;

new Responder({
    customId,
    parse: params => shema.parse(params), 
    type: ResponderType.Button, cache: "cached",
    async run(interaction, { mentionId, page }) {
        const { client, guild } = interaction;
        if (!hasMemberManagerRole(interaction.member)) {
            await interaction.reply({
                components: [permissionContainer()],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }
        await interaction.deferUpdate();

        const mention = await guild.members.fetch(mentionId).catch(() => null);
        if (!mention) {
            await interaction.editReply({
                components: [new ContainerBuilder()
                    .setAccentColor(parseInt(settings.colors.danger.replace('#', ''), 16))
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`${icon.alert} Este usuário não está mais neste servidor.`)
                    )],
                flags: MessageFlags.IsComponentsV2
            });
            return;
        }
        const guilds = await getInvitableGuilds(client);

        await interaction.editReply(menus.manage.members.move(guilds, page, mention));
    },
});

new Responder({
    customId, parse: params => shema.parse(params),
    type: ResponderType.StringSelect, cache: "cached",
    async run(interaction, { mentionId }) {
        const { client, values } = interaction;
        if (!hasMemberManagerRole(interaction.member)) {
            await interaction.reply({
                components: [permissionContainer()],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }
        
        const loadingContainer = new ContainerBuilder()
            .setAccentColor(parseInt(settings.colors.warning.replace('#', ''), 16))
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`${icon.warning} Aguarde um instante...`)
            );

        await interaction.update({ 
            components: [loadingContainer],
            flags: MessageFlags.IsComponentsV2
        });
    
        const guilds = await Promise.all(
            values.map(guildId => client.guilds.fetch(guildId).catch(() => null))
        );
        const mentionData = await db.users.get(mentionId);

        const token = await mentionData.getAcessToken();

        if (!token) {
            const errorContainer = new ContainerBuilder()
                .setAccentColor(parseInt(settings.colors.danger.replace('#', ''), 16))
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`${icon.alert} Usuário não autenticado.`)
                );
            await interaction.editReply({ 
                components: [errorContainer],
                flags: MessageFlags.IsComponentsV2
            });
            return;
        }

        const results: Array<{ success: boolean; message: string }> = [];
        
        for(const guild of guilds.filter(guild => guild !== null)){
            let success = false;
            let message = "";

            await guild.members.add(mentionId, { accessToken: token })
            .then((member: GuildMember) => {
                success = true;
                message = `${icon.check} ${member} foi adicionado com sucesso a guilda **${member.guild.name}**`;
            })
            .catch(async (err) => {
                const newToken = await mentionData.getAcessToken(true);
                if (!newToken) throw err;
                return await guild.members.add(mentionId, { accessToken: newToken })
                .then((member: GuildMember) => {
                    success = true;
                    message = `${icon.check} ${member} foi adicionado com sucesso a guilda **${member.guild.name}**`;
                });
            })
            .catch(() => {
                success = false;
                message = `${icon.alert} Não foi possivel adicionar ${userMention(mentionId)} na guilda **${guild.name}**`;
            });

            results.push({ success, message });
            await sleep(1000);
        }

        const successCount = results.filter(r => r.success).length;
        const resultContainer = new ContainerBuilder()
            .setAccentColor(parseInt(settings.colors.success.replace('#', ''), 16))
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`✅ Adições: ${successCount}/${results.length}`)
            )
            .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small));

        for (const result of results) {
            resultContainer.addTextDisplayComponents(
                new TextDisplayBuilder().setContent(result.message)
            );
        }

        await interaction.editReply({ 
            components: [resultContainer],
            flags: MessageFlags.IsComponentsV2
        });
    },
});

function permissionContainer() {
    return new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.danger.replace('#', ''), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(`${icon.lock} Você não tem permissão para usar este painel.`)
        );
}
