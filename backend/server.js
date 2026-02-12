const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ✅ Home route (fixes "Cannot GET /")
app.get("/", (req, res) => {
  res.send("PSSMS Backend is running");
});

// Database connection pool
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "PSSMS"
});

// ---------------- USERS ----------------
app.get("/users", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Users");
  res.json(rows);
});

app.post("/users", async (req, res) => {
  const { Name, Email, PhoneNumber, Role } = req.body;
  const [result] = await pool.query(
    "INSERT INTO Users (Name, Email, PhoneNumber, Role) VALUES (?, ?, ?, ?)",
    [Name, Email, PhoneNumber, Role || "driver"]
  );
  res.json({ UserID: result.insertId, Name, Email, PhoneNumber, Role });
});

// ---------------- CARS ----------------
app.get("/cars", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Car");
  res.json(rows);
});

app.post("/cars", async (req, res) => {
  const { PlateNumber, DriverName, PhoneNumber, UserID } = req.body;
  await pool.query(
    "INSERT INTO Car (PlateNumber, DriverName, PhoneNumber, UserID) VALUES (?, ?, ?, ?)",
    [PlateNumber, DriverName, PhoneNumber, UserID]
  );
  res.json({ PlateNumber, DriverName, PhoneNumber, UserID });
});

// ---------------- PARKING SLOTS ----------------
app.get("/slots", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM ParkingSlot");
  res.json(rows);
});

app.post("/slots", async (req, res) => {
  const { SlotNumber, SlotStatus } = req.body;
  await pool.query(
    "INSERT INTO ParkingSlot (SlotNumber, SlotStatus) VALUES (?, ?)",
    [SlotNumber, SlotStatus]
  );
  res.json({ SlotNumber, SlotStatus });
});

// ---------------- PARKING RECORDS ----------------
app.get("/records", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM ParkingRecord");
  res.json(rows);
});

app.post("/records", async (req, res) => {
  const { EntryTime, ExitTime, Duration, SlotNumber, PlateNumber } = req.body;
  const [result] = await pool.query(
    "INSERT INTO ParkingRecord (EntryTime, ExitTime, Duration, SlotNumber, PlateNumber) VALUES (?, ?, ?, ?, ?)",
    [EntryTime, ExitTime, Duration, SlotNumber, PlateNumber]
  );
  res.json({ RecordID: result.insertId });
});

// ---------------- PAYMENTS ----------------
app.get("/payments", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Payment");
  res.json(rows);
});

app.post("/payments", async (req, res) => {
  const { AmountPaid, PaymentDate, RecordID } = req.body;
  const [result] = await pool.query(
    "INSERT INTO Payment (AmountPaid, PaymentDate, RecordID) VALUES (?, ?, ?)",
    [AmountPaid, PaymentDate, RecordID]
  );
  res.json({ PaymentID: result.insertId });
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
  console.log(`✅ PSSMS backend running at http://localhost:${PORT}`);
});
