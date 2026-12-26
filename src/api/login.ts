import type { Request, Response } from "express";

import { checkPasswordHash } from "../auth.js";
import { getUserByEmail } from "../db/queries/users.js";
import { UserResponse } from "./users.js";
import { UnauthorizedError } from "./errors.js";

export async function handlerLogin(req:Request,res:Response){
    type parameters ={
        email:string;
        password:string;
    }
    const params:parameters = req.body;
    if(!params?.email||!params?.password){
        throw new UnauthorizedError("incorrect email or password");
    }
    const user=await getUserByEmail(params.email);
    if(!user){
            throw new UnauthorizedError("incorrect email or password");

    }
    const matching= await checkPasswordHash(params.password,user.hashedPassword)
    if (!matching) {
    throw new UnauthorizedError("incorrect email or password");
  }
   res.status(200).json({
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  } satisfies UserResponse);

}