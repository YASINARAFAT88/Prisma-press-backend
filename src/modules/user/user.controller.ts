import config from "../../config";
import { prisma } from "../../lib/prisma";
import httpStatus from "http-status";
import { request, type NextFunction, type Request, type RequestHandler, type Response } from "express";
import { userService } from "./user.service";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";



const registerUser = catchAsync( async(req : Request, res : Response,
    next: NextFunction)=>{
        const payLoad = req.body;
        const user = await userService.registerUserIntoDb(payLoad)

    sendResponse(res, {
        success : true,
        statusCode : httpStatus.CREATED,
        message : "User Regesterd Succesfully",
        data : {user}
    })

    })

const getMyProfile = catchAsync( async(req : Request, res: Response, 
next: NextFunction)=>{

    const profile = await userService.getMyProfileFromDb(
        req.user?.id as string
    )
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "User Profile Fached Successfully",
        data: profile
    })
})

const updateMyProfile = catchAsync(async(req : Request, res: Response,
    next: NextFunction)=>{
        const userId = req.user?.id as string;
        const payLoad = req.body;
        const updatedProfile = await userService.
        updateMyProfileInDb(userId, payLoad)
        sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "User Profile Updated Successfully",
        data: {updatedProfile}
    })

        next();
})

export const userController = {
    registerUser,
    getMyProfile,
    updateMyProfile
}