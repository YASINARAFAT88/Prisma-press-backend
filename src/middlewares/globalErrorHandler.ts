import type { NextFunction, Request, Response } from "express"
import httpStatus from "http-status";
import { Prisma } from "../../prisma/generated/prisma/client";
export const globalErrorHandler = (err : any, req: Request, res: Response, next: NextFunction)=>{
    console.log("Error :", err);

     let statusCode;
     let errorMessage = err.message
     let errorName = err.name || "INTERNAL SERVER ERROR"

    if(err instanceof Prisma.PrismaClientValidationError){
        statusCode = httpStatus["400_NAME"];
        errorMessage = "You Have Provided Incorrect Field"
    }else if(err instanceof Prisma.PrismaClientKnownRequestError){
        if(err.code === "P2002"){
            statusCode = httpStatus.BAD_REQUEST,
            errorMessage = "Duplicate Key Error"
        }else if(err.code === "P2003"){
            statusCode = httpStatus.BAD_REQUEST,
            errorMessage = "Foraign Key Constrain Field"
        }
    }

    
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            success : false,
            statusCode : statusCode,
            name : errorName,
            message: errorMessage,
            error: err.stack
        })
}