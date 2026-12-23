import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../Service/api';

export default function Logout({setUser}) {
  const navigate = useNavigate();
   const logoutStarted = useRef(false);  // prevent duplicate api calls
  useEffect(() => {
     if (logoutStarted.current) return;

      logoutStarted.current = true;
    async function logoutWork() {
      try {
        const data = await apiRequest("/auth/logout", {
          method: 'POST'
        })  
        alert(data.message || "Logged out successfully!")
      } catch (error) {
        console.error("Logout failed:", error);
        alert(error.message || "Logout failed!");
      } finally{
        setUser(null);
         navigate("/login", {replace : true});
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