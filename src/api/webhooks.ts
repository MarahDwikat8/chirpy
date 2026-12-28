import type { Request, Response } from "express";

import { upgradeChirpyRed } from "../db/queries/users.js";
import { NotFoundError, UnauthorizedError } from "./errors.js"; import { getAPIKey } from "../auth.js";
import { config } from "../config.js";

export async function handlerWebhook(req: Request, res: Response) {
    type parameters = {
        event: string;
        data: {
            userId: string;
        };
    };

    const apiKey = getAPIKey(req);
    if (apiKey !== config.api.polkaKey) {
        throw new UnauthorizedError("Invalid API key");
    }

    const params: parameters = req.body;

    if (params.event !== "user.upgraded") {
        res.status(204).send();
        return;
    }

    const user = await upgradeChirpyRed(params.data.userId);
    if (!user) {
        throw new NotFoundError("User not found");
    }

    res.status(204).send();
}