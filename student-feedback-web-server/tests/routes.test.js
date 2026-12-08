const request = require('supertest')
const app = require('../app')
const Feedback = require('../models').Feedback

// Replacing LLM function with mock function with a pre-set return value
// avoid calling the real code - slow, expensive
// not what we are trying to test
// future - we'd write separate tests for LLM feature
jest.mock('../services/message_sorter', () => {
    return jest.fn().mockResolvedValue(['Mock Department'])
})

describe('Home page request', () => {

    it('should return the home page with the developer name', async () => {
        // AAA
        // Arrange the test scenario
        // Action
        // Assert - did the action work correctly?

        // Arrange -

        // Action - make a request to the home page
        const response = await request(app).get('/')

        // Assert - did things work as expected?
        expect(response.statusCode).toBe(200)  // status code for ok
        expect(response.text).toContain('Kirubel')
    })

})
// Test suites - related test for the same feature
describe('Post feedback form', () => {

    beforeAll(async () => {
        await Feedback.sync({ force: false })
    })

    beforeEach(async () => {   // delete everything in the database
        await Feedback.destroy({ truncate: true })
    })

    it('should store posted feedback in the database', async () => {

        // Arrange - example feedback info
        const exampleFeedback = { name: 'test name', email: 'test@test.com', comments: 'test comments', isCurrentStudent: 'no' }
        const urlEncodedData = new URLSearchParams(exampleFeedback).toString()

        // Action - send post request, including form data
        const response = await request(app).post('/submit-feedback').send(urlEncodedData)

        // Assert
        //  - check user sees thank you message

        expect(response.statusCode).toBe(200)
        expect(response.text).toContain('Thank you for your feedback. We\'ve saved your data to the database.')
        //  - check there is one new feedback in the database

        const feedbacksInDatabase = await Feedback.count()
        expect(feedbacksInDatabase).toBe(1)

        //  - check the name, email, comments, isCurrentStudent are saved in the correct columns

        const firstFeedback = await Feedback.findOne()
        expect(firstFeedback.name).toBe('test name')

        expect(firstFeedback).toMatchObject(exampleFeedback)

        //  What about departments? LLM feature
        expect(firstFeedback.departments).toEqual(['Mock Department'])  // check the mock function return value is saved in the database
    })
    // Unhappy paths - weird data, errors handling
    it('should reject feedback with no comments', async () => {
        // arrange
        const exampleFeedback = { name: 'test name', email: 'test@test.com', comments: '', isCurrentStudent: 'no' }
        const urlEncodedData = new URLSearchParams(exampleFeedback).toString()

        // action - send request with empty string comments
        const response = await request(app).post('/submit-feedback').send(urlEncodedData)

        // assert - nothing in database, error message shown to user
        const feedbacksInDatabase = await Feedback.count()
        expect(feedbacksInDatabase).toBe(0)   // nothing saved

    })

    describe('admin page', () => {

        beforeEach(async () => {  // Clear database
            await Feedback.destroy({ truncate: true })
        })

        it('should display all feedback', async () => {
            // Create two example feedbacks
            // The way departments are displayed is messy so we should revise this, and then complete this test.
            const exampleA = { name: 'A Student', email: 'a@college.com', comments: 'how do I make an appointment', isCurrentStudent: 'yes' }
            const exampleB = { name: 'B Student', email: 'b@college.com', comments: 'elevators are slow', isCurrentStudent: 'no' }
            Feedback.create(exampleA)
            Feedback.create(exampleB)

            const response = await request(app).get('/admin')

            Object.values(exampleA).forEach(value => {
                expect(response.text).toContain(value)
            })

            Object.values(exampleA).forEach(value => {
                expect(response.text).toContain(value)
            })

            expect(response.text).toContain('A Student')
            expect(response.text).toContain('B Student')
        })

    })

    it('should display no feedback message when there is no feedback in the db', async () => {

        const response = await request(app).get('/admin')
        expect(response.text).toContain('No feedback in database')
    })
})
