import {createContext, useContext, useState, useEffect, children} from 'react'

const ThemeContext = createContext();

export function ThemeProvider({children})
 {
    const [darkMode, setDarkMode] = useState(() =>{
        return localStorage.getItem("theme") === "dark";
    });


    useEffect(() =>{
        document.documentElement.classList.toggle("dark", darkMode);
        document.body.style.backgroundColor = darkMode? "#030712" : "#ffffff";
        document.body.style.color = darkMode ? "#ffffff" : "#111827";
        localStorage.setItem("theme", darkMode ? "dark" : "light");
    }, [darkMode])


    function toggleTheme(){
        setDarkMode(!darkMode);
    }
  return ( 
       <ThemeContext.Provider value={{darkMode, toggleTheme}}>
            {children}
       </ThemeContext.Provider>


  )
}

export function useTheme(){
    return useContext(ThemeContext);
}
