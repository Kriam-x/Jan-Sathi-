import mongoose from "mongoose";

const Connect_DB = async () => {
    try {
        await mongoose.connect() // add env variable 
        console.log("Database Connected")
    } catch (error) {
        console.log("Error connecting to Database", error)
        process.exit(1)
    }
}

export default Connect_DB