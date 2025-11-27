import mongoose from "mongoose";


export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DB_URI,
        {
            serverSelectionTimeoutMS: 5000,
        }

        );
        console.log("mongoDB connected successflluy");
        
    }
    catch (error) { 
        console.log("MongoDB connection Failled ",error);
        
    }
    
    
    
}
export default connectDB;