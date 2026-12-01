const express = require('express');
const passport = require('../config/passport');
const router = express.Router();

router.get('/login', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/assignments');
  res.render('auth/login', {
    title: 'Login',
    message: req.query.error ? 'Login was not completed. Please try again.' : ''
  });
});

router.get('/register', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/assignments');
  res.render('auth/register', { title: 'Register', message: '' });
});

function providerAvailable(provider) {
  return (req, res, next) => {
    if (passport.providers[provider]) return next();
    res.status(503).render('auth/login', {
      title: 'Login',
      message: provider === 'google' ? 'Google sign-in is not configured yet. Please use GitHub.' :
        'GitHub sign-in is not configured yet. Please use Google.'
    });
  };
}

// Save the login before redirecting, so the next request sees the user.
function finishLogin(req, res, next) {
  req.session.save(error => {
    if (error) return next(error);
    res.redirect('/assignments');
  });
}

router.get('/auth/google', providerAvailable('google'),
  passport.authenticate('google', { scope: ['profile'] }));
router.get('/auth/google/callback', providerAvailable('google'),
  passport.authenticate('google', { failureRedirect: '/login?error=1' }), finishLogin);

// Public profile only: no repository access is requested.
router.get('/auth/github', providerAvailable('github'), passport.authenticate('github'));
router.get('/auth/github/callback', providerAvailable('github'),
  passport.authenticate('github', { failureRedirect: '/login?error=1' }), finishLogin);

router.post('/logout', (req, res, next) => {
  req.logout(error => {
    if (error) return next(error);
    req.session.destroy(error => {
      if (error) return next(error);
      res.clearCookie('assignment.sid', {
        path: '/', httpOnly: true, sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
      });
      res.redirect(303, '/');
    });
  });
});

module.exports = router;
