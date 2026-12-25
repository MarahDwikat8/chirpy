import {type Request,type Response,type NextFunction} from "express"
import { config } from "../config.js";
import { BadRequestError, ForbiddenError, NotFoundErro, UnauthorizedError } from "./errors.js";

export function middlewareLogResponse (req: Request,res:Response,next:NextFunction){

res.on("finish",()=>{
  const statusCode = res.statusCode ;

  if(statusCode>=300){
    console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${statusCode}`)
  }
 
}
)

next();


}

export function middlewareMetricsInc(
  req: Request,
  res: Response,
  next: NextFunction,
) {
 config.api.fileServerHits++;
 next()
}

export function middlewareError(
  err:Error,
  _: Request,
  res: Response,
  __: NextFunction,
) {
  let statusCode = 500;
  let message = "Something went wrong on our end";


if (err instanceof BadRequestError) {
    res.status(400).json({ error: err.message });
  } 
  else if(err instanceof UnauthorizedError){
    res.status(401).json({ error: "Something went wrong on our end" });
  }
  else if(err instanceof ForbiddenError){
    res.status(403).json({ error: "Something went wrong on our end" });
  }
  else if(err instanceof NotFoundErro){
    res.status(404).json({ error: "Something went wrong on our end" });
  }
    if (statusCode >= 500) {
    console.log(err.message);
  }
  res.status(statusCode).json({error:message});
}


