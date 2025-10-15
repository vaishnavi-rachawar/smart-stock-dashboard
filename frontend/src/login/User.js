import { useState } from "react";
import { useNavigate } from "react-router-dom";

const User = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    address: "",
    email: "",
    username: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSignup = () => {
    localStorage.setItem("userProfile", JSON.stringify(formData));
    alert("Signup successful! Please login now.");
    setIsSignup(false);
  };

  const handleLogin = () => {
    const storedUser = JSON.parse(localStorage.getItem("userProfile"));
    if (
      storedUser &&
      (storedUser.username === formData.username ||
        storedUser.email === formData.username) &&
      storedUser.password === formData.password
    ) {
      navigate("/dashboard");
    } else {
      alert("Invalid username or password!");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.form}>
        {isSignup ? (
          <>
            <h2>Sign Up</h2>
            <input id="name" placeholder="Full Name" onChange={handleChange} />
            <input id="mobile" placeholder="Mobile Number" onChange={handleChange} />
            <input id="address" placeholder="Address" onChange={handleChange} />
            <input id="email" placeholder="Email" onChange={handleChange} />
            <input id="username" placeholder="Username" onChange={handleChange} />
            <input
              id="password"
              type="password"
              placeholder="Password"
              onChange={handleChange}
            />
            <button onClick={handleSignup}>Sign Up</button>
            <p style={styles.link} onClick={() => setIsSignup(false)}>
              Already have an account? Login
            </p>
          </>
        ) : (
          <>
            <h2>Login</h2>
            <input
              id="username"
              placeholder="Username or Email"
              onChange={handleChange}
            />
            <input
              id="password"
              type="password"
              placeholder="Password"
              onChange={handleChange}
            />
            <button onClick={handleLogin}>Login</button>
            <p style={styles.link} onClick={() => setIsSignup(true)}>
              New user? Sign up
            </p>
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    background: "#f5f6fa",
  },
  form: {
    background: "white",
    padding: "2rem",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    width: "100%",
    maxWidth: "400px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  link: { color: "#4a69bd", cursor: "pointer", textAlign: "center" },
};

export default User;
