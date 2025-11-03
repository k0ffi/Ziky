import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "../App";
import LoginPage from "../components/LoginPage";

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/*" element={<App />} />
            </Routes>
        </BrowserRouter>
    );
}
