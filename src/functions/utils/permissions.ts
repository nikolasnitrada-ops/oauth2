import type { GuildMember } from "discord.js";

export const MEMBER_MANAGER_ROLE_ID = "1511189286119280813";

export function hasMemberManagerRole(member: GuildMember | null | undefined) {
    return Boolean(member?.roles.cache.has(MEMBER_MANAGER_ROLE_ID));
}
