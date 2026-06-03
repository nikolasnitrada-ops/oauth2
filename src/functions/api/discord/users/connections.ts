import { FetchResult } from "#settings";
import { RESTGetAPICurrentUserConnectionsResult, RouteBases } from "discord.js";

type FetchUserConnectionsResult = FetchResult<RESTGetAPICurrentUserConnectionsResult>;

export async function fetchUserConnections(accessToken: string): Promise<FetchUserConnectionsResult> {
    const response = await fetch(`${RouteBases.api}/users/@me/connections`, {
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
    const data = await response.json() as RESTGetAPICurrentUserConnectionsResult;
    return { success: true, data };
}