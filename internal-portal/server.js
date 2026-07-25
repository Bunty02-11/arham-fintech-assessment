require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");
const { syncData } = require("./src/worker/syncWorker");
const startCron = require("./src/cron/syncCron");

const startServer = async () => {
  await connectDB()
  .then(() => {
    startCron();
    return app.listen(process.env.PORT, () => {
        console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log(err);
  });
};

startServer();
