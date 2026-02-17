import { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5000";

function App() {
  const [form, setForm] = useState({
    PlateNumber: "",
    DriverName: "",
    PhoneNumber: "",
    AmountPaid: "",
  });

  const [records, setRecords] = useState([]);
  const [slots, setSlots] = useState([]);

  const fetchData = async () => {
    const r = await fetch(`${API}/records`);
    const s = await fetch(`${API}/slots`);
    setRecords(await r.json());
    setSlots(await s.json());
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEntry = async (e) => {
    e.preventDefault();

    await fetch(`${API}/entry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    alert("Car Parked Successfully!");
    fetchData();
  };

  const handleExit = async (id) => {
    const res = await fetch(`${API}/exit/${id}`, { method: "PUT" });
    const data = await res.json();
    alert(`Duration: ${data.Duration} hrs\nFee: ${data.CalculatedFee} RWF`);
    fetchData();
  };

  return (
    <>
      <h1>🚗 SmartPark System</h1>

      <div className="card">
        <h2>Car Entry</h2>
        <form onSubmit={handleEntry}>
          <input name="PlateNumber" placeholder="Plate Number" onChange={handleChange} required />
          <input name="DriverName" placeholder="Driver Name" onChange={handleChange} required />
          <input name="PhoneNumber" placeholder="Phone Number" onChange={handleChange} required />
          <input name="AmountPaid" type="number" placeholder="Amount Paid" onChange={handleChange} required />
          <button type="submit">Park Car</button>
        </form>
      </div>

      <div className="card">
        <h2>Parking Records</h2>
        <table>
          <thead>
            <tr>
              <th>Plate</th>
              <th>Slot</th>
              <th>Entry</th>
              <th>Exit</th>
              <th>Duration</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.RecordID}>
                <td>{r.PlateNumber}</td>
                <td>{r.SlotNumber}</td>
                <td>{new Date(r.EntryTime).toLocaleString()}</td>
                <td>{r.ExitTime ? new Date(r.ExitTime).toLocaleString() : "Still Parked"}</td>
                <td>{r.Duration || "-"}</td>
                <td>
                  {!r.ExitTime && (
                    <button onClick={() => handleExit(r.RecordID)}>Exit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Slot Status</h2>
        {slots.map((s) => (
          <p key={s.SlotNumber}>
            Slot {s.SlotNumber} — {s.SlotStatus}
          </p>
        ))}
      </div>
    </>
  );
}

export default App;
