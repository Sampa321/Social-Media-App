
import { useState, useEffect } from "react";
import { apiRequest } from "./Service/api.js";
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./Pages/Home.jsx";
import Login from "./Pages/Login.jsx";
import Logout from "./Pages/Logout.jsx";
import Signup from "./Pages/Signup.jsx";
import Header from "./Components/Header.jsx";
import Feeds from "./Pages/Feeds.jsx";
import Profile from "./Pages/Profile.jsx";
import Chat from "./Pages/Chat.jsx";
import Friends from "./Pages/Friends.jsx";
import PublicProfile from "./Pages/PublicProfile.jsx";
import FollowList from "./Pages/FollowList.jsx";
import Notifications from "./Pages/Notifications.jsx";

function ProtectedRoute({ user, children }) {
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default function App() {
    const [user, setUser] = useState(null);
    const [checkingUser, setCheckingUser] = useState(true);

    async function fetchUser() {
        try {
            const data = await apiRequest("/user/profile");

            if (data.success) {
                setUser(data.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            setUser(null);
            console.log("Authentication check:", error.message);
        } finally {
            setCheckingUser(false);
        }
    }

    useEffect(() => {
        fetchUser();
    }, []);

    if (checkingUser) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-600 dark:text-gray-300">
                    Checking authentication...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white transition-colors duration-300">

            <Header user={user} setUser={setUser} />

            <Routes>
                <Route path="/" element={<Home user={user} />} />

                <Route
                    path="/login"
                    element={<Login setUser={setUser} />}
                />

                <Route
                    path="/logout"
                    element={<Logout setUser={setUser} />}
                />

                <Route path="/signup" element={<Signup />} />

                <Route path="/feeds" element={<ProtectedRoute user={user}><Feeds user={user} /></ProtectedRoute>} />

                <Route path="/profile" element={<ProtectedRoute user={user}><Profile /></ProtectedRoute>} />

                <Route path="/chat" element={<ProtectedRoute user={user}><Chat /></ProtectedRoute>} />

                <Route path="/friends" element={<ProtectedRoute user={user}><Friends /></ProtectedRoute>} />

                <Route path="/users/:userId" element={<PublicProfile />} />

                <Route
                    path="/users/:userId/followers"
                    element={<FollowList />}
                />

                <Route
                    path="/users/:userId/following"
                    element={<FollowList />}
                />

                <Route
                    path="/notifications"
                    element={
                        <ProtectedRoute user={user}>
                            <Notifications />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </div>
    );
}
