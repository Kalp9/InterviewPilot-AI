const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const path = require("path")

const app = express()

const allowedOrigins = (process.env.CORS_ORIGIN || process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)

app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.use(express.static(path.join(__dirname, "../../Frontend/dist")))
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, "../../Frontend/dist/index.html"))
})

app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err)
    }

    const parsedStatusCode = Number(err.status || err.statusCode || err.code)
    const statusCode = parsedStatusCode >= 400 && parsedStatusCode < 600 ? parsedStatusCode : 500
    const message = statusCode === 503
        ? "External AI service is temporarily unavailable. Please try again."
        : err.message || "Internal server error"

    console.error(err)

    res.status(statusCode).json({ message })
})



module.exports = app
