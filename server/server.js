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
    app: "LaundryFlow",
    status: "ONLINE",
  });
});

app.post("/api/orders", (req, res) => {
  const { customerName, service, quantity } = req.body;

  if (!customerName || !service || !quantity) {
    return res.status(400).json({
      message: "Please provide customer name, service, and quantity.",
    });
  }

  if (
    typeof customerName !== "string" ||
    !customerName.trim() ||
    typeof service !== "string" ||
    !service.trim()
  ) {
    return res.status(400).json({
      message: "Customer name and service must be valid strings.",
    });
  }

  if (
    typeof quantity !== "number" ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    return res.status(400).json({
      message: "Quantity must be a valid positive number.",
    });
  }

  res.status(201).json({
    message: "Order received successfully",
    order: {
      customerName,
      service,
      quantity,
    },
  });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
