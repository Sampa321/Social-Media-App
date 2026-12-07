import React, { useEffect, useState } from 'react'

export default function Home() {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  const [user, setUser] = useState({})
  
  useEffect(() =>{
    fetch(BACKEND_URL + "/user/profile",{
      credentials : "include"
    })
    .then((res) => res.json())
    .then((res) => {
      if(res.success == false)
      {
        alert(res.message)
      }
      else{
        setUser(res.user)
      }
    })
  }, [])
  console.log(user);
  

  return (
    <div  className="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-white transition-colors duration-300 p-8">
      <div className='max-w-md mx-auto bg-white dark:bg-gray-900 shadow-lg rounded-xl p-6 transition-colors duration-300'>
        <h1 className='text-2xl font-bold mb-6 text-purple-600 dark:text-purple-400'>
          Welcome to Meetly
        </h1>

        <div className='space-y-4'>
            <div>
              <span className='font-semibold'>Name : </span>
              <span className='ml-2'>{user.name || "Loading..."}</span>
            </div>
            <div>
              <span className='font-semibold'>email : </span>
              <span className='ml-2'>{user.email || "Loading..."}</span>
            </div>
            <div>
              <span className='font-semibold'>User image :</span>
              {
                user.image && (
                  <img src={user.image} alt="User Profile" className='h-20 w-20 rounded-full object-cover mt-3'/>
                )
              }
            </div>
        </div>
          
         
      </div>
    </div>
  )
} 


