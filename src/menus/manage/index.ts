import { authorizedMembersMenu } from "./members/authorized.js";
import { moveMemberMenu } from "./members/move.js";

export const manageMenus = {
    members: {
        authorized: authorizedMembersMenu,
        move: moveMemberMenu,
    }
};
