require("dotenv").config();
const app = require("./app");
const { initDb } = require("./db");

const port = Number(process.env.PORT || 3000);

async function start() {
  const maxRetries = Number(process.env.DB_INIT_RETRIES || 20);
  for (let i = 1; i <= maxRetries; i++) {
    try {
      await initDb();
      console.log("Database initialized");
      break;
    } catch (err) {
      console.error(`DB init attempt ${i}/${maxRetries} failed: ${err.message}`);
      if (i === maxRetries) process.exit(1);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  app.listen(port, () => console.log(`Server listening on port ${port}`));
}

start();
