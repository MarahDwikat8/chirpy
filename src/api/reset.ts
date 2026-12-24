import type { Request, Response } from "express";
import { config } from "../config.js";


export const handlerReset =(_:Request,res:Response)=> {
config.fileServerHits=0;
res.write("Hits reset 0");
res.end();
}