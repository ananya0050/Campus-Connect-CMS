import dotenv from "dotenv";
import { createApp } from "./app.js";
import { connectDatabase } from "./lib/database.js";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const port = process.env.PORT || 5000;

let useDatabase = true;

try {
  await connectDatabase(process.env.MONGODB_URI);
} catch (error) {
  useDatabase = false;
  console.log("MongoDB is not available. The API will use in-memory demo data.");
  console.log(error.message);
}

const app = createApp({ useDatabase });

app.listen(port, () => {
  console.log(`Campus Connect CMS API running on http://localhost:${port}`);
  console.log(`Data mode: ${useDatabase ? "MongoDB" : "memory"}`);
});
