import mongoose, { InferSchemaType, model } from "mongoose";
import { guildSchema } from "./schemas/guild.js";
import { memberSchema } from "./schemas/member.js";
import { UserSchema } from "./schemas/user.js";
import { log } from "#settings";
import chalk from "chalk";

try {
   await mongoose.connect(process.env.MONGO_URI, { dbName: "database" });
   log.success(chalk.green("MongoDB connected"));
} catch(err){
   log.error(err);
   process.exit(1);
}

export const db = {
   guilds: model("guild", guildSchema, "guilds"),
   members: model("member", memberSchema, "members"),
   users: model("user", UserSchema, "users"),
};

export type GuildSchema = InferSchemaType<typeof guildSchema>;
export type MemberSchema = InferSchemaType<typeof memberSchema>;
export type UserSchemaType = InferSchemaType<typeof UserSchema>;

export * from "./schemas/user.js";
export * from "./schemas/guild.js";
export * from "./schemas/member.js";