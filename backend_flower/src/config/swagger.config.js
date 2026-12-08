
import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'Flower Shop API',
            version: '1.0.0',
            description: 'Backend API documentation for Flower Bouquet Shop'
        },

        servers: [
            {
                url: 'http://localhost:3000/api/v1',
                description: 'Development Server'
            }
        ],

        components: {
            securitySchemes: {
                cookieAuth: {
                    type: 'apiKey',
                    in: 'cookie',
                    name: 'token'
                }
            }
        }
    },

    apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
