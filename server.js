// server.js
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors()); // allow frontend (3000) to communicate
app.use(bodyParser.json());

// ✅ MySQL connection (Workbench DB credentials)
const db = mysql.createConnection({
  host: "localhost",          // MySQL host
  user: "root",               // your MySQL username
  password: "Sukumar2003@",   // your MySQL password
  database: "ecommerce_db"    // your database name
});

// ✅ Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err);
    return;
  }
  console.log("✅ Connected to MySQL Database");
});

// ✅ Test API
app.get("/api/test", (req, res) => {
  db.query("SELECT NOW() AS currentTime", (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result[0]);
  });
});

// ✅ Save new order
app.post("/api/orders", (req, res) => {
  const { customer, cartItems, subtotal, shipping, tax, total, paymentMethod } =
    req.body;

  const sqlOrder =
    "INSERT INTO orders (name, address1, address2, city, state, zip, subtotal, shipping, tax, total, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

  db.query(
    sqlOrder,
    [
      customer?.name || "",
      customer?.address1 || "",
      customer?.address2 || "",
      customer?.city || "",
      customer?.state || "",
      customer?.zip || "",
      subtotal,
      shipping,
      tax,
      total,
      paymentMethod,
    ],
    (err, result) => {
      if (err) {
        console.error("❌ Error inserting order:", err);
        return res.status(500).json({ message: "Order failed" });
      }

      const orderId = result.insertId;

      if (!cartItems || cartItems.length === 0) {
        return res.json({ message: "Order placed (no items)", orderId });
      }

      const sqlItem =
        "INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES ?";

      const values = cartItems.map((item) => [
        orderId,
        item.id,
        item.name,
        item.price,
        item.quantity,
      ]);

      db.query(sqlItem, [values], (err) => {
        if (err) {
          console.error("❌ Error inserting items:", err);
          return res.status(500).json({ message: "Order items failed" });
        }

        res.json({ message: "✅ Order placed successfully!", orderId });
      });
    }
  );
});

// ✅ Fetch all orders
app.get("/api/orders", (req, res) => {
  const sql = `
    SELECT o.id, o.name, o.address1, o.city, o.state, o.zip,
           o.subtotal, o.shipping, o.tax, o.total, o.payment_method,
           i.product_id, i.name AS product_name, i.price, i.quantity
    FROM orders o
    LEFT JOIN order_items i ON o.id = i.order_id
    ORDER BY o.id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Error fetching orders:", err);
      return res.status(500).json({ message: "Failed to fetch orders" });
    }
    res.json(results);
  });
});

// ✅ Start server
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});
