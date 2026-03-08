//In async Express routes, thrown errors become rejected promises.
//  catchAsync converts those rejections into next(err),
// which triggers Express’s global error-handling middleware,
//  allowing centralized error handling with proper HTTP status codes.

// Client Request
//    ↓
// Async Route Handler
//    ↓
// throw ExpressError
//    ↓
// Promise rejection
//    ↓
// catchAsync(fn).catch(next)
//    ↓
// next(err)
//    ↓
// Express Error Middleware
//    ↓
// Error Response
//this faunction will catch any error and creactes error type obj with express error
//  i.e and tit will call error handling middleware
module.exports = (func) => {
  return (req, res, next) => {
    func(req, res, next).catch(next);
  };
};
