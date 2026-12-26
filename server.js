const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./db");
const User = require("./models/user");
const bcrypt = require("bcrypt");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;

dotenv.config();

const app = express();
const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
    app.set("trust proxy", 1);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});
app.use(session({
    name: "clone.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        collectionName: "sessions"
    }),

    cookie: {
        httpOnly: true,
        secure:isProduction,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));


// Signup API
app.post("/api/signup", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Enter a valid email and password"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Account already exists"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const newUser = new User({
            email: normalizedEmail,
            passwordHash: passwordHash
        });

        await newUser.save();

        res.status(201).json({
            message: "Account created successfully"
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Account already exists"
            });
        }

        res.status(500).json({
            message: "Something went wrong"
        });
    }
});
// Login API
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Enter email and password"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Session creation failed"
                });
            }

            req.session.userId = user._id.toString();

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        message: "Session save failed"
                    });
                }

                res.status(200).json({
                    message: "Login successful"
                });
            });
        });

    } catch (error) {
        res.status(500).json({
            message: "Something went wrong"
        });
    }
});
// Check Login Status API
app.get("/api/check-login", (req, res) => {

    if (!req.session.userId) {
        return res.status(401).json({
            loggedIn: false,
            message: "Please login first"
        });
    }

    res.status(200).json({
        loggedIn: true,
        userId: req.session.userId
    });
});
// Logout API
app.post("/api/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("clone.sid", {
            path: "/",
            httpOnly: true,
            secure: isProduction,
            sameSite: "lax"
        });

        res.status(200).json({
            message: "Logout successful"
        });
    });
});
// Start Server
if (require.main === module) {
    connectDB()
        .then(() => {
            const PORT = process.env.PORT || 5000;

            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error(error.message);
            process.exit(1);
        });
}

module.exports = app;