import { Command } from "#base";
import { db } from "#database";
import { getInvitableGuilds, hasMemberManagerRole, icon } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandOptionType, MessageFlags } from "discord.js";
import { ApplicationCommandType } from "discord.js";
import { res } from "functions/utils/embeds.js";

new Command({
    name: "gerenciar",
    description: "Comando para gerenciar.",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "membros",
            description: "Gerenciar membros",
            type: ApplicationCommandOptionType.SubcommandGroup,
            options: [
                {
                    name: "adicionar",
                    description: "Adicionar um membro aos outros servidores",
                    type: ApplicationCommandOptionType.Subcommand,
                    options: [
                        {
                            name: "membro",
                            description: "Mencione um membro que deseja",
                            type: ApplicationCommandOptionType.User,
                            required: true,
                        }
                    ],
                },
                {
                    name: "mover",
                    description: "Mover todos os membros para outros servidores",
                    type: ApplicationCommandOptionType.Subcommand,
                }
            ],
        }
    ],

    async run(interaction) {
        const { options, client } = interaction;
        if (!interaction.inCachedGuild() || !hasMemberManagerRole(interaction.member)) {
            await interaction.reply({
                components: [...res.danger(`${icon.lock} Você não tem permissão para usar este painel.`).components!],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }

        const subcommand = options.getSubcommand(true);
        switch(options.getSubcommandGroup(true)){
            case "membros": {
                switch(subcommand){
                    case "adicionar":{
                        await interaction.deferReply({ ephemeral: true }); 
                        const user = options.getUser("membro", true);
                        const mention = await interaction.guild.members.fetch(user.id).catch(() => null);
                        if (!mention) {
                            await interaction.editReply({
                                components: [...res.danger(`${icon.alert} Este usuário não está neste servidor.`).components!],
                                flags: MessageFlags.IsComponentsV2
                            });
                            return;
                        }

                        const mentionData = await db.users.get(mention.id);
                        const token = await mentionData.getAcessToken();
                        if (!token){
                            await interaction.editReply({ 
                                components: [...res.danger(`${icon.alert} Este usuario não autorizou o bot`).components!],
                                flags: MessageFlags.IsComponentsV2
                            });
                            return;
                        }
                        const guilds = await getInvitableGuilds(client) as import("discord.js").OAuth2Guild[];
                        await interaction.editReply(menus.manage.members.move(guilds, 0, mention));
                        return;
                    }
                    case "mover":{
                        await interaction.deferReply({ ephemeral: true });
                        const guilds = await getInvitableGuilds(client) as import("discord.js").OAuth2Guild[];
                        await interaction.editReply(menus.manage.members.move(guilds, 0));
                        return;
                    }
                }
            }
        }
    } 
});
