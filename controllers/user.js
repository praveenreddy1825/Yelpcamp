const User = require("../models/user");
const passport = require("passport");
module.exports.register = async (req, res) => {
  try {
    const { email, username, password } = req.body;
    const user = new User({ email, username });
    const newuser = await User.register(user, password);
    req.login(newuser, (err) => {
      if (err) {
        next(err);
      }
      req.flash("success", "welcome to Yelp camp");
      res.redirect("/campgrounds");
    });
  } catch (e) {
    req.flash("error", e.message);
    res.redirect("register");
  }
};
module.exports.renderRegister = (req, res) => {
  res.render("users/register");
};
module.exports.renderLogin = (req, res) => {
  res.render("users/login");
};
module.exports.login = (req, res) => {
  req.flash("success", "welcome back!!");
  const redirecturl = res.locals.returnTo || "/campgrounds";

  res.redirect(redirecturl);
};
module.exports.logout = (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    req.flash("success", "Goodbye!");
    res.redirect("/campgrounds");
  });
};
