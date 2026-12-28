import type { Request, Response } from "express";

import { createChirp, getChirp, getChirps, deleteChirp } from "../db/queries/chirps.js";
import { BadRequestError, NotFoundError, ForbiddenError } from "./errors.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";

export async function handlerChirpsCreate(req: Request, res: Response) {
  type parameters = {
    body: string;
  };

  const token = getBearerToken(req);
  const userId = validateJWT(token, config.jwt.secret);

  const params: parameters = req.body;

  if (typeof params?.body !== "string") {
    throw new BadRequestError("Missing required fields");
  }

  const cleaned = validateChirp(params.body);
  const chirp = await createChirp({ body: cleaned, userId: userId });

  res.status(201).json(chirp);
}
export async function handlerChirpsRetrieve(req: Request, res: Response) {
  let authorId = "";
  const authorIdQuery = req.query.authorId;
  if (typeof authorIdQuery === "string") {
    authorId = authorIdQuery;
  }
  let sortDirection = "asc";
  const sortQuery = req.query.sort;
  if (sortDirection == "desc") {
    sortDirection = "desc";
  }

  const chirps = await getChirps(authorId);
  chirps.sort((a, b) =>
    sortDirection === "asc"
      ? a.createdAt.getTime() - b.createdAt.getTime()
      : b.createdAt.getTime() - a.createdAt.getTime(),
  );
  res.status(200).json(chirps);
}


export async function handlerChirpsGet(req: Request, res: Response) {
  const chirpId = req.params.chirpId as string;

  const chirp = await getChirp(chirpId);
  if (!chirp) {
    throw new NotFoundError(`Chirp with chirpId: ${chirpId} not found`);
  }

  res.status(200).json(chirp);
}
export async function handlerChirpsDelete(req: Request, res: Response) {
  const token = getBearerToken(req);
  const userId = validateJWT(token, config.jwt.secret);

  const chirpId = req.params.chirpId as string;

  const chirp = await getChirp(chirpId);
  if (!chirp) {
    throw new NotFoundError(`Chirp with chirpId: ${chirpId} not found`);
  }

  if (chirp.userId !== userId) {
    throw new ForbiddenError("You can't delete this chirp");
  }

  await deleteChirp(chirpId);
  res.status(204).send();
}





function validateChirp(body: string) {
  const maxChirpLength = 140;
  if (body.length > maxChirpLength) {
    throw new BadRequestError(
      `Chirp is too long. Max length is ${maxChirpLength}`,
    );
  }

  return getCleanedBody(body);
}

function getCleanedBody(body: string) {
  const badWords = ["kerfuffle", "sharbert", "fornax"];
  const words = body.split(" ");

  const finalBody = words.map((item) => {
    if (badWords.includes(item.toLowerCase())) {
      return "****";
    }
    return item;
  });

  return finalBody.join(" ");
}