import {Box, Button, Card, TextField, Typography} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function ForgotPasswordPage() {
    const navigate = useNavigate();

    const handleReset = () => {
        // future: send reset email logic
        navigate("/login");
    };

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

            {/* Carte */}
            <Card
                sx={{
                    width: 440,
                    p: 5,
                    borderRadius: "28px",
                    textAlign: "center",
                    background: "rgba(0,0,0,0.30)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    boxShadow: "0 0 45px rgba(120,0,255,0.45)"
                }}
            >
                <Typography variant="h4" sx={{ fontWeight: "bold", mb: 5, color: "white" }}>
                    Reset Password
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

                {/* Submit */}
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
                    onClick={handleReset}
                >
                    Send Reset Link
                </Button>

                <Typography
                    sx={{
                        cursor: "pointer",
                        color: "white",
                        textDecoration: "underline",
                        fontWeight: "bold",
                        textUnderlineOffset: "4px"
                    }}
                    onClick={() => navigate("/login")}
                >
                    Back to Login
                </Typography>
            </Card>
        </Box>
    );
}
