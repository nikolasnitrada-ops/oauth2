import { API } from "#functions";
import { t } from "../utils.js";
import { RESTPostOAuth2AccessTokenResult } from "discord.js";
import { HydratedDocument, Model, Schema } from "mongoose";


export interface UserSchema {
    id: string;
    auth?: {
        token?: {
            acess: string;
            refresh: string;
            type: string;
            espiresAt: Date;
        }
    }
}

export type HydratedUserDocument = HydratedDocument<UserSchema, UserMethods>;

type DocumentReturn = Promise<HydratedUserDocument> | HydratedUserDocument;

interface UserStatics {
    get(id: string): DocumentReturn;
}

interface UserMethods {
    setAuth(tokenData: RESTPostOAuth2AccessTokenResult): DocumentReturn;
    getAcessToken(refresh?: boolean): Promise<string | null>;
}

type UserModel = Model<UserSchema, {}, UserMethods>;

export const UserSchema = new Schema<UserSchema, UserModel, UserMethods, {}, {}, UserStatics>(
    {
        id: t.string,
        auth: {
            token: new Schema({
                acess: t.string,
                refresh: t.string,
                type: t.string,
                espiresAt: t.date
            }, { _id: false })
        }
    },
    {
        statics: {
            async get(id){
                const document = await this.findOne({ id }) ?? this.create({ id });
                return document as DocumentReturn;
            }
        },
        methods: {
            async setAuth(tokenData) {
                const expiresAt = new Date();
                expiresAt.setSeconds(
                    expiresAt.getSeconds() + tokenData.expires_in
                );

                return await this.$set("auth.token", {
                    acess: tokenData.access_token,
                    refresh: tokenData.refresh_token,
                    type: tokenData.token_type,
                    espiresAt: expiresAt,
                }).save();
            },
            async getAcessToken(refresh) {
                if (!this.auth?.token) return null;
                if (refresh){
                    const result = await API.discord.users.tokenExchange(this.auth.token.refresh, true);
                    if (!result.success) return null;
                    await this.setAuth(result.data);
                    return this.getAcessToken(); 
                }

                return this.auth.token.acess;
            },
        }
    }
)