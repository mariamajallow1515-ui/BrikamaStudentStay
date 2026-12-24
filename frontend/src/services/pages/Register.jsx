import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const data = await registerUser(name, email, password, role);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: "40px auto" }}>
      <h2>Register</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required style={{ width: "100%", padding: 10, marginBottom: 10 }} />
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: "100%", padding: 10, marginBottom: 10 }} />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: "100%", padding: 10, marginBottom: 10 }} />
        <select value={role} onChange={e => setRole(e.target.value)} style={{ width: "100%", padding: 10, marginBottom: 10 }}>
          <option value="student">Student</option>
          <option value="landlord">Landlord</option>
          <option value="admin">Admin</option>
        </select>
        <button style={{ width: "100%", padding: 10 }}>Register</button>
      </form>
      <p>Have account? <Link to="/login">Login</Link></p>
    </div>
  );
}