import type { Request, Response } from "express";

import { BadRequestError } from "./errors.js";
import { createChirp, getChirps } from "../db/queries/chirps.js";

export async function handlerChirpsCreate(req: Request, res: Response) {
  type parameters = {
    body: string;
    userId: string;
  };
  const params : parameters = req.body;
  
  if (typeof params?.body !== "string" || typeof params?.userId !== "string") {
    throw new BadRequestError("Missing required fields");
  }
  const cleaned = validateChirp(params.body);
  const chirp= await createChirp({body:cleaned,userId:params.userId})
    res.status(201).json(chirp);

}
export async function handlerChirpsRetrieve(req:Request,res:Response){
const chirps = await getChirps();
    res.status(200).json(chirps);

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

   const finalBody= words .map((item)=>{
    const bool=badWords.includes(item.toLowerCase())
    if(bool){
        return "****";
    }
    return item;
  })
  return finalBody.join(" ");
}