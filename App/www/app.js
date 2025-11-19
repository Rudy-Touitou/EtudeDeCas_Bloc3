const { server } = require("../server");
const config = require("../config");
const mongoose = require("mongoose");

mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log("Database connected");
    server.listen(config.port, () => {
      console.log("app running");
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err && err.message ? err.message : err);
    console.error("Ensure MongoDB is running and reachable at", config.mongoUri);
    console.error("You can start a local MongoDB quickly with Docker:");
    console.error("  docker run -d --name mongo -p 27017:27017 -v mongo-data:/data/db mongo:6.0");
    process.exit(1);
  });
