import React from 'react'
import {Routes , Route} from "react-router-dom"
import Home from './Pages/Home.jsx'
import Login from './Pages/Login.jsx'
import Logout from './Pages/Logout.jsx'
import Signup from './Pages/Signup.jsx'
import Header from './Components/Header.jsx'


export default function App() {
  return (
    <div className='min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white transition-colors duration-300'> 
        <Header/>
      <Routes>
           <Route path='/' element={<Home/>}/>
           <Route path='/login' element={<Login/>}/>
           <Route path='/logout' element={<Logout/>}/>
           <Route path='/signup' element={<Signup/>}/>
      </Routes>
    </div>
  )
}