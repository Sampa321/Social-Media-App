
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sun, Moon, UserCircle, LogOut } from "lucide-react";
import { useTheme } from "../Context/ThemeContext";


export default function Header({ user, setUser }) {
    console.log("Header user:", user);
    const location = useLocation();
    const navigate = useNavigate();

    const { darkMode, toggleTheme } = useTheme();
    const [profileOpen, setProfileOpen] = useState(false);

    const items = [
        { name: "Home", path: "/" },
        { name: "Feeds", path: "/feeds" },
        { name: "Chat", path: "/chat" },
        ...(!user ? [{ name: "Login", path: "/login" }] : []),

    ];

    const handleLogout = () => {
        setProfileOpen(false);
        navigate("/login");
    };

    return (
        <div className="h-16 bg-gray-200 dark:bg-gray-900 text-gray-900 dark:text-white flex justify-between items-center px-4 transition-colors">

            <Link to="/" className="text-3xl font-serif hover:bg-purple-500 px-3 py-2 rounded-lg">
                Meetly
            </Link>

            <div className="flex gap-5 items-center">
                {items.map((item) => (
                    <Link key={item.path} to={item.path}>
                        <div className={`text-lg px-3 py-2 rounded-lg cursor-pointer text-white ${location.pathname === item.path
                                ? "bg-blue-700"
                                : "bg-gray-600 hover:bg-gray-700"
                            }`}>
                            {item.name}
                        </div>
                    </Link>
                ))}

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-full bg-gray-300 dark:bg-gray-600"
                    aria-label="Toggle theme"
                >
                    {darkMode
                        ? <Sun size={22} className="text-yellow-400" />
                        : <Moon size={22} className="text-gray-800 dark:text-white" />
                    }
                </button>

                {/* Profile icon on right side */}
                {user && (
                    <div className="relative">
                        <button
                            onClick={() => setProfileOpen(!profileOpen)}
                            className="p-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white"
                            aria-label="Open Profile menu"
                        >
                            {user.image ? (
                                <img
                                    src={user.image}
                                    alt="Profile"
                                    className="w-7 h-7 rounded-full object-cover"
                                />
                            ) : (
                                <UserCircle size={26} />
                            )}
                        </button>

                        {profileOpen && (
                            <div className="absolute right-0 top-12 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-lg border dark:border-gray-700 z-50">

                                <Link
                                    to="/profile"
                                    onClick={() => setProfileOpen(false)}
                                    className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                    My Profile
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 w-full px-4 py-3 text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                    <LogOut size={18} />
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                )}

            </div>
        </div>
    );
}
