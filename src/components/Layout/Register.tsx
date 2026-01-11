import { useState } from "react";
import {
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    TextField,
    Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabase";

const Register = () => {
    const navigate = useNavigate();
    const [errors, setErrors] = useState<any>({});
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleRegister = async () => {
        const errors: any = {};

        if (!form.first_name) errors.first_name = "First name required";
        if (!form.last_name) errors.last_name = "Last name required";
        if (!form.email) errors.email = "Email required";
        if (!form.password) errors.password = "Password required";
        if (form.password !== form.confirmPassword)
            errors.confirmPassword = "Passwords do not match";

        setErrors(errors);

        if (Object.keys(errors).length !== 0) return;

        try {
            // Create supabase auth user
            const { data: authData, error: authError } =
                await supabase.auth.signUp({
                    email: form.email.trim().toLowerCase(),
                    password: form.password,
                });

            if (authError) {
                alert(authError.message);
                return;
            }

            const user = authData.user;
            if (!user) {
                alert("Failed to register user");
                return;
            }

            // Insert profile into your profiles table (UUID MUST MATCH)
            const { error: profileError } = await supabase.from("profiles").insert([
                {
                    id: user.id,
                    first_name: form.first_name,
                    last_name: form.last_name,
                    email: form.email.trim().toLowerCase(),
                    city: "",
                    gender: "",
                    relationship: "",
                    birthday: null,
                    languages: [],
                },
            ]);

            if (profileError) {
                console.error(profileError);
                alert("Failed to create profile");
                return;
            }

            alert("Registration successful! Please login.");
            navigate("/login");
        } catch (err) {
            console.error(err);
            alert("Failed to register");
        }
    };

    return (
        <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="100vh"
            bgcolor="#f5f5f5"
        >
            <Card sx={{ width: 400 }}>
                <CardContent>
                    <Typography variant="h5" gutterBottom>
                        Create Account
                    </Typography>

                    <TextField
                        fullWidth
                        label="First Name"
                        name="first_name"
                        margin="normal"
                        value={form.first_name}
                        onChange={handleChange}
                        error={!!errors.first_name}
                        helperText={errors.first_name}
                    />

                    <TextField
                        fullWidth
                        label="Last Name"
                        name="last_name"
                        margin="normal"
                        value={form.last_name}
                        onChange={handleChange}
                        error={!!errors.last_name}
                        helperText={errors.last_name}
                    />

                    <TextField
                        fullWidth
                        label="Email"
                        name="email"
                        margin="normal"
                        value={form.email}
                        onChange={handleChange}
                        error={!!errors.email}
                        helperText={errors.email}
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        name="password"
                        type="password"
                        margin="normal"
                        value={form.password}
                        onChange={handleChange}
                        error={!!errors.password}
                        helperText={errors.password}
                    />

                    <TextField
                        fullWidth
                        label="Confirm Password"
                        name="confirmPassword"
                        type="password"
                        margin="normal"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword}
                    />
                </CardContent>

                <CardActions sx={{ justifyContent: "space-between", p: 2 }}>
                    <Button variant="text" onClick={() => navigate("/login")}>
                        Back to Login
                    </Button>
                    <Button variant="contained" onClick={handleRegister}>
                        Register
                    </Button>
                </CardActions>
            </Card>
        </Box>
    );
};

export default Register;
