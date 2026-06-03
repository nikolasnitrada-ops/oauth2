import { FetchResult } from "#settings";
import { RESTPostOAuth2AccessTokenResult } from "discord.js";
import { RouteBases } from "discord-api-types/v10";
import { getAuthorizationRedirectURI } from "./authorize.js";

type TokenExchanceResult = FetchResult<RESTPostOAuth2AccessTokenResult>;

export  async function userAcessToken(code: string): Promise<TokenExchanceResult>
export  async function userAcessToken(refreshToken: string, refresh: true): Promise<TokenExchanceResult>
export  async function userAcessToken(argA: string, refresh: boolean = false): Promise<TokenExchanceResult>{
    
    const clientInfo = {
        client_id: process.env.CLIENT_ID!,
        client_secret: process.env.CLIENT_SECRET!,
    }

    const body: Record<string, string> = refresh
    ? {
        ...clientInfo,
        grant_type: "refresh_token",
        refresh_token: argA,
    }
    : {
        ...clientInfo,
        code: argA,
        grant_type: "authorization_code",
        redirect_uri: getAuthorizationRedirectURI()
    };

    const response = await fetch(`${RouteBases.api}/oauth2/token`, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams(body).toString()
    });

    const data = await response.json() as RESTPostOAuth2AccessTokenResult;
    if (!response.ok){
        return { 
            success: false, 
            status: response.status, 
            error: response.statusText
         };
    };

    return { success: true, data };

}
