// Simple backend with Node + Express for contact form and orders

const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const upload = multer();

// serve frontend files from /public
const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));

// middlewares
app.use(cors());
app.use(express.json()); // for JSON bodies (/api/order, /api/orders)
app.use(upload.none());  // for FormData (/api/contact)

// ----------------------
//  /api/contact – contact form
// ----------------------
app.post("/api/contact", (req, res) => {
  const { name, email, usage, message } = req.body;

  console.log("📩 New contact request:");
  console.log({ name, email, usage, message });

  // TODO:
  // - save to DB
  // - send email
  // - etc.

  return res.json({
    ok: true,
    received: { name, email, usage, message },
  });
});

// ----------------------
//  /api/order – create order from cart
// ----------------------
app.post("/api/order", (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];

  if (!items.length) {
    return res.status(400).json({ ok: false, message: "Cart is empty" });
  }

  // compute total
  let total = 0;
  items.forEach((item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.qty) || 0;
    total += price * qty;
  });

  const orderId = "LH-" + Date.now();

  const order = {
    orderId,
    total,
    items,
    createdAt: new Date().toISOString(),
  };

  console.log("🧾 New order:");
  console.log(order);

  const ordersFile = path.join(__dirname, "orders.json");

  let existing = [];
  try {
    if (fs.existsSync(ordersFile)) {
      const raw = fs.readFileSync(ordersFile, "utf8");
      existing = raw ? JSON.parse(raw) : [];
    }
  } catch (err) {
    console.error("Error reading orders.json:", err);
  }

  existing.push(order);

  try {
    fs.writeFileSync(ordersFile, JSON.stringify(existing, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing orders.json:", err);
  }

  return res.json({
    ok: true,
    orderId,
    total,
  });
});

// ----------------------
//  /api/orders – list all orders for admin
// ----------------------
app.get("/api/orders", (req, res) => {
  const ordersFile = path.join(__dirname, "orders.json");

  try {
    if (!fs.existsSync(ordersFile)) {
      return res.json([]);
    }
    const raw = fs.readFileSync(ordersFile, "utf8");
    const orders = raw ? JSON.parse(raw) : [];
    return res.json(orders);
  } catch (err) {
    console.error("Error reading orders.json:", err);
    return res.status(500).json({ ok: false, message: "Could not read orders" });
  }
});

// ----------------------
//  Start server
// ----------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
