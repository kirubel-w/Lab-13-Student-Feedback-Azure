// Import the required modules
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');

// Import the home page and admin routers
const indexRouter = require('./routes/index');
const adminRouter = require('./routes/admin');

// Create the Express application
const app = express();

// Parse submitted form data
app.use(bodyParser.urlencoded({ extended: false }));

// Set the public folder location and serve static files
const staticFileLocation = path.join(__dirname, 'public');
app.use(express.static(staticFileLocation));

// Set the views folder and configure Handlebars as the template engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

// Mount the routers at their corresponding URL paths
app.use('/', indexRouter);
app.use('/admin', adminRouter);

// Start the server using the environment port or port 3000 locally
const server = app.listen(process.env.PORT || 3000, function () {

   // Display the port on which the server is running
   console.log('server running on port', server.address().port)
})