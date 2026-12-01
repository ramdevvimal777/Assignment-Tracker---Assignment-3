const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/user');

const baseURL = process.env.BASE_URL.replace(/\/+$/, '');

// A missing provider should not stop visitors from viewing the website.
const providers = {
  google: /^[0-9]+-.+\.apps\.googleusercontent\.com$/.test(process.env.GOOGLE_CLIENT_ID || '') &&
    /^GOCSPX-/.test(process.env.GOOGLE_CLIENT_SECRET || ''),
  github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)
};

// Register on the first sign-in; do not save passwords or access tokens.
async function saveUser(provider, profile, done) {
  try {
    const user = await User.findOneAndUpdate(
      { _id: provider + ':' + profile.id },
      { $set: { provider, displayName: profile.displayName || profile.username || provider + ' user' } },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
    done(null, user);
  } catch (error) {
    done(error);
  }
}

if (providers.google) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: baseURL + '/auth/google/callback',
    state: true
  }, (accessToken, refreshToken, profile, done) => saveUser('google', profile, done)));
}

if (providers.github) {
  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: baseURL + '/auth/github/callback',
    state: true
  }, (accessToken, refreshToken, profile, done) => saveUser('github', profile, done)));
}

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    done(null, await User.findById(id) || false);
  } catch (error) {
    done(error);
  }
});

module.exports = passport;
module.exports.providers = providers;
