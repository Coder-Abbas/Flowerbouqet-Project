import mongoose from 'mongoose';

const connectDB = async () =>{
    try{

        const connect = await mongoose.connect(process.env.MONGO_URI)
        console.log(`MongoDB Connected: ${connect.connection.host}`);

    }catch(err){
        console.error('Error connecting to the database', err);
    }
}


export default connectDB;