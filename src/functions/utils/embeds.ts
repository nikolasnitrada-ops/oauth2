import { settings } from "#settings";
import {
	ContainerBuilder,
	TextDisplayBuilder,
	SeparatorBuilder,
	SeparatorSpacingSize,
	MessageFlags,
	type InteractionReplyOptions,
} from "discord.js";

type SettingsColors = typeof settings.colors;

interface ContainerOptions {
	title?: string;
	description?: string;
	separator?: boolean;
	fields?: Array<{ name: string; value: string }>;
	ephemeral?: boolean;
	[key: string]: any;
}

type ResFunction = (text: string, options?: ContainerOptions) => InteractionReplyOptions;
type Res = Record<keyof SettingsColors, ResFunction>;

/**
 * Modern Components V2 response system using Discord.js ContainerBuilder
 * Automatically creates containers with predefined colors from settings
 */
export const res: Res = Object.create({}, Object.entries(settings.colors)
	.reduce((obj, [name, color]) => Object.assign(obj, {
		[name]: {
			enumerable: true,
			writable: false,
			value(description: string, options?: ContainerOptions): InteractionReplyOptions {
				// Create container with color
				const container = new ContainerBuilder()
					.setAccentColor(parseInt(color.replace('#', ''), 16));

				// Add title if provided
				if (options?.title) {
					container.addTextDisplayComponents(
						new TextDisplayBuilder().setContent(`**${options.title}**`)
					);
				}

				// Add main description
				container.addTextDisplayComponents(
					new TextDisplayBuilder().setContent(description)
				);

				// Add separator if requested
				if (options?.separator !== false && description) {
					container.addSeparatorComponents(
						new SeparatorBuilder()
							.setDivider(true)
							.setSpacing(SeparatorSpacingSize.Small)
					);
				}

				// Add fields if provided
				if (options?.fields && Array.isArray(options.fields)) {
					for (const field of options.fields) {
						container.addTextDisplayComponents(
							new TextDisplayBuilder().setContent(`**${field.name}**\n${field.value}`)
						);
					}
				}

				// Build response with V2 components
				const response: InteractionReplyOptions = {
					components: [container],
					flags: options?.ephemeral === false
						? MessageFlags.IsComponentsV2
						: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
				};

				return response;
			}
		}
	}), {})
);
