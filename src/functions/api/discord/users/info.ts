import { FetchResult } from "#settings";
import { APIUser, RouteBases } from "discord.js";

type FetchUserInfoResult = FetchResult<APIUser>;

export async function fetchUserInfo(accessToken: string): Promise<FetchUserInfoResult> {
    const response = await fetch(`${RouteBases.api}/users/@me`, {
        headers: {
            authorization: `Bearer ${accessToken}`
        }
    });

    if (!response.ok){
        return {
            success: false,
            status: response.status,
            error: response.statusText
        };
    }
    const data = await response.json() as APIUser;
    return { success: true, data };
}