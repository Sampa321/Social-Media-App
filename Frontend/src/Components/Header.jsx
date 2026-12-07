 
import { Link, useLocation } from 'react-router-dom' 
import {Sun, Moon} from "lucide-react"
import {useTheme} from "../Context/ThemeContext"

export default function Header() {
    const location = useLocation()

    const {darkMode, toggleTheme} = useTheme();

    const items = [
        { name: "Home", path: "/" },
        { name: "Feeds", path: "/feeds" },
        { name: "Chat", path: "/chat" },
        { name: "Login", path: "/login" },
        { name: "Logout", path: "/logout" },
    ]

    return (
        <div className='h-16 bg-gray-200 dark:bg-gray-900 text-gray-900 dark:text-white flex justify-between items-center transition-colors'>
            <div className='text-3xl font-serif hover:bg-purple-500 px-3 py-2 rounded-lg hover:cursor-pointer'>Meetly</div>
            <div>
                <ul className='flex justify-evenly gap-5 items-center mr-5'>
                    {
                        items.map((item, idx) =>
                            <Link key={idx} to={item.path}><div className={`text-xl hover:bg-gray-700 px-2 py-2 rounded-lg hover:cursor-pointer text-white ${location.pathname == item.path ? "bg-blue-700" : "bg-gray-600"}`}>{item.name}</div></Link>)
                    }


                    {/* Theme Toggle */}
                    <button onClick={toggleTheme} className='p-2 rounded-full bg-gray-300 dark:bg-gray-600 transition-colors' aria-label='Toggle theme'>{darkMode ? <Sun size={22} className='text-yellow-400'/> : <Moon size={22} className='text-gray-800 dark:text-white'/>}</button>
                </ul>
                     
            </div>
        </div>
    )
}
