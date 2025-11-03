import type {ReactNode} from "react";
import { motion } from "framer-motion";

interface AnimatedPageProps {
    children: ReactNode;
}

export default function AnimatedPage({ children }: AnimatedPageProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            style={{ height: "100%" }}
        >
            {children}
        </motion.div>
    );
}

