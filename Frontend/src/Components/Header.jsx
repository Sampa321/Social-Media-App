
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sun, Moon, UserCircle, LogIn, LogOut, Bell, House, Newspaper, MessageCircle, icons } from "lucide-react";
import { useTheme } from "../Context/ThemeContext";
import { apiRequest } from "../Service/api";

export default function Header({ user, setUser }) {
    console.log("Header user:", user);
    const location = useLocation();
    const navigate = useNavigate();

    const { darkMode, toggleTheme } = useTheme();
    const [profileOpen, setProfileOpen] = useState(false);



    const [notificationCount, setNotificationCount] = useState(0);

    useEffect(() => {
        if (!user) {
            setNotificationCount(0);
            return;
        }

        async function fetchUnreadNotifications() {
            try {
                const data = await apiRequest("/notification");

                if (data.success) {
                    const unreadCount = (data.notifications || []).filter(
                        notification => !notification.isRead
                    ).length;

                    setNotificationCount(unreadCount);
                }
            } catch (error) {
                console.error("Unread notification error:", error);
            }
        }

        fetchUnreadNotifications();

        const handleNotificationUpdate = () => {
            fetchUnreadNotifications();
        };

        window.addEventListener(
            "notificationsUpdated",
            handleNotificationUpdate
        );

        const interval = setInterval(
            fetchUnreadNotifications,
            10000
        );

        return () => {
            window.removeEventListener(
                "notificationsUpdated",
                handleNotificationUpdate
            );

            clearInterval(interval);
        };
    }, [user]);


    const items = [
        { name: "Home", path: "/", icon: House },
        { name: "Feeds", path: "/feeds", icon: Newspaper },
        { name: "Chat", path: "/chat", icon: MessageCircle },
        ...(!user ? [{ name: "Login", path: "/login", icon : LogIn }] : []),

    ];

    const handleLogout = () => {
        setProfileOpen(false);
        navigate("/logout");
    };

    return (
        <div className="h-16 bg-gray-200 dark:bg-gray-900 text-gray-900 dark:text-white flex justify-between items-center px-4 transition-colors">

            <Link to="/" className="text-3xl font-serif hover:bg-purple-500 px-3 py-2 rounded-lg">
                Meetly
            </Link>

            <div className="flex gap-5 items-center">
                {items.map((item) => {
                    const Icon = item.icon;

                    return (
                        <Link key={item.path} to={item.path}>
                            <div title={item.name}
                                className={`flex items-center gap-2 text-lg px-3 py-2 rounded-lg cursor-pointer text-white transition ${location.pathname === item.path
                                        ? "bg-blue-700"
                                        : "bg-gray-600 hover:bg-gray-700"
                                    }`}
                            >
                                {Icon && <Icon size={22} />}
                            </div>
                        </Link>
                    );
                })}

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



                {/* Notification Icon */}
                {user && (
                    <Link
                        to="/notifications"
                        className="relative p-2 rounded-full bg-gray-600 text-white hover:bg-blue-700"
                        title="Notifications"
                    >
                        <Bell size={24} />

                        {notificationCount > 0 && (
                            <span className="absolute top-0 right-0 z-50 flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-full bg-red-600 text-white text-xs font-bold shadow-lg">
                                {notificationCount > 99 ? "99+" : notificationCount}
                            </span>
                        )}
                    </Link>
                )}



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
