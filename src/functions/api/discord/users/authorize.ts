import { OAuth2Scopes } from "discord.js";

export function getServerBaseURL(){
    if (process.env.SERVER_BASE_URL) return process.env.SERVER_BASE_URL;
    if (process.env.RAILWAY_PUBLIC_DOMAIN) return `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`;

    throw new Error("SERVER_BASE_URL or RAILWAY_PUBLIC_DOMAIN is required");
}

export function getAuthorizationRedirectURI(){
    const serverBaseURL = getServerBaseURL();
    const redirectURI = process.env.AUTH_SITE_URL ?? `${serverBaseURL}/auth/redirect`;
    const url = new URL(redirectURI);

    if (process.env.AUTH_SITE_URL) {
        url.searchParams.set("api", serverBaseURL);
    }

    return url.toString();
}

export function createAuthorizationURL(...scopes: OAuth2Scopes[]){
    const url = new URL("https://discord.com/oauth2/authorize");

    if (!scopes.includes(OAuth2Scopes.Identify)){
        scopes.push(OAuth2Scopes.Identify);
    }

    url.search = new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        redirect_uri: getAuthorizationRedirectURI(),
        response_type: "code",
        scope: scopes.flat().join(" ")
    }).toString();

    return url.toString();
}
