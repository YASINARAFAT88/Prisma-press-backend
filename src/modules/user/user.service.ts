import config from "../../config"
import { prisma } from "../../lib/prisma"
import bcrypt from "bcrypt";
import type { RegisterUserPayLoad } from "./user.interface";


const registerUserIntoDb = async(payload: RegisterUserPayLoad)=>{
    const {name, email, password, profilePhoto} = payload
     const isUserExist = await prisma.user.findUnique({
        where : {
            email
        }
    })

    if(isUserExist){
        throw new Error("This user Already Exists")
    }

    const hashedPassword = await bcrypt.hash(password, 
        Number(config.bcrypt_salt_rounds))

   const createdUser = await prisma.user.create({
    data : {
        name,
        email,
        password : hashedPassword,
        profile : {
            create:{
                profilePhoto
            }
        }
    }
   })
   
//    await prisma.profile.create({
//     data : {
//         userId : createdUser.id,
//         profilePhoto
//     }
//    })

   const user = await prisma.user.findUnique({
    where : {
        id : createdUser.id,
        email : createdUser.email || email
    },
    omit: {
        password: true
    },
    include: {
        profile: true
    }
   })
   return user
}

const getMyProfileFromDb = async(userId: string)=>{
    const user = await prisma.user.findUniqueOrThrow({
        where : {id: userId},
        omit: {
            password: true
        },
        include:{
            profile: true
        }
    })
    return user
}

const updateMyProfileInDb = async(userId: string, payLoad: any)=>{
    const {name, email, profilePhoto, bio} = payLoad;

    const updatedUser = await prisma.user.update({
        where: {id: userId},

        data: {
            name,
            email,
            profile: {
                update:{
                    profilePhoto,
                    bio
                }
            }
        },
        omit: {
            password: true
        },
        include: {
            profile: true
        }
    })
    return updatedUser
}

export const userService = {
    registerUserIntoDb,
    getMyProfileFromDb,
    updateMyProfileInDb
}