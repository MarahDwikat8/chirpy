import { describe, it, expect, beforeAll } from "vitest";
import type { Request } from "express";
import {
  checkPasswordHash,
  extractBearerToken,
  getAPIKey,
  hashPassword,
  makeJWT,
  validateJWT,
} from "./auth.js";
import { BadRequestError, UnauthorizedError } from "./api/errors.js";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result = await checkPasswordHash(password1, hash1);
    expect(result).toBe(true);
  });

  it("should return false for an incorrect password", async () => {
    const result = await checkPasswordHash("wrongPassword", hash1);
    expect(result).toBe(false);
  });

  it("should return false when the password belongs to another hash", async () => {
    const result = await checkPasswordHash(password1, hash2);
    expect(result).toBe(false);
  });

  it("should return false for an empty password", async () => {
    const result = await checkPasswordHash("", hash1);
    expect(result).toBe(false);
  });
});

describe("JWT", () => {
  const secret = "secret";
  const wrongSecret = "wrong_secret";
  const userID = "some-unique-user-id";
  let validToken: string;

  beforeAll(() => {
    validToken = makeJWT(userID, 3600, secret);
  });

  it("should validate a valid token", () => {
    const result = validateJWT(validToken, secret);
    expect(result).toBe(userID);
  });

  it("should throw an error for an invalid token string", () => {
    expect(() => validateJWT("invalid.token.string", secret)).toThrow(
      UnauthorizedError,
    );
  });

  it("should throw an error when the token is signed with a wrong secret", () => {
    expect(() => validateJWT(validToken, wrongSecret)).toThrow(
      UnauthorizedError,
    );
  });

  it("should throw an error for an expired token", () => {
    const expiredToken = makeJWT(userID, -1, secret);
    expect(() => validateJWT(expiredToken, secret)).toThrow(UnauthorizedError);
  });
});

describe("extractBearerToken", () => {
  it("should return the token from a valid header", () => {
    expect(extractBearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
  });

  it("should ignore extra spaces around the token", () => {
    expect(extractBearerToken("  Bearer    abc.def.ghi  ")).toBe("abc.def.ghi");
  });

  it("should throw when the header is missing", () => {
    expect(() => extractBearerToken(undefined)).toThrow(BadRequestError);
  });

  it("should throw when the header is empty", () => {
    expect(() => extractBearerToken("")).toThrow(BadRequestError);
  });

  it("should throw when the scheme is not Bearer", () => {
    expect(() => extractBearerToken("Basic abc.def.ghi")).toThrow(BadRequestError);
  });

  it("should throw when the token is missing", () => {
    expect(() => extractBearerToken("Bearer")).toThrow(BadRequestError);
    expect(() => extractBearerToken("Bearer    ")).toThrow(BadRequestError);
  });

  it("should throw when there is more than one token", () => {
    expect(() => extractBearerToken("Bearer abc def")).toThrow(BadRequestError);
  });
});

describe("getAPIKey", () => {
  function fakeRequest(header?: string): Request {
    return {
      get: (name: string) => (name === "Authorization" ? header : undefined),
    } as Request;
  }

  it("should return the key from a valid header", () => {
    expect(getAPIKey(fakeRequest("ApiKey abc123"))).toBe("abc123");
  });

  it("should ignore extra spaces", () => {
    expect(getAPIKey(fakeRequest("  ApiKey    abc123  "))).toBe("abc123");
  });

  it("should throw when the header is missing", () => {
    expect(() => getAPIKey(fakeRequest())).toThrow(UnauthorizedError);
  });

  it("should throw when the scheme is Bearer", () => {
    expect(() => getAPIKey(fakeRequest("Bearer abc123"))).toThrow(UnauthorizedError);
  });

  it("should throw when the key is missing", () => {
    expect(() => getAPIKey(fakeRequest("ApiKey"))).toThrow(UnauthorizedError);
  });
});