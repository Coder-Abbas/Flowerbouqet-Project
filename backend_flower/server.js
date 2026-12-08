import app from './src/app.js';
import dotenv from 'dotenv';
dotenv.config();
import connectDB from './src/config/db.config.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './src/config/swagger.config.js';



app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

connectDB()
.then(()=>{
    console.log('Database connected successfully');
})
.catch((error) => {
    console.error('Error connecting to the database', error);
});


app.listen(3000, () => {
  console.log('Server is running on port 3000');
});