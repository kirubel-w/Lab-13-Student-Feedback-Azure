// Export database configurations for development and production
module.exports = {

    // Local development database configuration
    'development': {
        'storage': 'feedback.sqlite', // Local database file
        'dialect': 'sqlite' // Use SQLite as the database
    },
    'test': {
        'storage': ':memory:',
        'dialect': 'sqlite'
    },
    // Production database configuration for Azure
    'production': {

        // Read database connection details from environment variables
        'host': process.env.DB_HOST,
        'database': process.env.DB_NAME,
        'username': process.env.DB_USERNAME,
        'password': process.env.DB_PASSWORD,

        // Use PostgreSQL as the production database
        'dialect': 'postgres',

        // Configure SSL for the database connection
        'dialectOptions': {
            'ssl': {
                'require': true, // Require an encrypted connection
                'rejectUnauthorized': false // Disable SSL certificate verification
            }
        },
        'test': {
            'storage': 'test_feedback.sqlite', // Local test database file
            'dialect': 'sqlite' // Use SQLite for testing
        }
    }
}