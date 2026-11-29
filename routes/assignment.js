let express = require('express');
let mongoose = require('mongoose');
let Assignment = require('../models/assignment');

let router = express.Router();// connect my router with my model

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
        const Assignmentlist = await Assignment.find();
        res.render('Assignments/list',{
            title:'Assignments',
            Assignmentlist
        });

    } catch (err){
        next(err);
    }
});

module.exports = router;
/*Create: Displays the add form*/
