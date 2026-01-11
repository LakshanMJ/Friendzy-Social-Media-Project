import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, CardActions, CardContent, CardMedia, Typography } from "@mui/material";
import { supabase } from "../../supabase";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError("");

    try {
      // Sign in with Supabase
      const { data: authData, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        setError("Invalid email or password");
        return;
      }

      // Fetch the profile for the logged in user
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .single();

      if (profileError || !profileData) {
        setError("Profile not found for this user");
        return;
      }

      // Save user + profile in the auth context
      loginUser({ auth: authData.user, profile: profileData });

      navigate("/"); // redirect to home
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    }
  };

  const handleCreateUser = () => {
    navigate("/register");
  };

  return (
    <Card
      sx={{
        maxWidth: 345,
        borderRadius: 3,
        boxShadow: 3,
        transition: "transform 0.2s ease, box-shadow 0.2s ease"
      }}
    >
      <CardMedia
        component="img"
        height="140"
        image="https://picsum.photos/400/200"
        alt="Random image"
      />

      <CardContent>
        <Typography gutterBottom variant="h5" component="div">
          Login
        </Typography>

        {error && (
          <Typography variant="body2" sx={{ color: "error.main", marginBottom: 2 }}>
            {error}
          </Typography>
        )}

        <input
          type="email"
          placeholder="Email"
          name="login-email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "80%", padding: "10px", marginBottom: "10px" }}
        />

        <input
          type="password"
          placeholder="Password"
          name="login-password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "80%", padding: "10px", marginBottom: "10px" }}
        />
      </CardContent>

      <CardActions>
        <Button size="small" variant="contained" onClick={handleSubmit}>
          Login
        </Button>
        <Button size="small" variant="outlined" onClick={handleCreateUser}>
          Join My App
        </Button>
      </CardActions>
    </Card>
  );
};

export default Login;
