const express = require('express');
const mongoose = require('mongoose');
const Assignment = require('../models/assignment');
const ensureAuthenticated = require('../middleware/ensureAuthenticated');

const router = express.Router();// connect my router with my model

// Read only the fields that belong to an assignment
function getFormData(body = {}){
    const fields =[
            'title',
            'course',
            'dueDate',
            'description',
            'status'
        ];
    const data={};

    for (const field of fields ) {
        data[field] =
           typeof body[field] === 'string'  ? body[field].trim() : '';
    }
    return data;
}
// Show model validation messages beside the submitted form.
function validationMessage(error){
    return Object.values(error.errors)
        .map(item => item.message)
        .join(' ');
}

//Validate IDs before attempting to rad or change a record.
router.param('id',(req,res,next,id) => {
    if (!mongoose.isObjectIdOrHexString(id)){
        return res.status(404).render('error',{
            title: 'Assignment Not Found',
            message: 'This assignment does not exist.'
        });
    }
    next();
});
/*Read: Displays all assignments*/
router.get('/',async(req,res,next) => {
    try{
        const AssignmentList = await Assignment.find().sort({ dueDate: 1 });
        res.render('assignments/list',{
            title:'Assignments',
            AssignmentList
        });
    } catch (err){
        next(err);
    }
});
// The listing above is public; all changes below require a login.
router.use(ensureAuthenticated);

/* Create: display the add form */
router.get('/add', (req, res) => {
  res.render('assignments/add', {
    title: 'Add Assignment',
    assignment: {
      title: '',
      course: '',
      dueDate: '',
      description: '',
      status: 'Not Started'
    },
    error: ''
  });
});

/* Create: save the submitted assignment */
router.post('/add', async (req, res, next) => {
  const data = getFormData(req.body);

  try {
    await Assignment.create(data);
    res.redirect(303, '/assignments');
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(422).render('assignments/add', {
        title: 'Add Assignment',
        assignment: data,
        error: validationMessage(error)
      });
    }
    next(error);
  }
});

/* update: display the edit form */
router.get('/edit/:id', async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).render('error', {
        title: 'Assignment Not Found',
        message: 'This assignment may have been deleted.'
      });
    }
    res.render('assignments/edit', {
      title: 'Edit Assignment',
      assignment,
      error: ''
    });
  } catch (error) {
    next(error);
  }
});

/* Update: save changes */
router.post('/edit/:id', async (req, res, next) => {
  const data = getFormData(req.body);

  try {
    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      data,
      {
        runValidators: true,
        returnDocument: 'after'
      }
    );
    if (!assignment) {
      return res.status(404).render('error', {
        title: 'Assignment Not Found',
        message: 'This assignment may have been deleted.'
      });
    }
    res.redirect(303, '/assignments');
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(422).render('assignments/edit', {
        title: 'Edit Assignment',
        assignment: {
          ...data,
          _id: req.params.id
        },
        error: validationMessage(error)
      });
    }
    next(error);
  }
});

/* DELETE: remove the record after the browser confirmation */
router.post('/delete/:id', async (req, res, next) => {
  try {
    const assignment = await Assignment.findByIdAndDelete(req.params.id);

    if (!assignment) {
      return res.status(404).render('error', {
        title: 'Assignment Not Found',
        message: 'This assignment has already been deleted.'
      });
    }
    res.redirect(303, '/assignments');
  } catch (error) {
    next(error);
  }
});
module.exports = router;

