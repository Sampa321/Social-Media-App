 
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom"; 


export default function Signup() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); 
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();


  async function register(e) {
    e.preventDefault();
    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

    if(!name.trim() || !email.trim() || !password)
    {
        alert("Please fill all fields!!");
        return;
    }

    if(password.length < 5)
    {
      alert("Password must contains at least 5 characters!!");
      return;
    }

    try{
      setLoading(true);
      const res = await fetch(BACKEND_URL+"/auth/signup",{
        method: "POST",
        headers : {'Content-Type' : 'application/json'},
        body : JSON.stringify({
          name, email, password
        })
      })
      const data = await res.json()
      alert(data.message)
     
      if(res.ok && data.success)
      {
        alert("Signup Successfully!!");
        setName("");
        setEmail("");
        setPassword("");
        navigate("/login");
      }
      else{
        alert("signup failed!!");
      }
    }
    catch(error)
    {
      console.log(error);
      alert("Unable to connect to server!!");
    }
    finally{
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[90vh] flex justify-center items-center px-4 bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
      <div className="bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 w-full max-w-[340px] py-6 px-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-white">
          Create Account
        </h2>

         <form onSubmit={register}>

                    <input
                        className="w-full border mt-1 bg-gray-50 dark:bg-gray-800 mb-3 border-gray-300 dark:border-gray-700 outline-none rounded-lg py-2.5 px-3 dark:text-white"
                        type="text"
                        placeholder="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                    <input
                        className="w-full border mt-1 bg-gray-50 dark:bg-gray-800 mb-3 border-gray-300 dark:border-gray-700 outline-none rounded-lg py-2.5 px-3 dark:text-white"
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                        className="w-full border mt-1 bg-gray-50 dark:bg-gray-800 mb-3 border-gray-300 dark:border-gray-700 outline-none rounded-lg py-2.5 px-3 dark:text-white"
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />


                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mb-3 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-400 transition-all active:scale-95 py-2.5 rounded-lg text-white font-medium cursor-pointer"
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

        <p className="text-center mt-4">
          Already have an account?{" "}
          <Link to={"/login"} className="text-blue-500  underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
     
