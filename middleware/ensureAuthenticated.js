// Protect the server routes, not only the buttons on the page.
module.exports = function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect(303, '/login');
};
