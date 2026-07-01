import type { NextFunction, Request, Response } from "express";
import type { Role } from "../../prisma/generated/prisma/enums";
import { catchAsync } from "../utils/catchAsync";
import { jwtUtils } from "../utils/jwt";
import config from "../config";
import type { JwtPayload } from "jsonwebtoken";
import { prisma } from "../lib/prisma";

declare global {
    namespace Express {
        interface Request {
            user?:{
                email : string;
                name : string;
                id : string;
                role : Role;
            }
        }
    }
}


export const auth = (...requiredRoles:  Role[])=>{
    return catchAsync(async(req: Request, res: Response, 
        next: NextFunction)=>{
            const token = req.cookies.accessToken ?
            req.cookies.accessToken 
            :
            req.headers.authorization?.startsWith("Bearer ") ? 
            req.headers.authorization?.split(" ")[1] :
            req.headers.authorization;

            if(!token){
                throw new Error(
                    "You are not Logged In, PleaseLogIn For This Resource"
                )
            }
            const verifiedToken = jwtUtils.verifyToken(token, 
            config.jwt_access_secret)

        if(!verifiedToken.success){
            throw new Error(verifiedToken.error)
        }
        const {name, email, id, role} = verifiedToken.data as JwtPayload;
        
        if(requiredRoles.length && !requiredRoles.includes(role)){
            throw new Error("Forbidden, You don't have permission")
        }

        const user = await prisma.user.findUnique({
            where: {
                id,
                email,
                name,
                role
            }
        })

        if(!user){
            throw new Error("User Not Found")
        }
        if(user.activeStatus === "BLOCKED"){
            throw new Error("Your Account Has Been Blocked")
        }
        req.user = {
            email,
            name,
            id,
            role
        }
        next()
    })
}