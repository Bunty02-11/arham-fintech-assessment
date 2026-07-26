require("dotenv").config();
// const { syncData } = require("./src/services/syncService");
const app = require("./src/app");
const connectDB = require("./src/config/db");

const startServer = async () => {
  try {
    await connectDB();

    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });

  } catch (err) {
    console.log(err);
  }
};

startServer();
