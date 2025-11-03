import {Box, Button, Card, FormControlLabel, TextField, Typography, Checkbox} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function LoginPage() {
    const navigate = useNavigate();

    const handleLogin = () => navigate("/");

    useEffect(() => {
        const vids = document.querySelectorAll("video");
        vids.forEach(v => v.play().catch(() => {}));
    }, []);

    return (
        <Box
            sx={{
                height: "100vh",
                width: "100vw",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden"
            }}
        >
            {/* Fond vidéo */}
            <Box
                sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    zIndex: -1,
                    overflow: "hidden"
                }}
            >
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                >
                    <source src="/videos/Background3.mp4" type="video/mp4" />
                </video>
            </Box>

            {/* Carte Login */}
            <Card
                sx={{
                    width: 440, // ✅ plus large
                    p: 5, // ✅ padding augmenté
                    borderRadius: "28px",
                    textAlign: "center",
                    background: "rgba(0,0,0,0.35)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 0 45px rgba(120,0,255,0.45)",
                }}
            >
                <Typography variant="h4" sx={{ fontWeight: "bold", mb: 5, color: "white" }}>
                    Login
                </Typography>

                {/* Email */}
                <Box sx={{ mb: 4 }}>
                    <Typography sx={{ color: "white", mb: 1, textAlign: "left", fontWeight: "bold" }}>
                        Email
                    </Typography>
                    <TextField
                        fullWidth
                        variant="standard"
                        InputProps={{ sx: { color: "white" } }}
                        sx={{
                            "& .MuiInput-underline:before": { borderBottomColor: "white" },
                            "& .MuiInput-underline:hover:before": { borderBottomColor: "white" },
                            "& .MuiInput-underline:after": { borderBottomColor: "white" }
                        }}
                    />
                </Box>

                {/* Password */}
                <Box sx={{ mb: 4 }}>
                    <Typography sx={{ color: "white", mb: 1, textAlign: "left", fontWeight: "bold" }}>
                        Password
                    </Typography>
                    <TextField
                        fullWidth
                        type="password"
                        variant="standard"
                        InputProps={{ sx: { color: "white" } }}
                        sx={{
                            "& .MuiInput-underline:before": { borderBottomColor: "white" },
                            "& .MuiInput-underline:hover:before": { borderBottomColor: "white" },
                            "& .MuiInput-underline:after": { borderBottomColor: "white" }
                        }}
                    />
                </Box>

                {/* Remember + Forgot */}
                <Box
                    sx={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 4, // ✅ plus d'espace en dessous
                        px: 1 // ✅ léger padding pour équilibrer
                    }}
                >
                    <FormControlLabel
                        control={<Checkbox sx={{ color: "white" }} />}
                        label="Remember me"
                        sx={{ color: "white", fontSize: 14 }}
                    />

                    <Typography
                        sx={{
                            cursor: "pointer",
                            color: "white",
                            textDecoration: "underline",
                            textUnderlineOffset: "4px"
                        }}
                        onClick={() => navigate("/forgot")}
                    >
                        Forgot Password?
                    </Typography>
                </Box>

                {/* Button */}
                <Button
                    fullWidth
                    variant="contained"
                    sx={{
                        py: 1.5,
                        fontWeight: "bold",
                        borderRadius: "50px",
                        background: "white",
                        color: "black",
                        fontSize: 16,
                        mb: 3,
                        "&:hover": { background: "#ddd" }
                    }}
                    onClick={handleLogin}
                >
                    Log In
                </Button>

                <Typography
                    sx={{
                        cursor: "pointer",
                        color: "white",
                        textDecoration: "underline",
                        fontWeight: "bold",
                        textUnderlineOffset: "4px"
                    }}
                    onClick={() => navigate("/register")}
                >
                    Create an account
                </Typography>
            </Card>
        </Box>
    );
}
