import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import App from "../App";
import LoginPage from "../components/LoginPage";
import RegisterPage from "../components/RegisterPage";
import ForgotPasswordPage from "../components/ForgotPasswordPage";
import AnimatedPage from "../components/AnimatedPage";

function AnimatedRoutes() {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                <Route path="/login" element={<AnimatedPage><LoginPage /></AnimatedPage>} />
                <Route path="/register" element={<AnimatedPage><RegisterPage /></AnimatedPage>} />
                <Route path="/forgot" element={<AnimatedPage><ForgotPasswordPage /></AnimatedPage>} />
                <Route path="/*" element={<AnimatedPage><App /></AnimatedPage>} />
            </Routes>
        </AnimatePresence>
    );
}

export default function AppRouter() {
    return (
        <BrowserRouter>
            {/* ✅ Fond vidéo global */}
            <video
                autoPlay
                muted
                loop
                playsInline
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    objectFit: "cover",
                    zIndex: -1,
                    pointerEvents: "none"
                }}
            >
                <source src="/videos/Background3.mp4" type="video/mp4" />
            </video>

            <AnimatedRoutes />
        </BrowserRouter>
    );
}
