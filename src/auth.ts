import argon2 from "argon2";
import jwt from "jsonwebtoken"
import type { JwtPayload } from "jsonwebtoken";
import { BadRequestError, UnauthorizedError } from "./api/errors.js";
import type { Request } from "express";
import crypto from "node:crypto";

const TOKEN_ISSUER = "chirpy";
type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
  if (!password) return false;

  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}
export function makeJWT(userID: string, expiresIn: number, secret: string): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + expiresIn;

  const token = jwt.sign(
    {
      iss: TOKEN_ISSUER,
      sub: userID,
      iat: issuedAt,
      exp: expiresAt,
    } satisfies payload,
    secret,
    { algorithm: "HS256" },
  );

  return token;
}

export function validateJWT(tokenString: string, secret: string): string {
  let decoded: payload;
  try {
    decoded = jwt.verify(tokenString, secret) as JwtPayload;

  } catch (e) {
    throw new UnauthorizedError("Invalid token");
  }
  if (decoded.iss !== TOKEN_ISSUER) {
    throw new UnauthorizedError("Invalid issuer");
  }
  if (!decoded.sub) {
    throw new UnauthorizedError("No user ID in token");
  }
  return decoded.sub;

}


export function extractBearerToken(authorization: string | undefined): string {
  if (!authorization) {
    throw new BadRequestError("Malformed authorization header");
  }

  const [scheme, token, ...rest] = authorization.trim().split(/\s+/);

  if (scheme !== "Bearer" || !token || rest.length > 0) {
    throw new BadRequestError("Malformed authorization header");
  }

  return token;
}

export function getBearerToken(req: Request): string {
  const authHeader = req.get("Authorization");
  if (!authHeader) {
    throw new UnauthorizedError("Missing authorization header");
  }

  try {
    return extractBearerToken(authHeader);
  } catch {
    throw new UnauthorizedError("Malformed authorization header");
  }
}


export function makeRefreshToken(): string {
  return crypto.randomBytes(32).toString("hex");
}


export function getAPIKey(req: Request): string {
  const authHeader = req.get("Authorization");
  if (!authHeader) {
    throw new UnauthorizedError("Missing authorization header");
  }

  const [scheme, key, ...rest] = authHeader.trim().split(/\s+/);

  if (scheme !== "ApiKey" || !key || rest.length > 0) {
    throw new UnauthorizedError("Malformed authorization header");
  }

  return key;
}