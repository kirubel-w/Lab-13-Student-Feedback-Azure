// Import the Express framework
const express = require('express')

// Import database models and access the Feedback model
// const databaseModels = require('../models/index')
const databaseModels = require('../models/') // { Feedback: the object that represents Feedback }
const Feedback = databaseModels.Feedback

// Import the function that identifies departments using Gemini
const identifyDepartments = require('../services/message_sorter')

// Create an Express router
const router = express.Router()

// GET route - Display the home page
router.get('/', function (req, res, next) {
    res.render('index', { title: 'Feedback app', author: 'Kirubel', timePageLoadedAt: new Date() })
})

// GET route - Display the student feedback form
router.get('/feedback-form', function (req, res, next) {
    res.render('student_feedback_form')
})


// POST route - Process submitted student feedback
router.post('/submit-feedback', async function (req, res, next) {

    // Retrieve and log the submitted form data
    const formData = req.body
    console.log(formData)

    // Extract the feedback comments
    const comments = formData.comments

    // Declare variables for the saved feedback and identified departments
    let newFeedback
    let departmentList


    // Save the submitted feedback to the database
    try {
        newFeedback = await Feedback.create(formData)
        res.render('thank_you', { ...formData })  // send user the thank you page and keep processing
    } catch (error) {

        // Log the database error and pass it to the error handler
        console.error(`Error saving feedback because ${error}`, formData)
        return next(error)   // send control to the error handler and STOP processing in this function
    }

    // Use Gemini to identify relevant departments from the feedback comments
    try {
        departmentList = await identifyDepartments(formData.comments)

        // Log the departments returned by the LLM
        console.log(`Departments are ${departmentList}`)
    } catch (error) {

        // Log the error if department identification fails
        console.error(`Error identifying departments for comments ${comments} because ${error}`)
        return  // stop processing in this function
        // if this fails, do we tell the user? No - we can identify departments manually.
        // we do need to tell the developer
    }

    // Update the saved feedback with the LLM-generated departments
    try {
        await Feedback.update(
            { departments: departmentList },   // what to change
            { where: { id: newFeedback.id } }   // which rows to change - only the row that matches the id
        )
    } catch (error) {

        // Log the error if the database update fails
        console.error(`Error updating departments for comment ${comments} departments ${departmentList} because ${error}`)
    }

})


// Previous implementation using promises instead of async/await

// router.post('/submit-feedback', function (req, res, next) {
//     const formData = req.body
//     console.log(formData)
//     // res.render('thank_you', {
//     //     name: formData.name,
//     //     email: formData.email,
//     //     comments: formData.comments,
//     //     isCurrentStudent: formData.isCurrentStudent
//     // })

//     Feedback.create(formData).then((newFeedback) => {    // this code will run if the feedback is saved
//         res.render('thank_you', { ...formData })
//         identifyDepartments(formData.comments).then(departmentList => {
//             // update the new feedback that was just saved and add the departments.
//             Feedback.update(
//                 { departments: departmentList },   // what to change
//                 { where: { id: newFeedback.id } }   // which rows to change - on
//             )
//         })

//     }).catch((error) => {
//         res.locals.message = 'Error saving feedback to database. Please try again later.'
//         next(error)
//     })

//     // TODO save and send the message to the relevant departments

// })

// Export the router for use in server.js
module.exports = router
