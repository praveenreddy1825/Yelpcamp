const express = require("express");
const router = express.Router();
const catchAsync = require("../utilities/catchAsync");
const ExpressError = require("../utilities/ExpressError");
const Campground = require("../models/campground");
const User = require("../models/user");
const mongoose = require("mongoose");
const { isLoggedIn } = require("../middleware");
const { validatecampground } = require("../middleware");
const { isAuthor } = require("../middleware");
const campgrounds = require("../controllers/campgrounds");
const { campgroundSchema } = require("../Schemas");
//this allows to upload files in ourform data
const multer = require("multer");

const { storage } = require("../cloudinary/index");
const upload = multer({ storage });
// this method will allow user to access only if he logged in intialized in isLoggedin middleware
//   if (!req.isAuthenticated()) {
//     req.flash("error", "you must login to add");
//     return res.redirect("/login");
//   }
//the one more way of putting dfferent types of route with same url under some method
router
  .route("/")
  .get(catchAsync(campgrounds.index))
  .post(
    isLoggedIn,
    upload.array("image"),
    validatecampground,
    catchAsync(campgrounds.createCampground),
  );
// .post(upload.array("image"), (req, res) => {
//   console.log(req.body, req.files);
//   res.send("ok");
// });

//router.get("/", catchAsync(campgrounds.index));
//router.post("/", validatecampground, catchAsync(campgrounds.createCampground));
router.get("/new", isLoggedIn, campgrounds.renderNewForm);
router
  .route("/:id")
  .get(catchAsync(campgrounds.showCampground))
  .put(
    isLoggedIn,
    isAuthor,
    upload.array("image"),
    validatecampground,
    catchAsync(campgrounds.updateCampground),
  )
  .delete(isLoggedIn, catchAsync(campgrounds.deleteCampground));

router.get(
  "/:id/edit",
  isLoggedIn,
  isAuthor,
  catchAsync(campgrounds.renderEditCampground),
);

module.exports = router;
