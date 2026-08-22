import { Express } from "express"
import { Cors } from "cors"
import cookieParser from "cookie-parser"

const app = express()

//Json data limit
app.use(express.json({ limit: "160kb" }))


//Cookie parsing (req.cookies - populate )
app.use(cookieParser())


app.use(cors({
    origion: process.env.CLIENT_ORIGION,
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
    allowedHeaders: ["Content-Type", "Authorization", "x-device-id", "x-scraper-key"],
    Credentials: true
}))


export default app