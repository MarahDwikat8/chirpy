import type { Request, Response } from "express";



export const handlerChirpsValidate =(req:Request,res:Response)=> {
 let body ="";

 req.on("data",(chunk)=>{
    body+=chunk;
 })

 req.on("end",()=>{
    let params;
   try {
    params=JSON.parse(body);
    
   } catch (error) {
    respondWithError(res, 400, "Invalid JSON");
    return;
   }

   if(typeof params?.body !== "string"){
    respondWithError(res,400,"Invalid request body");
    return;
   }
    if(params?.body.length >140 ){
    respondWithError(res,400,"Chirp is too long");
    return;
    }
    respondWithJSON(res,200,{valid: true})

 })

}
function respondWithError(res: Response, code: number, message: string) {
  respondWithJSON(res, code, { error: message });
}

function respondWithJSON(res: Response, code: number, payload: any) {
  res.header("Content-Type", "application/json");
  res.status(code).send(JSON.stringify(payload));
}