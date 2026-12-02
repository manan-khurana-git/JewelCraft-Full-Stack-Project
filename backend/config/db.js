
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    console.log("Attempting MongoDB connection...");
    console.log("Using IPv4 preference...");

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      family: 4,
    });

    console.log("MongoDB Connected:", conn.connection.host);
    console.log("Database Name:", conn.connection.name);

  } catch (error) {
    console.error("\nMongoDB Connection Failed!");
    console.error("Error Name:", error.name);
    console.error("Error Message:", error.message);

    if (error.reason?.servers) {
      console.error("\nIndividual server errors:");

      for (const [address, server] of error.reason.servers) {
        console.error("Server:", address);
        console.error("Server Type:", server.type);
        console.error(
          "Server Error:",
          server.error?.message || "No additional error"
        );
      }
    }

    process.exit(1);
  }
};

export default connectDB;
