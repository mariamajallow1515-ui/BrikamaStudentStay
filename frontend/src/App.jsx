import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Login from "./services/pages/Login";
import Register from "./services/pages/Register";

function Home() {
const [listings, setListings] = useState([]);
const [area, setArea] = useState("All");
const [showForm, setShowForm] = useState(false);
const [form, setForm] = useState({
  title: "",
  location: "",
  area: "Brikama",
  price: "",
  contact: "",
  description: "",
  image: "",
});

  useEffect(() => {
    fetch("http://127.0.0.1:5001/api/listings")
      .then((res) => res.json())
      .then((data) => setListings(data))
      .catch((err) => console.error(err));
  }, []);

  const filtered = area === "All" ? listings : listings.filter((l) => l.area === area);

  const whatsappLink = (l) => {
    const number = (l.contact || l.phone || "").replace(/[^0-9]/g, "");
    const message = `Hi, I'm interested in your ${l.title} in ${l.location} for D${l.price}/month on Brikama Student Stay. Is it still available?`;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  };

   

  const handleSubmit = async (e) => {
    e.preventDefault();
      const res = await fetch("http://127.0.0.1:5001/api/listings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...form, price: Number(form.price) }),
  });
  if (res.ok) {
    alert("Room added!");
    setShowForm(false);
    setForm({ title: "", location: "", area: "Brikama", price: "", contact: "", description: "", image: "" });
  } else {
    alert("Failed to save room");
  }
  };

   
  return (
    <div style={{ fontFamily: "Arial", padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>Brikama Student Stay</h1>
      <button
  onClick={() => setShowForm(!showForm)}
  style={{ padding: "10px 18px", background: "#16a34a", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", margin: "10px 0" }}
>
  {showForm ? "Close Form" : "+ Add Your Room (Landlords)"}
</button>
     {showForm && (
  <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "400px", margin: "15px 0", padding: "15px", border: "1px solid #ddd", borderRadius: "10px" }}>
    <input placeholder="Room Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
    <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
    <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
      <option>Brikama</option>
      <option>Farato</option>
      <option>Gunjur</option>
      <option>Busumbala</option>
    </select>
    <input placeholder="Price per month (D)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
    <input placeholder="Contact / WhatsApp" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required />
    <input placeholder="Image URL (optional)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
    <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
    <button type="submit" style={{ padding: "10px", background: "#16a34a", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold" }}>
      Save Room
    </button>
  </form>
)} 
      <p>Find safe, affordable rooms near UTG Brikama Campus</p>

      <div style={{ display: "flex", gap: "10px", margin: "15px 0" }}>
        {["All", "Brikama", "Farato", "Gunjur"].map((a) => (
          <button
            key={a}
            onClick={() => setArea(a)}
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              border: "none",
              cursor: "pointer",
              background: area === a ? "#16a34a" : "#e5e7eb",
              color: area === a ? "white" : "black",
              fontWeight: "bold",
            }}
          >
            {a}
          </button>
        ))}
      </div>

      <h2>Available Rooms ({filtered.length})</h2>

      {filtered.length === 0 ? (
        <p>No listings yet</p>
      ) : (  
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
          {filtered.map((l) => (
            <div key={l._id} style={{ border: "1px solid #ddd", borderRadius: "10px", padding: "15px" }}>
              {l.image && (
                <img
                  src={l.image}
                  alt={l.title}
                  style={{ width: "100%", height: "180px", objectFit: "cover", borderRadius: "10px" }}
                />
              )}
              <h3>{l.title}</h3>
              <p>{l.location}</p>
              <p><strong>D{l.price} / month</strong></p>
              <p>{l.description}</p>
              <p>Contact: {l.contact || l.phone}</p>
              <button onClick={async () => {
  if (!confirm('Delete this room?')) return;
  const token = localStorage.getItem('token');
  await fetch(`http://localhost:5001/api/listings/${l._id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  window.location.reload();
}} style={{ background: 'red', color: 'white', marginLeft: '8px' }}>
  Delete
</button>
<button onClick={async () => {
  const newPrice = prompt('New price',l.price); if(!newPrice) return
const token = localStorage.getItem('token');
  await fetch(`http://localhost:5001/api/listings/${l._id}`, {
method: 'PUT',
 headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + token },body: JSON.stringify({ price: newPrice}),
 body: JSON.stringify({ price: newPrice})
  });
  window.location.reload();
}} style={{ background: 'blue', color: 'white', marginLeft: '8px' }}>
  Edit Price
</button>
              <a
                href={whatsappLink(l)}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "block",
                  textAlign: "center",
                  background: "#25D366",
                  color: "white",
                  padding: "10px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: "bold",
                  marginTop: "10px",
                }}
              >
                💬 WhatsApp Landlord
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function App() {
  return (
    <BrowserRouter>
      <nav style={{ display: "flex", gap: "15px", padding: "15px", background: "#16a34a" }}>
        <Link to="/" style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Home</Link>
        <Link to="/login" style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Login</Link>
        <Link to="/register" style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Register</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;