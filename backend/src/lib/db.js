import mongoose from 'mongoose';
import 'dotenv/config';

const connectDB = async () => {
    try{
        const mongoURI = process.env.MONGODB_URL;

        if (!mongoURI) {
            throw new Error('MONGO_URI is not defined in the environment variables');
        }

        const conn = await mongoose.connect(mongoURI);

        console.log(`MongoDB Connected: ${conn.connection.host}`);

    }
    catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1); // Exit process with failure
    }
}

export default connectDB;