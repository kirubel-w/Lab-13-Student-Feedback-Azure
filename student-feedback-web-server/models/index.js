// Import Sequelize and the database configuration
const { Sequelize } = require('sequelize');
const config = require('./config');

// Previous SQLite database configuration
// const configuration = {
//     'storage': 'feedback.sqlite',
//     'dialect': 'sqlite'
// };

// Determine the current environment, defaulting to development
const env = process.env.NODE_ENV || 'development';

// Select the database configuration for the current environment
const configuration = config[env];

// Initialize Sequelize using the selected configuration
const sequelizeDatabase = new Sequelize(configuration);

// Import the function that defines the Feedback model
const createFeedbackTable = require('./feedback');

// Create the Feedback model using the Sequelize instance
const feedbackModel = createFeedbackTable(sequelizeDatabase);

// Create an object to store database models
const models = {}

// Get the name of the Feedback model
const feedbackModelName = feedbackModel.name;

// Add the Feedback model to the models object
models[feedbackModelName] = feedbackModel;

// Export the models for use in other files
module.exports = models;