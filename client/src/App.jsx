import "./App.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";
import { useState } from "react";
import Regional from "./Pages/Regional";
import { socket } from "./utils/utils";

function App() {
    const [active, setActive] = useState(true);
    socket.on("connect", () => {
        console.log(socket.id);
        setActive(true);
    });
    socket.on("disconnect", (reason, details) => {
        console.log(reason, details);
        setActive(false);
    });

    return !active ? (
        <div className="w-screen h-screen flex flex-col justify-center items-center">
            <span className="loading loading-spinner loading-lg "></span>
            <p className="text-xl">Trying to connect to server...</p>
        </div>
    ) : (
        <Router>
            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/regional" replace={true} />}
                />
                <Route path="/regional" element={<Regional />} />
            </Routes>
            <ToastContainer />
        </Router>
    );
}

export default App;
