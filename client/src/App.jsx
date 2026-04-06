import { useState } from "react"
import { Toaster } from "react-hot-toast"
import { Route, Routes, useLocation } from "react-router-dom"
import { assets } from "./assets/assets"
import './assets/prism.css'
import Chatbox from "./components/Chatbox"
import Sidebar from "./components/Sidebar"
import { useAppContext } from "./context/AppContext"
import Community from "./pages/Community"
import Credits from "./pages/Credits"
import Loading from "./pages/Loading"
import Login from "./pages/Login"

const App = () => {
  const {user , loadingUser} = useAppContext()
  const [isMenuOpen , setIsMenuOpen] = useState(false)
  const {pathname} = useLocation()

  if(pathname === '/loading' || loadingUser) return <Loading/>
  return (
    <>
    <Toaster />
    {!isMenuOpen && <img src={assets.menu_icon} className=" absolute top-3 left-3 w-8 h-8 cursor-pointer not-dark:invert" onClick={()=>setIsMenuOpen(true)}/>}
    {user ? ( <div className="dark:bg-gradient-to-b from-[#242124] to-[#000000] dark:text-white">
    <div className="flex h-screen w-screen">
      <Sidebar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}/>
      <Routes>
        <Route path="/" element={<Chatbox/>}/>
        <Route path="/credits" element={<Credits/>}/>
        <Route path="/community" element={<Community/>}/>
      </Routes>
    </div>
    </div>) : (
      <div className="dark:bg-gradient-to-b from-[#242124] to-[#000000] flex items-center justify-center h-screen w-screen">
        <Login/>
      </div>
    )}
   
      
    </>
  )
}

export default App
