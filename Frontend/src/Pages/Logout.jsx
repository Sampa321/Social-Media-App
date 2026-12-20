import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../Service/api';

export default function Logout({setUser}) {
  const navigate = useNavigate();

  useEffect(() => {
    async function logoutWork() {
      try {
        const data = await apiRequest("/auth/logout", {
          method: 'POST'
        }) 
         setUser(null);
        alert(data.message || "Logged out successfully!")
        navigate("/login");

      } catch (error) {
        console.error("Logout failed:", error);
        alert(error.message || "Logout failed!");
        navigate("/");
      } 
    }
    logoutWork();
  }, [setUser, navigate]);

  return (
    <div className="flex justify-center items-center h-[90vh]">
            <p className="text-lg font-semibold">
                Logging out...
            </p>
        </div>
  )
}