import { response, Router, type NextFunction, type Request, type Response } from "express";
import { prisma } from "../../lib/prisma";
import { userController } from "./user.controller";
import { jwtUtils } from "../../utils/jwt";
import config from "../../config";
import { Role } from "../../../prisma/generated/prisma/enums";
import  httpStatus  from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import type { JwtPayload } from "jsonwebtoken";
import { auth } from "../../middlewares/auth";

const router = Router()


router.post('/register', userController.registerUser)

router.get('/me', 
    
auth(Role.ADMIN, Role.AUTHOR, Role.USER),

userController.getMyProfile)

router.put("/my-profile", auth(Role.ADMIN, Role.AUTHOR, Role.USER),
userController.updateMyProfile
)

export const userRoutes = router