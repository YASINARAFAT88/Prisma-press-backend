import { promises } from "dns"
import { CommentStatus, PostStatus } from "../../../prisma/generated/prisma/enums"
import { prisma } from "../../lib/prisma"
import type { ICreatePostPayLoad, IPostQuery, IUpdatePostPayLoad } from "./post.interface"
import type { PostWhereInput } from "../../../prisma/generated/prisma/models"
import { title } from "process"

const createPost = async(payLoad: ICreatePostPayLoad, userId : string)=>{
    const result = await prisma.post.create({
        data:{
            ...payLoad,
            authorId: userId
        }
    })
    return result
}

const getAllPosts = async(query: IPostQuery)=>{
    const limit = query.limit ? Number(query.limit) : 10
    const page = query.page ? Number(query.page) : 1
    const skip = (page - 1) * limit

    const sortBy = query.sortBy ? query.sortBy : "createdAt";
    const sortOrder = query.sortOrder ? query.sortOrder : "desc";

    const tags = query.tags ? JSON.parse(query.tags as string) : null;
    const tagsArray = Array.isArray(tags) ? tags : []
    const andConditions : PostWhereInput[] = []

    if(query.searchTerm){
        andConditions.push({
            OR:[
                    {
                        title:{
                            contains: query.searchTerm,
                            mode: "insensitive"
                        },
                        content:{
                            contains: query.searchTerm,
                            mode: "insensitive"
                         }
                    }
            ]
        })
    }
    if(query.title){
        andConditions.push({
            title: query.title
        })
    }
    if(query.content){
        andConditions.push({
            content: query.content
        })
    }
    if(query.authorId){
        andConditions.push({
            authorId: query.authorId
        })
    }
    if(query.isFeatured){
        andConditions.push({
           isFeatured : Boolean(query.isFeatured)
        })
    }
    if(query.tags){
        andConditions.push({
            tags : {
                hasSome: tagsArray
            }
        })
    }
    if(query.status){
        andConditions.push({
            status: query.status
        })
    }
    const posts = await prisma.post.findMany(
        {
            // where:{
            //     title: "My fourth Post User 8",
            //     content: "ronaldo"
            // },
            // where:{
            //     AND:[
            //         {
            //             title: "My fourth Post User 8"
            //         },
            //         {
            //             content: "Ronaldo"
            //         },
            //         {
            //             tags: {

            //             }
            //         }
            //     ]
            // },

            // where:{
            //     title:{
            //         contains: "ronaldo",
            //         mode: "insensitive"
            //     }
            // },
            // where:{
            //     OR:[
            //         {
            //         title:{
            //             contains: "ronaldo",
            //             mode:"insensitive"
            //         }
            //     },
            //     {
            //         content: {
            //             contains: "ronaldo",
            //             mode: "insensitive"
            //         }
            //     }
            
            // ]
            // },

            //Combinding Search (OR Operator) and Filtering AND

            // where:{
            //     // Filtering And Searching
            //     AND:[
            //         // Searching
            //         {
            //             OR:[
            //                 {
            //                     title: {
            //                         contains: "Messi",
            //                         mode: "insensitive"
            //                     }
                                
            //                 },
            //                 {
            //                     content:{
            //                         contains: "messi",
            //                         mode: "insensitive"
            //                     }
            //                 }
            //             ]
            //         },
            //         // Filtering
            //         {
            //             title: "Ronaldo Nozario"
            //         },
            //         {
            //             content: "Ronaldo"
            //         }
            //     ]
            // },

            // Pagination (Limit Or Take) (Page Or Skip) 
            // take: 2,
            // skip: 0,

            // Skip Fonmula
            // Page = 3, Limit / take = 10 => 
            // skip (page - 1) * limit = (3 - 1) * 10 = 20

            // Shorting in Ascending or Descending Order 
            // or Specific Field

            // orderBy:{
            //     createdAt: "desc",
            //     title: "asc",
            //     content: "desc"
            // },

            // Dynamic Searching & Filtering
            // where:{
            //     AND:[
            //         // Serching
            //         query.searchTerm ? {
            //             OR:[
            //                 {
            //                     title:{
            //                         contains: query.searchTerm,
            //                         mode: "insensitive"
            //                     },
            //                     content:{
            //                         contains: query.searchTerm,
            //                         mode: "insensitive"
            //                     }
            //                 }
            //             ]
            //         }: {},

            //         // Title Filtering
            //         query.title ? {title : query.title} : {},
            //         query.content ? {content : query.content} : {},

            //     ]
            // },

            where: {
                AND: andConditions
            },

            // Dynamic Pagnitaion And Sorting
            take: limit,
            skip: skip,

            orderBy: {
                [sortBy] : sortOrder
            },

            include : {
                author: {
                    omit :{
                        password: true
                    }
                },
                comments: true
            }
        }
    );
    return posts
}
const getPostById = async(postId : string)=>{
    // await prisma.post.update({
    //     where:{
    //         id: postId
    //     },
    //     data:{
    //         views:{
    //             increment: 1
    //         }
    //     }
    // })

    // const post = await prisma.post.findUniqueOrThrow({
    //     where:{
    //         id: postId
    //     },
    //     include:{
    //         author: {
    //             omit:{
    //                 password: true
    //             }
    //         },

    //         comments:{
    //             where:{
    //                 status: CommentStatus.APPROVED
    //             },
    //             orderBy: {
    //                 createdAt : "desc"
    //             }
    //         },
    //         _count:{
    //             select:{
    //                 comments: true
    //             }
    //         }
    //     }
    // })

    // return post
    const transectionResult = await prisma.$transaction(
        async (tx)=>{
            await tx.post.update({
                where:{
                    id: postId
                },
                data:{
                    views:{
                        increment: 1
                    }
                }
            });
            // throw new Error("fake Error")
            const post = await tx.post.findUniqueOrThrow({
                where:{
            id: postId
                },
        include:{
            author: {
                omit:{
                    password: true
                }
            },

            comments:{
                where:{
                    status: CommentStatus.APPROVED
                },
                orderBy: {
                    createdAt : "desc"
                }
            },
            _count:{
                select:{
                    comments: true
                }
            }
        }
            })
            return post
        }
    )
    return transectionResult
}
const updatePost = async(postId : string, 
    payLoad: IUpdatePostPayLoad, authorId: string, 
    isAdmin: boolean )=>{
        const post = await prisma.post.findUniqueOrThrow({
            where:{
                id: postId
            }
        }) 
    if(!isAdmin && post.authorId !== authorId){
        throw new Error("You Are Not Ower Of This Post")
    }
    const result = await prisma.post.update({
        where:{
            id: postId
        },
        data: payLoad,
        include:{
            author:{
                omit: {
                    password: true
                }
            },
            comments: true
        }
    })
    return result;
}
const deletePost = async(postId : string, authorId: string, 
    isAdmin: boolean )=>{
        const post = await prisma.post.findUniqueOrThrow({
            where:{
                id: postId
            }
        }) 

    if(!isAdmin && post.authorId !== authorId){
        throw new Error("You Are Not Ower Of This Post")
    }

    await prisma.post.delete({
        where: {
            id: postId
        }
    })
}
const getPostsStats = async()=>{
    const transectionResult = await prisma.$transaction(
        async(tx)=>{
            // const totalPosts = await tx.post.count()
            // const totalPublishedPosts = await tx.post.count({
            //     where:{
            //         status: PostStatus.PUBLISHED
            //     }
            // })
            // const totalDraftPosts = await tx.post.count({
            //     where:{
            //         status: PostStatus.DRAFT
            //     }
            // })
            // const totalArchivedPosts = await tx.post.count({
            //     where:{
            //         status: PostStatus.ARCHIVED
            //     }
            // })

            // const totalComments = await tx.comment.count();

            // const totalApprovedComments = await tx.comment.count({
            //     where:{
            //         status: CommentStatus.APPROVED
            //     }
            // })
            // const totalRejectedComments = await tx.comment.count({
            //     where:{
            //         status: CommentStatus.REJECT
            //     }
            // })
            // const totalPostViewsAgrigate = await tx.post.aggregate({
            //     _sum:{
            //         views: true
            //     }
            // })
            // const totalPostViews = totalPostViewsAgrigate._sum.views
            // return {
            //     totalPosts,
            //     totalPublishedPosts,
            //     totalDraftPosts,
            //     totalArchivedPosts,
            //     totalComments,
            //     totalApprovedComments,
            //     totalRejectedComments,
            //     totalPostViews
            // }

            const [
                totalPosts,
                totalPublishedPosts,
                totalDraftPosts,
                totalArchivedPosts,
                totalComments,
                totalApprovedComments,
                totalRejectedComments,
                totalPostViewsAgrigate
            ] = await Promise.all([
                await tx.post.count(),
                await tx.post.count({
                where:{
                    status: PostStatus.PUBLISHED
                }
                }),
                await tx.post.count({
                where:{
                    status: PostStatus.DRAFT
                }
            }),
                await tx.post.count({
                where:{
                    status: PostStatus.ARCHIVED
                }
            }),
            await tx.comment.count(),
            await tx.comment.count({
                where:{
                    status: CommentStatus.APPROVED
                }
            }),
            await tx.comment.count({
                where:{
                    status: CommentStatus.REJECT
                }
            }),
            await tx.post.aggregate({
                _sum:{
                    views: true
                }
            })
            ]);
            
            return {
                totalPosts,
                totalPublishedPosts,
                totalDraftPosts,
                totalArchivedPosts,
                totalComments,
                totalApprovedComments,
                totalRejectedComments,
                totalPostViews : totalPostViewsAgrigate._sum.views
            }
        }
    ) 
    return transectionResult;
}
const getMyPosts = async(authorId : string)=>{
    const result = await prisma.post.findMany({
        where:{
            authorId
        },
        orderBy:{
            createdAt: "desc"
        },
        include:{
            comments: true,
            author:{
                omit:{
                    password: true
                }
            },
            _count:{
                select:{
                    comments: true
                }
            }
        }
    })
    return result;
}

export const postService = {
    createPost,
    getAllPosts,
    getPostById,
    updatePost,
    deletePost,
    getPostsStats,
    getMyPosts
}