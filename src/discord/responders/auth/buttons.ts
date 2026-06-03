import { Responder, ResponderType } from "#base";
import { db } from "#database";
import { API } from "#functions";
import { menus } from "#menus";
import { OAuth2Scopes, time, ContainerBuilder, TextDisplayBuilder, MessageFlags, SeparatorBuilder, SeparatorSpacingSize } from "discord.js";
import { res } from "functions/utils/embeds.js";
import { icon } from "functions/utils/emojis.js";
import { settings } from "#settings";

new Responder({
    customId: "auth/:action",
    type: ResponderType.Button,
    async run(interaction, { action }) {
        switch(action){
            case "start":{
                const url = API.discord.users.createAuthorizationURL(
                    OAuth2Scopes.Identify,
                    OAuth2Scopes.Email,
                    OAuth2Scopes.Connections,
                    OAuth2Scopes.Guilds,
                    OAuth2Scopes.GuildsJoin
                );
                interaction.reply(menus.auth.start(url));
                return;
            }
            case "verify":{
                await interaction.reply({ 
                    components: [...res.warning(
                        `${icon.localnaredeinternet} Buscando informações aguarde...`
                    ).components!],
                    flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
                });
                
                const userData = await db.users.get(interaction.user.id);
                if (!userData.auth?.token){
                    await interaction.editReply({ 
                        components: [...res.danger(
                            `${icon.informa} Você não possui um processo de autenticação em andamento.`
                        ).components!],
                        flags: MessageFlags.IsComponentsV2
                    });
                    return;
                }

                const { espiresAt } = userData.auth.token;

                const container = new ContainerBuilder()
                    .setAccentColor(parseInt(settings.colors.azoxo.replace('#', ''), 16))
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`## ${icon["1396277487721381928"]} Informações da autenticação`)
                    )
                    .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`${icon.check} Autenticação concluída com sucesso.`),
                        new TextDisplayBuilder().setContent(`${icon["1485686773307932754"]} **Expira** ${time(espiresAt, "R")}`)
                    );

                await interaction.editReply({
                    components: [container],
                    flags: MessageFlags.IsComponentsV2
                });
                return;
            }
        }
    },
});
