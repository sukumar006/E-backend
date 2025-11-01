const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",           // your MySQL username
  password: "Sukumar2003@", // your MySQL password
  database: "ecommerce_db"
});

db.connect((err) => {
  if (err) return console.error("❌ Connection failed:", err);
  console.log("✅ Connected!");
  db.end(); // close connection after test
});
