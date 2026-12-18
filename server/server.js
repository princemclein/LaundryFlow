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

app.post('/api/orders', (req, res) => {
    const order = req.body;
    
    res.status(201).json({
        message: 'Order received successfully',
        order: order
    })
})

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
