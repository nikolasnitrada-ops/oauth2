import { authPanelMenu } from "./auth/panel.js";
import { authStartMenu } from "./auth/start.js";
import { botMenus } from "./bot/index.js";
import { manageMenus } from "./manage/index.js";
import { userConnectionsMenu } from "./users/connetions.js";

export const menus = {
    auth: {
        panel: authPanelMenu,
        start: authStartMenu,
    },
    bot: botMenus,
    users: {
        connections: userConnectionsMenu,
    },
    manage: manageMenus,
};
