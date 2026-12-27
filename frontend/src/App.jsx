import { useEffect, useState } from "react";
import { HashRouter, Routes, Route, Link } from "react-router-dom";
import Login from "./services/pages/Login";
import Register from "./services/pages/Register";

function Home() {
  const [listings, setListings] = useState([]);
  const [riders, setRiders] = useState([]);
  const [riderForm, setRiderForm] = useState({ name: '', phone: '', area: 'Brikama', destination: 'UTG Brikama', price: '', bikeType: 'Motorbike' });
  const [showRiderForm, setShowRiderForm] = useState(false);
  const [showRiders, setShowRiders] = useState(false);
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
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [reviews, setReviews] = useState({});
  const [reviewText, setReviewText] = useState({});
  const [rating, setRating] = useState({});
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("https://brikamastudentstay-api.onrender.com/api/listings")
      .then((res) => res.json())
      .then((data) => setListings(data))
      .catch((err) => console.error(err));
    fetch("https://brikamastudentstay-api.onrender.com/api/riders").then(r => r.json()).then(d => setRiders(Array.isArray(d) ? d : [])).catch(() => { });
    loadBookings();
    loadAdmin();
  }, []);

  const filtered = area === "All" ? listings : listings.filter((l) => l.area === area);

  const whatsappLink = (l) => {
    const number = (l.contact || l.phone || "").replace(/[^0-9]/g, "");
    const message = `Hi, I'm interested in your ${l.title} in ${l.location} for D${l.price}/month on Brikama Student Stay. Is it still available?`;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  };
  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const loadBookings = () => {
    if (!localStorage.getItem("token")) return;
    fetch("https://brikamastudentstay-api.onrender.com/api/bookings/my", { headers: authHeaders() })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setBookings(d));
  };
  const loadAdmin = () => {
    if (currentUser.role !== "admin") return;
    fetch("https://brikamastudentstay-api.onrender.com/api/admin/stats", { headers: authHeaders() })
      .then((r) => r.json()).then(setStats);
    fetch("https://brikamastudentstay-api.onrender.com/api/admin/users", { headers: authHeaders() })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setUsers(d));
    fetch("https://brikamastudentstay-api.onrender.com/api/admin/bookings", { headers: authHeaders() })
      .then((r) => r.json()).then((d) => Array.isArray(d) && setAllBookings(d));
  };
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const updateBooking = async (id, status) => {
    const res = await fetch(`https://brikamastudentstay-api.onrender.com/api/bookings/${id}/status`, {
      method: "PUT", headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    alert(res.ok ? `Booking ${status}` : data.message || "Failed");
    loadBookings();
  };

  const bookRoom = async (id) => {
    if (!localStorage.getItem("token")) return alert("Login first");
    const message = prompt("Message to landlord:");
    if (message === null) return;
    const visitDate = prompt("Visit date (YYYY-MM-DD):");
    const res = await fetch("https://brikamastudentstay-api.onrender.com/api/bookings", {
      method: "POST", headers: authHeaders(),
      body: JSON.stringify({ listing: id, message, visitDate: visitDate || undefined }),
    });
    const data = await res.json();
    alert(res.ok ? "Booking sent!" : data.message || "Failed");
    loadBookings();
  };

  const loadReviews = (id) => {
    fetch(`https://brikamastudentstay-api.onrender.com/api/reviews/${id}`)
      .then((r) => r.json())
      .then((d) => setReviews((p) => ({ ...p, [id]: Array.isArray(d) ? d : [] })));
  };

  const submitReview = async (id) => {
    if (!localStorage.getItem("token")) return alert("Login first");
    const res = await fetch("https://brikamastudentstay-api.onrender.com/api/reviews", {
      method: "POST", headers: authHeaders(),
      body: JSON.stringify({ listing: id, rating: Number(rating[id] || 5), comment: reviewText[id] || "" }),
    });
    const data = await res.json();
    alert(res.ok ? "Review posted!" : data.message || "Failed");
    loadReviews(id);
  };

  const handleRiderSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const res = await fetch("https://brikamastudentstay-api.onrender.com/api/riders", {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(riderForm)
    });
    const data = await res.json();
    if (res.ok) { alert('Rider added!'); setRiders([data, ...riders]); setShowRiderForm(false); }
    else alert(data.message || 'Failed - login as Rider / Landlord');
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("https://brikamastudentstay-api.onrender.com/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("token") },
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
        onClick={() => currentUser.name ? setShowForm(!showForm) : window.location.href = "/login"}

        style={{ padding: "10px 18px", background: "#16a34a", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", margin: "10px 0" }}
      >
        {showForm && currentUser.name ? "Close Form" : "+ Add Your Room (Landlords)"}
      </button>
      {showForm && currentUser.name && (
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

      <div style={{ margin: '20px 0', padding: 15, border: '1px solid #ddd', borderRadius: 10 }}>
        <h2>🛵 Riders ({riders.length})</h2>
        <button onClick={() => setShowRiders(!showRiders)} style={{ padding: '8px 16px', marginRight: 10, cursor: 'pointer' }}>{showRiders ? 'Hide Riders' : 'Show Riders'}</button>
        <button onClick={() => setShowRiderForm(!showRiderForm)} style={{ padding: '8px 16px', cursor: 'pointer', background: '#16a34a', color: 'white', border: 'none', borderRadius: 20 }}>+ Add Rider</button>
        {showRiderForm && (
          <form onSubmit={handleRiderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 15, maxWidth: 400 }}>
            <input placeholder="Name" value={riderForm.name} onChange={e => setRiderForm({ ...riderForm, name: e.target.value })} required />
            <input placeholder="Phone e.g. 1234567" value={riderForm.phone} onChange={e => setRiderForm({ ...riderForm, phone: e.target.value })} required />
            <input placeholder="Area" value={riderForm.area} onChange={e => setRiderForm({ ...riderForm, area: e.target.value })} />
            <input placeholder="Destination" value={riderForm.destination} onChange={e => setRiderForm({ ...riderForm, destination: e.target.value })} />
            <input placeholder="Price D" type="number" value={riderForm.price} onChange={e => setRiderForm({ ...riderForm, price: e.target.value })} required />
            <select value={riderForm.bikeType} onChange={e => setRiderForm({ ...riderForm, bikeType: e.target.value })}><option>Motorbike</option><option>Bicycle</option><option>Car</option></select>
            <button type="submit" style={{ padding: 10, background: '#16a34a', color: 'white', border: 'none' }}>Save Rider</button>
          </form>
        )}
        {showRiders && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 15 }}>
            {riders.length === 0 ? <p>No riders yet.</p> : riders.map(r => (
              <div key={r._id} style={{ border: '1px solid #ddd', padding: 10, borderRadius: 8 }}>
                <h3 style={{ margin: 0 }}>{r.name} - {r.bikeType}</h3>
                <p style={{ margin: '5px 0' }}>{r.area} → {r.destination}</p>
                <p style={{ margin: '5px 0' }}><strong>D{r.price}</strong> | 📞 {r.phone}</p>
                <a href={`https://wa.me/220${String(r.phone || '').replace(/^0+/, '')}`} target="_blank" rel="noreferrer"><button style={{ padding: '6px 12px', background: '#25D366', color: 'white', border: 'none', cursor: 'pointer' }}>WhatsApp</button></a>
              </div>
            ))}
          </div>
        )}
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
              {(currentUser?.role === "landlord" || currentUser?.role === "admin") && (<> <button onClick={async () => {
                if (!confirm('Delete this room?')) return;
                const token = localStorage.getItem('token');
                await fetch(`https://brikamastudentstay-api.onrender.com/api/listings/${l._id}`, {
                  method: 'DELETE',
                  headers: { Authorization: `Bearer ${token}` }
                });
                window.location.reload();
              }} style={{ background: 'red', color: 'white', marginLeft: '8px' }}>
                Delete
              </button>
                <button onClick={async () => {
                  const newPrice = prompt('New price', l.price); if (!newPrice) return
                  const token = localStorage.getItem('token');
                  await fetch(`https://brikamastudentstay-api.onrender.com/api/listings/${l._id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ price: newPrice }),
                    body: JSON.stringify({ price: newPrice })
                  });
                  window.location.reload();
                }} style={{ background: 'blue', color: 'white', marginLeft: '8px' }}>
                  Edit Price
                </button>
              </>)}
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
              <button onClick={() => bookRoom(l._id)} style={{ width: "100%", marginTop: "8px", padding: "10px", background: "#111", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold" }}>
                Book / Request Visit
              </button>
              <button onClick={() => loadReviews(l._id)} style={{ width: "100%", marginTop: "8px", padding: "8px" }}>
                Show Reviews
              </button>
              {(reviews[l._id] || []).map((r) => (
                <p key={r._id}>⭐ {r.rating} - {r.comment}</p>
              ))}
              <select value={rating[l._id] || 5} onChange={(e) => setRating({ ...rating, [l._id]: e.target.value })}>
                <option value="5">5 ⭐</option><option value="4">4 ⭐</option>
                <option value="3">3 ⭐</option><option value="2">2 ⭐</option><option value="1">1 ⭐</option>
              </select>
              <input placeholder="Write review" value={reviewText[l._id] || ""}
                onChange={(e) => setReviewText({ ...reviewText, [l._id]: e.target.value })} />
              <button onClick={() => submitReview(l._id)}>Post Review</button>
            </div>
          ))}
        </div>
      )}
      {currentUser.role === "admin" && (
        <div style={{ padding: "20px", background: "#fff3cd" }}>
          <h2>Admin Panel</h2>
          {stats && <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>{Object.entries(stats).map(([k, v]) => <div key={k} style={{ background: "white", padding: "15px" }}>{k}<br /><b>{String(v)}</b></div>)}</div>}
          <h3>All Bookings ({allBookings.length})</h3>{allBookings.map(b => (<div key={b._id} style={{ background: "white", padding: "10px", margin: "5px" }}>{b.listing?.title || "Room"} - {b.student?.name} - {b.status} - Visit: {b.visitDate || "-"} - {b.message}</div>))}
          <h3>All Listings ({listings.length})</h3>
          {listings.map((l) => (
            <div key={l._id} style={{ background: "white", padding: "10px", margin: "5px" }}>
              <b>{l.title}</b> - D{l.price}
              <button onClick={() => fetch(`https://brikamastudentstay-api.onrender.com/api/listings/${l._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }).then(() => setListings(listings.filter((x) => x._id !== l._id)))}>Delete</button>
            </div>
          ))}
          <h3>Users ({users.length})</h3>
          {users.map((u) => (
            <div key={u._id} style={{ background: "white", padding: "10px", margin: "8px 0" }}>
              <b>{u.name}</b> - {u.email} - {u.role}
              <button onClick={() => fetch(`https://brikamastudentstay-api.onrender.com/api/admin/users/${u._id}`, { method: "DELETE", headers: authHeaders() }).then(loadAdmin)} style={{ marginLeft: "10px" }}>Delete</button>
            </div>
          ))}
        </div>
      )}
      {bookings.length > 0 && (
        <div style={{ padding: "20px" }}>
          <h2>My Bookings</h2>
          {bookings.map((b) => (<>
            <div key={b._id} style={{ background: "white", padding: "12px", marginBottom: "10px", borderRadius: "8px" }}>
              <b>{b.listing?.title || "Room"}</b>
              <p>Status: {b.status}</p>
              <p>{b.message}</p>
              {b.visitDate && <p>Visit: {new Date(b.visitDate).toLocaleDateString()}</p>}
            </div>

            {(currentUser.role === "landlord" || currentUser.role === "admin") && b.status === "pending" && (
              <>
                <button onClick={() => updateBooking(b._id, "approved")} style={{ background: "green", color: "white", padding: "8px 14px", border: "none", borderRadius: "6px", marginRight: "8px" }}>Approve</button>
                <button onClick={() => updateBooking(b._id, "rejected")} style={{ background: "red", color: "white", padding: "8px 14px", border: "none", borderRadius: "6px" }}>Reject</button>
              </>
            )}
          </>))}
        </div>
      )}
    </div>
  );
}
function App() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
  return (
    <HashRouter>
      <nav style={{ display: "flex", gap: "15px", padding: "15px", background: "#16a34a" }}>
        <Link to="/" style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Home</Link>
        {!currentUser && (<Link to="/login" style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Login</Link>)}
        {!currentUser && (<Link to="/register" style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Register</Link>)}{currentUser && <span style={{ color: "white" }}>Welcome, {currentUser.name}</span>}
        {currentUser && <button onClick={() => { localStorage.removeItem("user"); localStorage.removeItem("token"); window.location.href = "/login"; }}>Logout</button>}
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </HashRouter>
  );
}

export default App;