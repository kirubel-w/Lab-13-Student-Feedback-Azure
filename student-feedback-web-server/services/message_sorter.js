// Import the Google GenAI SDK and response schema types
const { GoogleGenAI, Type } = require('@google/genai')

// Import the list of college departments
const departments = require('./departments.json')

// Convert the departments object into a JSON string for the prompt
const departmentsString = JSON.stringify(departments)

// Import the Gemini configuration settings
const config = require('./config')

// Initialize the Google GenAI instance with the API key
const genAI = new GoogleGenAI({ GEMINI_API_KEY: config.GEMINI_API_KEY })

// Export a function that identifies departments based on feedback comments
module.exports = (feedbackComments) => {

    // ask LLM to return a array of matching departments for feedbackComments

    // Build the prompt using instructions, feedback comments, and department choices
    const prompt = `${config.promptInstruction}
    Feedback comments: ${feedbackComments}
    Department choices: ${departmentsString}`

    // Send the prompt to the Gemini API
    return genAI.models.generateContent({

        // Use the model specified in the configuration file
        model: config.model,

        // Provide the generated prompt
        contents: prompt,

        config: {

            // Request a response in JSON format
            responseMimeType: 'application/json',

            // Define the expected response structure
            responseSchema: {

                // Return an array of matching departments
                type: Type.ARRAY,
                items: {

                    // Each department must be a string
                    type: Type.STRING
                }
            }
        }
    }).then(response => {

        // Convert the JSON response into a JavaScript array
        return JSON.parse(response.text)
    })
}

// Test the department sorter with example feedback
// sorter('the elevators are slow??').then(response => console.log(response))