import type { PostStatus } from "../../../prisma/generated/prisma/enums"
import type { PostWhereInput } from "../../../prisma/generated/prisma/models"

export interface ICreatePostPayLoad {
    title : string
    content : string
    thumbnail? : string
    isFeatured ? : boolean
    status ? : PostStatus
    tags : string[]
}

export interface IUpdatePostPayLoad {
    title ?: string
    content ?: string
    thumbnail? : string
    isFeatured ? : boolean
    status ? : PostStatus
    tags ?: string[]
}

export interface IPostQuery extends PostWhereInput{
    searchTerm ?: string
    page?: string
    limit?: string
    sortOrder?: string
    sortBy?: string
}