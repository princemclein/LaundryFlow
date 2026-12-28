const router = require("express").Router();

// Preserve the demo endpoints until order persistence is implemented.
router.post("/", (req, res) => {
  const { customerName, service, quantity } = req.body ?? {};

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

router.get("/", (req, res) => {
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
  res.json({ orders });
});

module.exports = router;
