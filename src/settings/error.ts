import { replaceText, limitText, brBuilder } from "@magicyan/discord";
import { type Client, codeBlock, WebhookClient, ContainerBuilder, TextDisplayBuilder, MessageFlags } from "discord.js";
import settings from "../../settings.json" with { type: "json" };
import log from "consola";
import chalk from "chalk";

export async function onError(error: any, client: Client<true>){
    log.log(client.user.displayName);
    log.error(error);

    if (!process.env.WEBHOOK_LOGS_URL) return;

    const errorMessage: string[] = [];
    
    if ("message" in error) errorMessage.push(String(error.message)); 
    if ("stack" in error) {
        const formated = replaceText(String(error.stack), { [__rootname]: "" });
        errorMessage.push(limitText(formated, 3500, "..."));
    }

    const container = new ContainerBuilder()
        .setAccentColor(parseInt(settings.colors.danger.replace('#', ''), 16))
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(codeBlock("ts", brBuilder(errorMessage)))
        );

    new WebhookClient({ url: process.env.WEBHOOK_LOGS_URL })
        .send({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2
        }).catch(log.error);
}

process.on("SIGINT", () => {
    log.info(chalk.dim("👋 Bye"));
    process.exit(0);
});