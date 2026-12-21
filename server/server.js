// Import Express framework
const express = require("express");

// Create an Express Application
const app = express();

// Import CORS middleware to handle cross-origin requests
const cors = require("cors");

// Define the port number for the server to listen on
const port = 5000;

// Middleware to parse incoming JSON requests
app.use(express.json());

// Import the CORS middleware to handle cross-origin requests
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

// Define a route for the root URL that responds with a JSON message
app.get("/", (req, res) => {
  res.json({
    message: "LaundryFlow is running!",
  });
});

// Define a health check route that responds with the application status
app.get("/api/health", (req, res) => {
  res.json({
    app: "LaundryFlow",
    status: "ONLINE",
  });
});

// Define a route to handle POST requests for creating orders
app.post("/api/orders", (req, res) => {
  const { customerName, service, quantity } = req.body;

  // Validate the incoming request data
  if (!customerName || !service || !quantity) {
    return res.status(400).json({
      message: "Please provide customer name, service, and quantity.",
    });
  }
  // Validate that customerName and service are non-empty strings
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

  // Validate that quantity is a valid positive number
  if (
    typeof quantity !== "number" ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    return res.status(400).json({
      message: "Quantity must be a valid positive number.",
    });
  }

  // Return a 201 Created response when the order data passes validation
  res.status(201).json({
    message: "Order received successfully",
    order: {
      customerName,
      service,
      quantity,
    },
  });
});

// Define a route to handle GET requests for retrieving orders
app.get("/api/orders", (req, res) => {
  // Mock data for orders
  const orders = [
    {
      trackingNumber: "LF-2026-001",
      customer: "Maria Santos",
      dateReceived: "Dec 12, 2026",
      receivedAt: "2026-12-12",
      totalAmount: "₱1,250.00",
      paymentStatus: "Paid",
      orderStatus: "Ready for Pickup",
    },
  ];
  // Return the mock orders data as a JSON response
  res.json({ orders });
});

// Start the backend server and listen for incoming requests
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
