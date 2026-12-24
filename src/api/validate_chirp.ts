
import type { Request, Response } from "express";
import { BadRequestError } from "./errors.js";

export const handlerChirpsValidate = async (req: Request, res: Response) => {
  type parameters = {
    body: string;
  };

  const params: parameters = req.body;

  if (typeof params?.body !== "string") {
    respondWithError(res, 400, "Invalid request body");
    return;
  }

  if (params.body.length > 140) {
     throw new BadRequestError("Chirp is too long. Max length is 140");
  }

  const badWords = ["kerfuffle", "sharbert", "fornax"];
  const bodySplit=params.body.split(" ");
  const finalBody= bodySplit.map((item)=>{
    const bool=badWords.includes(item.toLowerCase())
    if(bool){
        return "****";
    }
    return item;
  })
 const finalString= finalBody.join(" ");

 const resObject = {
    cleanedBody: finalString
 }

  respondWithJSON(res,200, resObject)
  

//   respondWithJSON(res, 200, { valid: true });
};

function respondWithError(res: Response, code: number, message: string) {
  respondWithJSON(res, code, { error: message });
}

function respondWithJSON(res: Response, code: number, payload: any) {
  res.header("Content-Type", "application/json");
  res.status(code).send(JSON.stringify(payload));
}