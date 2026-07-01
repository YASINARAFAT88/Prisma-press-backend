import type { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { postService } from "./post.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";

const createPost = catchAsync(async(req: Request, res: Response,
    next: NextFunction
)=>{
    const id = req.user?.id
    const payLoad = req.body
    const result = await postService.createPost(payLoad, id as string)

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "Post Create SuccessFully",
        data: result
    })
})

const getAllPosts = catchAsync(async(req: Request, res: Response,
    next: NextFunction
)=>{
    const query = req.query;
    const result  = await postService.getAllPosts(query)

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Post Retrived SuccessFully",
        data: result
    })
})

const getPostById = catchAsync(async(req: Request, res: Response,
    next: NextFunction
)=>{
    const postId = req.params.postId;
    if(!postId){
        throw new Error("Post Id Requird In Params")
    }
    const result = await postService.getPostById(postId as string)

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Post Retrived SuccessFully",
        data: result
    })
})

const updatePost = catchAsync(async(req: Request, res: Response,
    next: NextFunction
)=>{
    const authorId = req.user?.id;
    const isAdmin = req.user?.role === "ADMIN";

    const postId = req.params.postId;
    if(!postId){
        throw new Error("Post Id Requird In Params")
    }
    const payLoad = req.body; 

    const result = await postService.updatePost(postId as string,
        payLoad, authorId as string, isAdmin
    )

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Post Updated SuccessFully",
        data: result
    })
})

const deletePost = catchAsync(async(req: Request, res: Response,
    next: NextFunction
)=>{
    const authorId = req.user?.id;
    const isAdmin = req.user?.role === "ADMIN";

    const postId = req.params.postId;
    if(!postId){
        throw new Error("Post Id Requird In Params")
    }

    await postService.deletePost(postId as string,
         authorId as string, isAdmin
    )

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Post Deleted SuccessFully",
        data: null
    })
})

const getPostsStats = catchAsync(async(req: Request, res: Response,
    next: NextFunction
)=>{
    const result = await postService.getPostsStats()

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Post Stats Retrived SuccessFully",
        data: result
    })
})

const getMyPosts = catchAsync(async(req: Request, res: Response,
    next: NextFunction
)=>{
    const authorId = req.user?.id

    const result = await postService.getMyPosts(authorId as string)

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "My Post Retrived SuccessFully",
        data: result
    })
})

export const postController = {
    createPost,
    getAllPosts,
    getPostById,
    updatePost,
    deletePost,
    getPostsStats,
    getMyPosts
}