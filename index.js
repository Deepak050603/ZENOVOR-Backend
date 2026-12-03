
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const router = require("./router");
require("./connection");
;

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", router);
app.use("/uploads", express.static("uploads"))

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
