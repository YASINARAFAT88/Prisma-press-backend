import cookieParser from "cookie-parser";
import  express, { Application, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import config from "./config";
import { userRoutes } from "./modules/user/user.route";
import { authRoutes } from "./modules/auth/auth.routes";
import { commentRoutes } from "./modules/comment/comment.route";
import { postRoutes } from "./modules/post/post.route";
import { notFound } from "./middlewares/notFound";
import httpStatus from "http-status";
import { error } from "node:console";
import { globalErrorHandler } from "./middlewares/globalErrorHandler";

const app : Application = express()

app.use(cors({
    origin: config.app_url,
    credentials : true
}))

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser())

app.get('/', (req : Request, res : Response)=>{
    res.send('Hello World')
})

app.use('/api/users', userRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/comments', commentRoutes)

app.use(notFound)

app.use(globalErrorHandler)

export default app;