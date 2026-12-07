import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
export default function Login() {
 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [Loading, setLoading] = useState(false);
  
  const navigate = useNavigate(); //Used when you want to navigate programmatically, such as after successful login, logout, or form submission.
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  
  async function loggedIn(e) {
     e.preventDefault();
     if(!email.trim() || !password)
     {
      alert("Please enter email and password!!");
      return;
     }
      
       try {
          setLoading(true);
          const res  = await fetch(BACKEND_URL +"/auth/login", {
            method : 'POST',
            credentials :"include",
            headers: { 'Content-Type': 'application/json' },
            body : JSON.stringify( {
                email : email.trim(), password 
            })
          })
          const data = await res.json()
          alert(data.message)
              
          if(res.ok && data.success)
          {
            setEmail(""),
            setPassword(""),
            navigate("/");
          }
       } catch (error) {
        console.log(error); 
        alert("Unable to connect to server");       
       }
       finally{
        setLoading(false);
       }
      }

  return (
    <div className="min-h-[90vh] flex justify-center items-center px-4 bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
      <div className="bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 w-full max-w-[340px] mx-4 p-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-white">
          Log In
        </h2>

        <form onSubmit={loggedIn}>
            <label className="block mb-1 font-medium">Email </label>
            <input
            className="w-full border border-gray-300 dark:border-gray-700 dark:text-white outline-none rounded py-2.5 px-3 mb-4 focus:ring-2 focus:ring-indigo-500"
            type="email"
            placeholder="Enter Your email"
            required
            value={email}
            onChange={(e)=> setEmail(e.target.value)}
          />

          <label className="block mb-1 font-medium">Password</label>
           <input
          className="w-full border border-gray-300 dark:border-gray-700 dark:text-white outline-none rounded py-2.5 px-3 mb-4 focus:ring-2 focus:ring-indigo-500"
          type="password"
          placeholder="Enter Your Password"
          required
           value={password}
          onChange={(e)=> setPassword(e.target.value)}
        />


          <button type="submit" disabled={Loading} className="w-full mb-3 bg-indigo-500 hover:bg-indigo-600
          disabled:bg-indigo-400 transition-all active:scale-95 py-2.5 rounded text-white font-medium cursor-pointer disabled:cursor-not-allowed">
          {Loading ? "Logging in..." : "Log In"} 
        </button>
        </form>

        

        <p className="text-center mt-4">
          Don't have an account?{" "}
          <Link to={"/signup"} className="text-indigo-500 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}