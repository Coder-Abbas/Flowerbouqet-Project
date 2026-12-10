import app from './src/app.js';
import dotenv from 'dotenv';
dotenv.config();
import connectDB from './src/config/db.config.js';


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