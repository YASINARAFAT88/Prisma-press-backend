import type { Request, Response } from "express"
import path from "node:path"

export const notFound = (req: Request, res: Response)=>{
    res.status(404).json({
        message: "Route Not Found",
        path: req.originalUrl,
        date: Date()
    })
}