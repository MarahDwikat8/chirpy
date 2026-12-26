import type { Request, Response } from "express";

import { checkPasswordHash, makeJWT } from "../auth.js";
import { getUserByEmail } from "../db/queries/users.js";
import { UserResponse } from "./users.js";
import { UnauthorizedError } from "./errors.js";
import { config } from "../config.js";

export async function handlerLogin(req: Request, res: Response) {
    type LoginResponse = UserResponse & {
        token: string;
    };


    type parameters = {
        email: string;
        password: string;
        expiresInSeconds?: number;

    }
    const params: parameters = req.body;
    if (!params?.email || !params?.password) {
        throw new UnauthorizedError("incorrect email or password");
    }
    const user = await getUserByEmail(params.email);
    if (!user) {
        throw new UnauthorizedError("incorrect email or password");

    }
    const matching = await checkPasswordHash(params.password, user.hashedPassword)
    if (!matching) {
        throw new UnauthorizedError("incorrect email or password");
    }

    let duration = config.jwt.defaultDuration;
    if (params.expiresInSeconds && params.expiresInSeconds < duration) {
        duration = params.expiresInSeconds;
    }
    const token = makeJWT(user.id, duration, config.jwt.secret);

    res.status(200).json({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        token: token,
    } satisfies LoginResponse);

}