const mongoose = require("mongoose");

let assignmentSchema = new mongoose.Schema(
    {
       title:{
        type:String,
        required:[true, 'Assignment title is required.'],
        trim: true,
        maxlength: [100, 'Title must be 100 characters or fewer.']
      },
       course:{
        type:String,
        required:[true, 'Course is required.'],
        trim: true,
        maxlength: [80, 'Course must be 80 characters or fewer.']
      },
       dueDate:{
        type:String,
        required:[true, 'Due date is required.'],
        validate: {
            validator(value){
                //store a calender date without a time-zone conversion.
                if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                    return false;
                }
                const date = new Date(`${value}T00:00:00Z`);
                return(
                    !Number.isNaN(date.getTime()) && 
                    date.toISOString().slice(0,10) === value
                );
            },
            message:'Enter a valid due date'
        };
    },
    description:{
        type:String, 
        trim: true,
        maxlength: [2000, 'Course must be 2000 characters or fewer.'],
        default: ''
      },
    status: {
        type:String,
        enum:['Not Started', 'In Progress','Completed'],
        default: 'Not Started',
        required: [true, 'Status is required.']
    },
      {
        Collection:"assignements"
      }
    }
   );
module.exports=mongoose.model('Assignment', assignmentSchema);