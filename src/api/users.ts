import type { Request, Response } from "express";
import {hashPassword} from  "../auth.js"
import { createUser } from "../db/queries/users.js";
import {NewUser} from "../db/schema.js"
import { BadRequestError } from "./errors.js";

export type UserResponse = Omit<NewUser,"hashedPassword">;//احذف الهاش لما ترد 
export async function handlerUsersCreate(req :Request,res:Response){
    type parameters={
        email:string;
        password:string;
    }

    const params :parameters = req.body;

    if(!params?.email || !params?.password){

    throw new BadRequestError("Missing required fields");

    }
    const hashedPassword =await hashPassword(params.password);

    const user = await createUser({
      email:params.email,
      hashedPassword,
    })

    if(!user){
         throw new BadRequestError("Could not create user");
    }
   
  res.status(201).json({
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  } satisfies UserResponse);
}