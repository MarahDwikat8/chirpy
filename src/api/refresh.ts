import type { Request, Response } from "express";

import { getBearerToken, makeJWT } from "../auth.js";
import { config } from "../config.js";
import { revokeRefreshToken, userForRefreshToken } from "../db/queries/refresh.js";
import { UnauthorizedError } from "./errors.js";

export async function handlerRefresh(req: Request, res: Response) {
    const refreshToken = getBearerToken(req);

    const result = await userForRefreshToken(refreshToken);
    if (!result) {
        throw new UnauthorizedError("Invalid refresh token");
    }

    const accessToken = makeJWT(
        result.user.id,
        config.jwt.defaultDuration,
        config.jwt.secret,
    );

    res.status(200).json({ token: accessToken });
}

export async function handlerRevoke(req: Request, res: Response) {
    const refreshToken = getBearerToken(req);
    await revokeRefreshToken(refreshToken);
    res.status(204).send();
}