const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "SmartPark",
});

// Home
app.get("/", (req, res) => {
  res.send("SmartPark Backend Running...");
});


// ===================== ENTRY =====================
app.post("/entry", async (req, res) => {
  const { PlateNumber, DriverName, PhoneNumber, AmountPaid } = req.body;

  try {
    // 1️⃣ Find available slot
    const [slots] = await pool.query(
      "SELECT * FROM ParkingSlot WHERE SlotStatus='Available' LIMIT 1"
    );

    if (slots.length === 0) {
      return res.status(400).json({ error: "No available slots" });
    }

    const slotNumber = slots[0].SlotNumber;

    // 2️⃣ Insert Car
    await pool.query(
      "INSERT INTO Car (PlateNumber, DriverName, PhoneNumber) VALUES (?, ?, ?)",
      [PlateNumber, DriverName, PhoneNumber]
    );

    // 3️⃣ Insert Parking Record
    const [recordResult] = await pool.query(
      "INSERT INTO ParkingRecord (PlateNumber, SlotNumber, EntryTime) VALUES (?, ?, NOW())",
      [PlateNumber, slotNumber]
    );

    // 4️⃣ Insert Payment (Entry Payment)
    await pool.query(
      "INSERT INTO Payment (RecordID, AmountPaid, PaymentDate) VALUES (?, ?, NOW())",
      [recordResult.insertId, AmountPaid]
    );

    // 5️⃣ Update Slot to Occupied
    await pool.query(
      "UPDATE ParkingSlot SET SlotStatus='Occupied' WHERE SlotNumber=?",
      [slotNumber]
    );

    res.json({
      message: "Car parked successfully",
      SlotNumber: slotNumber,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
});


// ===================== EXIT =====================
app.put("/exit/:recordId", async (req, res) => {
  const { recordId } = req.params;

  try {
    // Get record
    const [records] = await pool.query(
      "SELECT * FROM ParkingRecord WHERE RecordID=?",
      [recordId]
    );

    if (records.length === 0) {
      return res.status(404).json({ error: "Record not found" });
    }

    const record = records[0];

    const exitTime = new Date();
    const entryTime = new Date(record.EntryTime);

    // Calculate duration in hours
    const durationHours =
      Math.ceil((exitTime - entryTime) / (1000 * 60 * 60));

    const feePerHour = 1000;
    const calculatedFee = durationHours * feePerHour;

    // Update Parking Record
    await pool.query(
      "UPDATE ParkingRecord SET ExitTime=?, Duration=? WHERE RecordID=?",
      [exitTime, durationHours, recordId]
    );

    // Free Slot
    await pool.query(
      "UPDATE ParkingSlot SET SlotStatus='Available' WHERE SlotNumber=?",
      [record.SlotNumber]
    );

    res.json({
      Duration: durationHours,
      CalculatedFee: calculatedFee,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Exit error" });
  }
});


// ===================== VIEW =====================
app.get("/records", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM ParkingRecord");
  res.json(rows);
});

app.get("/slots", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM ParkingSlot");
  res.json(rows);
});


app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
