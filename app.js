const sanitizeV5 = require("./utilities/mongoSanitizeV5.js");
// const { campgroundSchema, reviewSchema } = require("./Schemas");
// const Campground = require("./models/campground");
// const catchAsync = require("./utilities/catchAsync");
// const Joi = require("joi");
// const Review = require("./models/review");
//this is an env variable
require("dotenv").config();

// console.log("CLOUD_NAME:", process.env.CLOUDINARY_CLOUD_NAME);
// console.log("CLOUDINARY_KEY:", process.env.CLOUDINARY_KEY);
// console.log("CLOUDINARY_SECRET:", process.env.CLOUDINARY_SECRET);

const express = require("express");

const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utilities/ExpressError");
const session = require("express-session");
const flash = require("connect-flash");
const { MongoStore } = require("connect-mongo");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user");
const campgroundRoutes = require("./routes/campgrounds");
const reviewRoutes = require("./routes/reviews");
const userRoutes = require("./routes/users");
const helmet = require("helmet");
const dbUrl = process.env.DB_URL;
// || "mongodb://localhost:27017/yelp-camp-maptiler";
mongoose.connect(dbUrl);

const app = express();
app.set("query parser", "extended");

//mongodb+srv://first-user:<db_password>@cluster0.b7nxrqa.mongodb.net/?appName=Cluster0

//.then() handles the initial connection promise,
//  while mongoose.connection listens to ongoing database connection events.
const db = mongoose.connection;
db.on("error", console.error.bind(console, "connection error:"));
db.once("open", () => {
  console.log("database connected!!");
});

app.use(express.static(path.join(__dirname, "public")));

app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.use(sanitizeV5({ replaceWith: "_" }));

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const store = MongoStore.create({
  mongoUrl: dbUrl,
  touchAfter: 24 * 60 * 60,
  crypto: {
    secret: "thisshouldbeabettersecret!",
  },
});
store.on("error", function (e) {
  console.log("session store error", e);
});

const sessionConfig = {
  store,
  name: "session",
  secret: "thisshouldbesecret",
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    //secure:true
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
};
app.use(session(sessionConfig));
app.use(flash());

app.use(helmet());
const scriptSrcUrls = [
  "https://stackpath.bootstrapcdn.com/",

  "https://kit.fontawesome.com/",
  "https://cdnjs.cloudflare.com/",
  "https://cdn.jsdelivr.net",
  "https://cdn.maptiler.com/",
];
const styleSrcUrls = [
  "https://kit-free.fontawesome.com/",
  "https://stackpath.bootstrapcdn.com/",

  "https://fonts.googleapis.com/",
  "https://use.fontawesome.com/",
  "https://cdn.jsdelivr.net",
  "https://cdn.maptiler.com/",
];
const connectSrcUrls = ["https://api.maptiler.com/"];
const fontSrcUrls = [];
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: [],
      connectSrc: ["'self'", ...connectSrcUrls],
      scriptSrc: ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
      styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
      workerSrc: ["'self'", "blob:"],
      objectSrc: [],
      imgSrc: [
        "'self'",
        "blob:",
        "data:",
        "https://res.cloudinary.com/db8qwnlhx/",
        "https://images.unsplash.com/",
        "https://api.maptiler.com/",
      ],
      fontSrc: ["'self'", ...fontSrcUrls],
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  //for every single request we are taking the msg in successs and flash it there
  //thinfs set up below are available for all the pages
  //console.log(req.query);
  res.locals.currentUser = req.user;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

app.get("/fakeUser", async (req, res) => {
  const user = new User({ email: "hi@gmail.com", username: "hifirst" });
  // it is a built in  method to register new user along with password
  const newUser = await User.register(user, "password");
  res.send(newUser);
});
app.get("/", (req, res) => {
  res.render("home");
});
app.use("/campgrounds", campgroundRoutes);

app.use("/campgrounds/:id/reviews", reviewRoutes);

app.use("/", userRoutes);
//if all the above routes are not matched then this all route will be excuted
// if any invalid url /route gets excuted
app.all(/(.*)/, (req, res, next) => {
  next(new ExpressError("Page Not Found"), 404);
});

//this is basic error handler setup we can handle accordingly in this middleware
app.use((err, req, res, next) => {
  const { statusCode = 500 } = err;
  if (!err.message) {
    err.message = "oh no something went wrong!!!";
  }
  res.status(statusCode).render("error", { err });
});
app.listen(3000, () => {
  console.log("hi from server port 3000!!!");
});
