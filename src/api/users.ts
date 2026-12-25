import type { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";
import { BadRequestError } from "./errors.js";


export async function handlerUsersCreate(req :Request,res:Response){
    type parameters={
        email:string;
    }

    const params :parameters = req.body;

    if(typeof params?.email !=="string" || params.email===""){

    throw new BadRequestError("Missing required fields");

    }

    const user = await createUser({email:params.email})

    if(!user){
         throw new BadRequestError("Could not create user");
    }
   
  res.status(201).json({
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
}