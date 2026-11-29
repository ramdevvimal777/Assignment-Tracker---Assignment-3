require('dotenv').config();

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const DB = require('./db');
const indexRouter = require('../routes/index');
const assignmentRouter = require('../routes/assignment');
const app = express();


// Engine setup ie, configure ejs
app.set('views', path.join(__dirname, '../views'));
app.set('view engine', 'ejs');
//Read submitted HTML forms.
app.use(express.urlencoded({ extended: false ,limit: '20kb' }));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/bootstrap', express.static(path.join(__dirname, '../node_modules/bootstrap/dist')));

app.use('/', indexRouter);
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
mongoose.connect(DB.URL, { serverSelectionTimeoutMS: 10000 }).catch(() => {
    console.error('Could not connect. Check your .env and Atlas settings. ');
    process.exitCode = 1;
});
module.exports = app;

