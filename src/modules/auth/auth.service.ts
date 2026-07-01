import config from "../../config";
import { prisma } from "../../lib/prisma";
import { jwtUtils } from "../../utils/jwt";
import type { ILoginUser } from "./auth.interface"
import bcrypt from "bcrypt";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";

const loginUser = async (payLoad : ILoginUser)=>{
    const {email, password} = payLoad;

    const user = await prisma.user.findFirstOrThrow({
        where: {email}
    })

    if(user.activeStatus === "BLOCKED"){
            throw new Error("Your Account Has Been Blocked")
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password)
    if(!isPasswordMatched){
        throw new Error("Password is Incorrect")
    }

    const jwtPayLoad = {
        id : user.id,
        name : user.name,
        email : user.email,
        role : user.role
    }

    const accessToken = jwtUtils.createToken(
        jwtPayLoad, 
        config.jwt_access_secret,
        config.jwt_access_expires_in as SignOptions
)
    const refreshToken = jwtUtils.createToken(
        jwtPayLoad, 
        config.jwt_refresh_secret,
        config.jwt_refresh_expires_in as SignOptions
)

//     const refreshToken = jwt.sign(
//         jwtPayLoad, 
//         config.jwt_refresh_secret,
//         {
//             "expiresIn" : config.jwt_refresh_expires_in
//         }as SignOptions
// )

    return {
        accessToken, 
        refreshToken
    };
}

const refreshToken = async(refreshToken: string)=>{
    const verifiedRefreshToken = jwtUtils.verifyToken(refreshToken,
        config.jwt_refresh_secret
    )

    if(!verifiedRefreshToken.success){
        throw new Error(verifiedRefreshToken.error)
    }

    const {id} = verifiedRefreshToken.data as JwtPayload;

    const user = await prisma.user.findUniqueOrThrow({
        where : {
            id
        }
    })

    if(user.activeStatus === "BLOCKED"){
        throw new Error("User is Blocked")
    }

    const jwtPayLoad = {
        id,
        name : user.name,
        email : user.email,
        role : user.role
    }

    const accessToken = jwtUtils.createToken(
        jwtPayLoad,
        config.jwt_access_secret,
        config.jwt_access_expires_in as SignOptions
    )
    return {accessToken}
}

export const authService = {
    loginUser,
    refreshToken
}