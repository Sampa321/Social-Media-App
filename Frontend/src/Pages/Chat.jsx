
import React, { useState, useEffect, useRef } from "react";
import { apiRequest } from "../Service/api";
import EmojiPicker from "emoji-picker-react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    Send,
    MoreVertical,
    Phone,
    Video,
    Paperclip,
    Smile,
    MessageCircle,
    Users,
    LoaderCircle,
    ArrowLeft,
    X,
    FileText
} from "lucide-react";

import socket from "../Service/socket";



export default function Chat() {
    const navigate = useNavigate();

    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);

    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");

    const [currentUserId, setCurrentUserId] = useState("");

    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const [onlineUsers, setOnlineUsers] = useState([]);
    const [unreadCounts, setUnreadCounts] = useState({});

    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);



    const selectedChatIdRef = useRef(null);

    useEffect(() => {
        selectedChatIdRef.current = selectedChat?._id
            ? String(selectedChat._id)
            : null;
    }, [selectedChat?._id]);


    // Fetch accepted friends
    useEffect(() => {

        async function fetchFriends() {
            try {
                setLoading(true);
                setError("");

                const [profileData, friendsData] = await Promise.all([
                    apiRequest("/user/profile"),
                    apiRequest("/connection/friends")
                ]);

                if (!profileData.success || !friendsData.success) {
                    throw new Error("Failed to load friends");
                }

                const currentId = profileData.user._id;
                setCurrentUserId(currentId);

                const friendsList = friendsData.friends.map(connection => {

                    const friend =
                        String(connection.fromUserId._id) === String(currentId)
                            ? connection.toUserId
                            : connection.fromUserId;

                    return {
                        ...friend,
                        connectionId: connection._id,
                        lastMessage: "Start a conversation",
                        time: "",
                        online: false
                    };
                });

                setChats(friendsList);

            } catch (error) {
                console.error("Fetch friends error:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchFriends();

    }, []);



    useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
        behavior: "smooth"
    });
}, [messages]);


    // Connect to Socket.IO and receive messages
    useEffect(() => {
        if (!currentUserId) return;

        socket.connect();

        function handleReceiveMessage(newMessage) {
            // Get sender ID safely
            const senderId = String(
                newMessage.senderId?._id ?? newMessage.senderId
            );

            // Get currently selected chat
            const activeChatId = selectedChatIdRef.current;

            // Check whether sender's chat is currently open
            const isChatOpen = activeChatId === senderId;

            console.log("📩 Received message:", newMessage);
            console.log("👤 Sender ID:", senderId);
            console.log("💬 Active Chat ID:", activeChatId);
            console.log("🔔 Is chat open:", isChatOpen);

            // Update last message preview
            setChats(prev =>
                prev.map(chat =>
                    String(chat._id) === senderId
                        ? {
                            ...chat,
                            lastMessage: newMessage.text ||
    (newMessage.media?.type === "image" ? "📷 Photo" :
        newMessage.media?.type === "video" ? "🎥 Video" :
            newMessage.media?.name || "📎 File"),
                            time: new Date(newMessage.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                            })
                        }
                        : chat
                )
            );

            // If conversation is open, add message to chat window
            if (isChatOpen) {
                setMessages(prev => {
                    const alreadyExists = prev.some(
                        msg => String(msg._id) === String(newMessage._id)
                    );

                    return alreadyExists
                        ? prev
                        : [...prev, newMessage];
                });
            } else {
                // Increase unread count
                setUnreadCounts(prev => {
                    const newCount = (prev[senderId] || 0) + 1;

                    console.log("🔔 Unread count:", newCount);

                    return {
                        ...prev,
                        [senderId]: newCount
                    };
                });
            }
        }

        // Handle socket connection error
        function handleSocketError(error) {
            console.error("Socket connection error:", error.message);
            setError("Real-time connection failed. Please check your login.");
        }





        // Handle initial online users
        function handleOnlineUsers(users) {
            console.log("📥 ONLINE USERS EVENT:", users);

            setOnlineUsers(users.map(String));
        }

        // Handle user coming online
        function handleUserOnline(userId) {
            console.log("🟢 USER ONLINE EVENT:", userId);

            setOnlineUsers(prev =>
                prev.includes(String(userId))
                    ? prev
                    : [...prev, String(userId)]
            );
        }

        // Handle user going offline
        function handleUserOffline(userId) {
            setOnlineUsers(prev =>
                prev.filter(id => id !== String(userId))
            );
        }

        // Register socket events
        socket.on("receiveMessage", handleReceiveMessage);
        socket.on("connect_error", handleSocketError);
        socket.on("getOnlineUsers", handleOnlineUsers);
        socket.on("userOnline", handleUserOnline);
        socket.on("userOffline", handleUserOffline);

        // Cleanup socket events
        return () => {
            socket.off("receiveMessage", handleReceiveMessage);
            socket.off("connect_error", handleSocketError);
            socket.off("getOnlineUsers", handleOnlineUsers);
            socket.off("userOnline", handleUserOnline);
            socket.off("userOffline", handleUserOffline);

            socket.disconnect();
        };
    }, [currentUserId]);




    // Fetch messages when selecting a friend
    useEffect(() => {

        if (!selectedChat?._id) {
            setMessages([]);
            return;
        }

        async function fetchMessages() {
            try {
                console.log("Selected Chat:", selectedChat);
                console.log("Selected Chat ID:", selectedChat?._id);
                setError("");

                const data = await apiRequest(`/chat/${selectedChat._id}`);

                if (data.success) {
                    setMessages(data.data || []);
                } else {
                    setError(data.message || "Failed to fetch messages");
                }

            } catch (error) {
                console.error("Fetch messages error:", error);
                setError(error.message);
            }
        }

        fetchMessages();

    }, [selectedChat?._id]);

    // Search friends
    const filteredChats = chats.filter(chat =>
        chat.name?.toLowerCase().includes(search.toLowerCase())
    );

    // Send message
    async function sendMessage(e) {
        e.preventDefault();

        if (!message.trim() || !selectedChat || sending) return;

        try {
            setSending(true);
            setError("");

            const data = await apiRequest("/chat/send", {
                method: "POST",
                body: JSON.stringify({
                    receiverId: selectedChat._id,
                    text: message.trim()
                })
            });

            if (data.success) {
                setMessages(prev => [...prev, data.data]);
                setMessage("");

                setChats(prev =>
                    prev.map(chat =>
                        chat._id === selectedChat._id
                            ? {
                                ...chat,
                                lastMessage: data.data.text,
                                time: new Date(data.data.createdAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                })
                            }
                            : chat
                    )
                );

            } else {
                setError(data.message || "Message could not be sent");
            }

        } catch (error) {
            console.error("Send message error:", error);
            setError(error.message);
        } finally {
            setSending(false);
        }
    }



    function handleFileSelect(e) {
        const file = e.target.files?.[0];

        if (!file) return;

        if (file.size > 25 * 1024 * 1024) {
            setError("File size must be less than 25 MB.");
            e.target.value = "";
            return;
        }

        setSelectedFile(file);
        setError("");
        e.target.value = "";
    }

    function addEmoji(emojiData) {
        setMessage(prev => prev + emojiData.emoji);
    }

    async function sendChatMessage(e) {
        e.preventDefault();

        if ((!message.trim() && !selectedFile) || !selectedChat || uploading) {
            return;
        }

        try {
            setUploading(true);
            setError("");

            const formData = new FormData();

            formData.append("receiverId", selectedChat._id);
            formData.append("text", message.trim());

            if (selectedFile) {
                formData.append("file", selectedFile);
            }

            const data = await apiRequest("/chat/send", {
                method: "POST",
                body: formData
            });

            if (data.success) {
                setMessages(prev => {
                    if (prev.some(msg => String(msg._id) === String(data.data._id))) {
                        return prev;
                    }

                    return [...prev, data.data];
                });

                setMessage("");
                setSelectedFile(null);
                setShowEmojiPicker(false);

                setChats(prev =>
                    prev.map(chat =>
                        String(chat._id) === String(selectedChat._id)
                            ? {
                                ...chat,
                                lastMessage: data.data.text ||
                                    (data.data.media?.type === "image" ? "📷 Photo" :
                                        data.data.media?.type === "video" ? "🎥 Video" :
                                            data.data.media?.name || "📎 File"),
                                time: new Date(data.data.createdAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                })
                            }
                            : chat
                    )
                );
            }

        } catch (error) {
            console.error("Send chat message error:", error);
            setError(error.message);
        } finally {
            setUploading(false);
        }
    }


    // Loading screen
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-950">
                <LoaderCircle className="animate-spin text-indigo-600" size={35} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 px-3 py-6 dark:bg-gray-950 sm:px-6">

            <div className="mx-auto flex h-[calc(100vh-120px)] max-w-7xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">

                {/* Sidebar */}
                <aside
                    className={`w-full border-r border-gray-200 dark:border-gray-800 md:w-80 md:flex-shrink-0 ${selectedChat ? "hidden md:flex" : "flex"
                        } flex-col`}
                >

                    <div className="border-b border-gray-200 p-5 dark:border-gray-800">

                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                                Messages
                            </h2>

                            <MessageCircle className="text-indigo-600" size={24} />
                        </div>

                        <div className="relative">
                            <Search
                                className="absolute left-3 top-3 text-gray-400"
                                size={18}
                            />

                            <input
                                type="text"
                                placeholder="Search conversations..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full rounded-xl bg-gray-100 py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white"
                            />
                        </div>

                    </div>

                    <div className="flex-1 overflow-y-auto">

                        {filteredChats.map(chat => (

                            <button
                                key={chat._id}
                                onClick={() => {
                                    setSelectedChat(chat);

                                    setUnreadCounts(prev => ({
                                        ...prev,
                                        [String(chat._id)]: 0
                                    }));
                                }}
                                className={`flex w-full items-center gap-3 border-b border-gray-100 p-4 text-left transition hover:bg-indigo-50 dark:border-gray-800 dark:hover:bg-gray-800 ${selectedChat?._id === chat._id
                                    ? "bg-indigo-50 dark:bg-gray-800"
                                    : ""
                                    }`}
                            >

                                <div className="relative flex-shrink-0">

                                    <img
                                        src={chat.image || "https://placehold.co/100x100"}
                                        alt={chat.name}
                                        className="h-12 w-12 rounded-full object-cover"
                                    />

                                    {onlineUsers.includes(String(chat._id)) && (
                                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500 dark:border-gray-900" />
                                    )}

                                </div>

                                <div className="min-w-0 flex-1">


                                    <div className="flex justify-between gap-2">
                                        <h3 className="truncate font-semibold text-gray-800 dark:text-white">
                                            {chat.name}
                                        </h3>

                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-gray-400">
                                                {chat.time}
                                            </span>

                                            {unreadCounts[String(chat._id)] > 0 && (
                                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-green-500 px-1 text-xs font-bold text-white">
                                                    {unreadCounts[String(chat._id)]}
                                                </span>
                                            )}
                                        </div>
                                    </div>


                                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                                        {chat.lastMessage}
                                    </p>

                                </div>

                            </button>

                        ))}

                        {filteredChats.length === 0 && (
                            <p className="p-5 text-center text-sm text-gray-500">
                                No conversations found.
                            </p>
                        )}

                    </div>

                </aside>

                {/* Chat Window */}
                <section
                    className={`${selectedChat ? "flex" : "hidden md:flex"
                        } min-w-0 flex-1 flex-col`}
                >

                    {selectedChat ? (
                        <>

                            {/* Chat Header */}
                            <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">

                                <div className="flex items-center gap-3">

                                    <button
                                        onClick={() => setSelectedChat(null)}
                                        className="mr-1 text-gray-500 md:hidden"
                                    >
                                        ←
                                    </button>

                                    <img
                                        src={selectedChat.image || "https://placehold.co/100x100"}
                                        alt={selectedChat.name}
                                        onClick={() => navigate(`/users/${selectedChat._id}`)}
                                        className="h-11 w-11 cursor-pointer rounded-full object-cover hover:opacity-80"
                                    />

                                    <div>

                                        <h3 className="font-bold text-gray-800 dark:text-white">
                                            {selectedChat.name}
                                        </h3>

                                        <p
                                            className={`text-xs ${onlineUsers.includes(String(selectedChat._id))
                                                ? "text-green-500"
                                                : "text-gray-400"
                                                }`}
                                        >
                                            {onlineUsers.includes(String(selectedChat._id))
                                                ? "Online"
                                                : "Offline"}
                                        </p>

                                    </div>

                                </div>

                                <div className="flex items-center gap-4 text-gray-500">
                                    <Phone size={19} className="cursor-pointer hover:text-indigo-600" />
                                    <Video size={21} className="cursor-pointer hover:text-indigo-600" />
                                    <MoreVertical size={21} className="cursor-pointer" />
                                </div>

                            </div>

                            {/* Messages */}
                            <div className="flex-1 space-y-5 overflow-y-auto bg-gray-50 p-5 dark:bg-gray-950">

                                <div className="text-center">
                                    <span className="rounded-full bg-gray-200 px-4 py-1 text-xs text-gray-500 dark:bg-gray-800">
                                        Conversation
                                    </span>
                                </div>

                                {error && (
                                    <p className="rounded-lg bg-red-100 p-3 text-center text-sm text-red-600">
                                        {error}
                                    </p>
                                )}

                                {messages.length === 0 ? (
                                    <p className="py-10 text-center text-sm text-gray-500">
                                        No messages yet. Say hello!
                                    </p>
                                ) : (
                                    messages.map(msg => {
const senderId = msg.senderId?._id ?? msg.senderId;
                                        const isMine =
                                            String(senderId) === String(currentUserId);

                                        return (
                                            <div
                                                key={msg._id}
                                                className={`flex ${isMine ? "justify-end" : "justify-start"
                                                    }`}
                                            >


                                                <div
                                                    className={`max-w-[80%] rounded-2xl px-4 py-3 sm:max-w-[65%] ${isMine
                                                            ? "rounded-br-sm bg-indigo-600 text-white"
                                                            : "rounded-bl-sm bg-white text-gray-800 shadow-sm dark:bg-gray-800 dark:text-white"
                                                        }`}
                                                >
                                                    {msg.text && (
                                                        <p className="break-words whitespace-pre-wrap text-sm">
                                                            {msg.text}
                                                        </p>
                                                    )}

                                                    {msg.media?.url && (
                                                        <div className="mt-2">

                                                            {msg.media.type === "image" && (
                                                                <a href={msg.media.url} target="_blank" rel="noreferrer">
                                                                    <img
                                                                        src={msg.media.url}
                                                                        alt="Shared image"
                                                                        className="max-h-72 max-w-full rounded-xl object-contain"
                                                                    />
                                                                </a>
                                                            )}

                                                            {msg.media.type === "video" && (
                                                                <video
                                                                    src={msg.media.url}
                                                                    controls
                                                                    className="max-h-72 max-w-full rounded-xl"
                                                                />
                                                            )}

                                                            {msg.media.type === "file" && (
                                                                <a
                                                                    href={msg.media.url}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="flex items-center gap-2 rounded-lg bg-black/10 p-3 underline"
                                                                >
                                                                    <FileText size={22} />
                                                                    <span className="break-all text-sm">
                                                                        {msg.media.name || "Download file"}
                                                                    </span>
                                                                </a>
                                                            )}

                                                        </div>
                                                    )}

                                                    <div ref={messagesEndRef} />

                                                    <p className={`mt-1 text-right text-[10px] ${isMine ? "text-indigo-200" : "text-gray-400"
                                                        }`}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], {
                                                            hour: "2-digit",
                                                            minute: "2-digit"
                                                        })}
                                                    </p>
                                                </div>

                                            </div>
                                        );
                                    })
                                )}

                            </div>



                            <form
                                onSubmit={sendChatMessage}
                                className="relative border-t border-gray-200 p-4 dark:border-gray-800"
                            >
                                {showEmojiPicker && (
                                    <div className="absolute bottom-20 left-4 z-50">
                                        <EmojiPicker onEmojiClick={addEmoji} />
                                    </div>
                                )}

                                {selectedFile && (
    <div className="mb-3 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">

        {/* Image preview */}
        {selectedFile.type.startsWith("image/") ? (
            <img
                src={URL.createObjectURL(selectedFile)}
                alt="Selected preview"
                className="h-20 w-20 rounded-lg object-cover"
            />
        ) : selectedFile.type.startsWith("video/") ? (
            <video
                src={URL.createObjectURL(selectedFile)}
                className="h-20 w-20 rounded-lg object-cover"
                controls
            />
        ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-indigo-100 dark:bg-gray-700">
                <FileText size={30} className="text-indigo-600" />
            </div>
        )}

        {/* File name */}
        <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-800 dark:text-white">
                {selectedFile.name}
            </p>
            <p className="text-xs text-gray-500">
                {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
        </div>

        {/* Remove button */}
        <button
            type="button"
            onClick={() => setSelectedFile(null)}
            className="rounded-full p-2 text-red-500 hover:bg-red-100 dark:hover:bg-gray-700"
            title="Remove file"
        >
            <X size={20} />
        </button>

    </div>
)}

                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    accept="image/*,video/mp4,video/webm,video/quicktime,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip"
                                    className="hidden"
                                />

                                <div className="flex items-center gap-3">

                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-gray-500 hover:text-indigo-600"
                                    >
                                        <Paperclip size={22} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowEmojiPicker(prev => !prev)}
                                        className="text-gray-500 hover:text-indigo-600"
                                    >
                                        <Smile size={22} />
                                    </button>

                                    <input
                                        type="text"
                                        placeholder="Type your message..."
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        className="min-w-0 flex-1 rounded-full bg-gray-100 px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white"
                                    />

                                    <button
                                        type="submit"
                                        disabled={(!message.trim() && !selectedFile) || uploading}
                                        className="rounded-full bg-indigo-600 p-3 text-white disabled:opacity-50"
                                    >
                                        {uploading
                                            ? <LoaderCircle size={19} className="animate-spin" />
                                            : <Send size={19} />
                                        }
                                    </button>
                                </div>
                            </form>


                             

                               
                                     

                        </>
                    ) : (

                        <div className="flex flex-1 flex-col items-center justify-center text-center">

                            <Users size={55} className="mb-4 text-indigo-400" />

                            <h2 className="text-xl font-bold text-gray-700 dark:text-white">
                                Select a conversation
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Choose a friend to start chatting.
                            </p>

                        </div>

                    )}

                </section>

            </div>

        </div>
    );
}
