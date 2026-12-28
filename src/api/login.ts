import type { Request, Response } from "express";
import { saveRefreshToken } from "../db/queries/refresh.js";
import { checkPasswordHash, makeJWT, makeRefreshToken } from "../auth.js";
import { getUserByEmail } from "../db/queries/users.js";
import { UserResponse } from "./users.js";
import { UnauthorizedError } from "./errors.js";
import { config } from "../config.js";

export async function handlerLogin(req: Request, res: Response) {
    type LoginResponse = UserResponse & {
        token: string;
        refreshToken: string;

    };


    type parameters = {
        email: string;
        password: string;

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

    const accessToken = makeJWT(user.id, config.jwt.defaultDuration, config.jwt.secret);

    const refreshToken = makeRefreshToken();
    const sixtyDays = 60 * 24 * 60 * 60 * 1000;
    await saveRefreshToken({
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + sixtyDays),
        revokedAt: null,
    });

    res.status(200).json({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        token: accessToken,
        refreshToken: refreshToken,
        isChirpyRed: user.isChirpyRed,

    } satisfies LoginResponse);

}