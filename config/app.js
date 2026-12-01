require('dotenv').config({ path: require('path').join(__dirname, '../.env'), quiet: true });

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');

const DB = require('./db');

// Fail clearly if the required settings have not been configured.
const requiredSettings = ['MONGODB_URL', 'BASE_URL', 'SESSION_SECRET'];

for (const setting of requiredSettings) {
  if (!process.env[setting]) {
    throw new Error(`Missing environment variable: ${setting}`);
  }
}

if (process.env.SESSION_SECRET.length < 32) {
  throw new Error('Use a randomly generated SESSION_SECRET.');
}

const passport = require('./passport');
const indexRouter = require('../routes/index');
const assignmentRouter = require('../routes/assignment');
const authRouter = require('../routes/auth');
const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigin = new URL(process.env.BASE_URL).origin;
if (isProduction) app.set('trust proxy', 1);

app.locals.oauthProviders = passport.providers;
if (!passport.providers.google) console.warn('Google sign-in needs valid Google OAuth credentials.');
if (!passport.providers.github) console.warn('GitHub sign-in needs GitHub OAuth credentials.');

// Defaults also allow error pages to render if an earlier middleware fails.
app.use((req, res, next) => {
  res.locals.currentUser = null;
  res.locals.error = {};
  next();
});


// Engine setup ie, configure ejs
app.set('views', path.join(__dirname, '../views'));
app.set('view engine', 'ejs');
//Read submitted HTML forms.
app.use(express.urlencoded({ extended: false ,limit: '20kb' }));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/bootstrap', express.static(path.join(__dirname, '../node_modules/bootstrap/dist')));

// Store sessions in MongoDB so logins survive a server restart.
const sessionStore = MongoStore.create({
  mongoUrl: DB.URL,
  collectionName: 'sessions',
  mongoOptions: { serverSelectionTimeoutMS: 10000 }
});
sessionStore.on('error', () => console.error('Session storage error.'));
app.locals.sessionStore = sessionStore;
app.use(session({
  name: 'assignment.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: sessionStore,
  cookie: { httpOnly: true, secure: isProduction, sameSite: 'lax', maxAge: 86400000 }
}));
app.use(passport.initialize());
app.use(passport.session());
app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  next();
});

// Reject cross-site form submissions for create, edit, delete and logout.
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.get('origin') !== allowedOrigin) {
    return res.status(403).render('error', {
      title: 'Request Blocked', message: 'Submit the form from this website.'
    });
  }
  next();
});

app.use('/', indexRouter);
app.use('/', authRouter);
app.use('/assignments',assignmentRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
    const error= new Error('Page not Found');
    error.status= 404;
  next(error);
});

// error handler
app.use(function(err, req, res, next) {
  if (res.headersSent) return next(err);
  res.locals.message = err.status === 404 ? err.message : 'Something went wrong. Please try again.';
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  console.error('Request failed:', err.name);
  res.status(err.status || 500);
  res.render('error',{title:'Error'});
});
//DataBase Connection
const mongoDB = mongoose.connection;
mongoDB.on('error',() => { 
    console.error('MongoDB Connection Error');
});
mongoDB.once('open',()=> {
  console.log('Connected to your MongoDB Atlas');
  });
// The server starts only when both database connections are ready.
app.locals.ready = Promise.all([
  mongoose.connect(DB.URL, { serverSelectionTimeoutMS: 10000 }),
  sessionStore.collectionP
]);
module.exports = app;
