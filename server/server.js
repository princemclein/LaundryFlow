const express = require("express");
const app = express();
const port = 5000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "LaundryFlow is running!",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    app: 'LaundryFlow',
    status: "ONLINE",
  });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
