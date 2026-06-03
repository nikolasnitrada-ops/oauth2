import { createAuthorizationURL } from "./discord/users/authorize.js";
import { getAuthorizationRedirectURI } from "./discord/users/authorize.js";
import { fetchUserInfo } from "./discord/users/info.js";
import { userAcessToken } from "./discord/users/token.js";
import { fetchUserConnections } from "./discord/users/connections.js";

export const API = {
    discord: {
        users: {
            fetchConnections: fetchUserConnections,
            fetchInfo: fetchUserInfo,
            tokenExchange: userAcessToken,
            createAuthorizationURL,
            getAuthorizationRedirectURI,
        }
    }
}
