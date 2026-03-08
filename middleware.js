const { campgroundSchema, reviewSchema } = require("./Schemas");
const Campground = require("./models/campground");
const Review = require("./models/review");
const ExpressError = require("./utilities/ExpressError");
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.returnTo = req.originalUrl;
    req.flash("error", "you must login ");
    return res.redirect("/login");
  }
  next();
};
module.exports.storeReturnTo = (req, res, next) => {
  if (req.session.returnTo) {
    res.locals.returnTo = req.session.returnTo;
  }
  next();
};
//this isa validation of data for put or post requests
// tovalidate data even before saving in database
//this is server side validation
// we have client side validation in their ejs file itself.
module.exports.validatecampground = (req, res, next) => {
  //   const campgroundSchema = Joi.object({
  //     campground: Joi.object({
  //       title: Joi.string().required(),
  //       price: Joi.number().required().min(0),
  //     }).required(),
  //     image: Joi.string().required(),
  //     location: Joi.string().required(),
  //     description: Joi.string().required(),
  //   });
  const { error } = campgroundSchema.validate(req.body);

  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(msg, 400);
  } else {
    // this let pass to the actual fucntion
    next();
  }
  // console.log(result);
};

//this is authourization middleware to check weather the person is valid to do actions like edit delete etc.
module.exports.isAuthor = async (req, res, next) => {
  const { id } = req.params;
  const campground = await Campground.findById(id);
  if (!campground.author.equals(req.user._id)) {
    req.flash("error", "you dont have permission to proceed");
    return res.redirect(`/campgrounds/${campground._id}`);
  }
  next();
};
module.exports.validatereview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(msg, 400);
  } else {
    // this let pass to the actual fucntion
    next();
  }
};
module.exports.isReviewAuthor = async (req, res, next) => {
  const { id, reviewID } = req.params;
  const review = await Review.findById(reviewID);
  if (!review.author.equals(req.user._id)) {
    req.flash("error", "you dont have permission to proceed");
    return res.redirect(`/campgrounds/${id}`);
  }
  next();
};
