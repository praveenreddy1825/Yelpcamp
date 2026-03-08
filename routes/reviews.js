const express = require("express");
const router = express.Router({ mergeParams: true });
const catchAsync = require("../utilities/catchAsync");
const Review = require("../models/review");
const Campground = require("../models/campground");
const { campgroundSchema, reviewSchema } = require("../Schemas");
const ExpressError = require("../utilities/ExpressError");
const { validatereview, isLoggedIn, isReviewAuthor } = require("../middleware");
const User = require("../models/user");
const reviews = require("../controllers/reviews");
router.post("/", isLoggedIn, validatereview, catchAsync(reviews.createReview));
//for deleteing reviews
router.delete(
  "/:reviewID",
  isLoggedIn,
  isReviewAuthor,
  catchAsync(reviews.deleteReview),
);
module.exports = router;
