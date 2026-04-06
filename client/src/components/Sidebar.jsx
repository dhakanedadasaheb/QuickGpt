import moment from 'moment'
import { useState } from "react"
import toast from 'react-hot-toast'
import { assets } from "../assets/assets"
import { useAppContext } from "../context/AppContext"

const Sidebar = ({ isMenuOpen, setIsMenuOpen }) => {
  const { setSelectedChat, chats, theme, setTheme, user, navigate ,createNewChat , axios , fetchUserChats , token , setToken,setChats} = useAppContext()
  const [search, setSearch] = useState('')
  const logout = ()=>{
    localStorage.removeItem('token')
    setToken(null)
    toast.success('Logged out successfully')
  }

  const deleteChat = async (e, chatId) => {
  try {
    e.stopPropagation();

    const confirmDelete = window.confirm("Are you sure you want to delete this chat?");
    if (!confirmDelete) return;

    const { data } = await axios.delete('/api/chat/delete', {
      data: { chatId },   // ✅ correct way to send body
      headers: { Authorization: token }
    });

    if (data.success) {
      setChats(prev => prev.filter(chat => chat._id !== chatId));
      await fetchUserChats();
      toast.success(data.message);
    }

  } catch (error) {
    toast.error(error.message);
  }
};

  return (
    <div
      className={`flex flex-col h-screen min-w-64 p-4
      dark:bg-gradient-to-b from-[#242124]/30 to-[#000000]/30
      border-r border-[#80609f]/20 backdrop-blur-3xl
      transition-all duration-500
      max-md:absolute max-md:top-0 max-md:left-0 z-50
      ${!isMenuOpen ? 'max-md:-translate-x-full' : 'max-md:translate-x-0'}`}
    >

      {/* Logo */}
      <img
        src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark}
        className="w-full max-w-40"
        alt="logo"
      />

      {/* New Chat Button */}
      <button onClick={createNewChat} className="flex justify-center items-center w-full py-1.5 mt-6
      text-white bg-gradient-to-r from-[#a456f7] to-[#3d81f6]
      text-xs rounded-md cursor-pointer">
        <span className="mr-2 text-lg">+</span> New Chat
      </button>

      {/* Search */}
      <div className="flex items-center gap-2 p-2 mt-3
      border border-gray-300 dark:border-white/15 rounded-md">
        <img src={assets.search_icon} alt="" className="w-3 not-dark:invert" />
        <input
          onChange={(e) => setSearch(e.target.value)}
          value={search}
          type="text"
          placeholder="Search"
          className="text-xs placeholder:text-gray-400 outline-none bg-transparent w-full"
        />
      </div>

      {/* Recent Chats */}
      {chats.length > 0 &&
        <p className="mt-4 text-xs text-gray-400">Recent Chats</p>
      }

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto mt-2 text-xs space-y-2 pr-1">
        {chats
          .filter((chat) =>
            chat.messages[0]
              ? chat.messages[0]?.content.toLowerCase().includes(search.toLowerCase())
              : chat.name.toLowerCase().includes(search.toLowerCase())
          )
          .map((chat) => (
            <div onClick={()=>{navigate('/'); setSelectedChat(chat); setIsMenuOpen(false)}}
              key={chat._id}
              className="p-2 px-3 dark:bg-[#57317c]/10
              border border-gray-200 dark:border-[#80609f]/10
              rounded-md cursor-pointer flex justify-between group"
            >
              <div>
                <p className="truncate w-full">
                  {chat.messages.length > 0
                    ? chat.messages[0].content.slice(0, 28)
                    : chat.name}
                </p>
                <p className="text-[10px] text-gray-400">
                  {moment(chat.updateAt).fromNow()}
                </p>
              </div>

              <img
                src={assets.bin_icon}
                className="hidden group-hover:block w-3 cursor-pointer not-dark:invert"
                alt=""
                onClick={e=> toast.promise(deleteChat(e , chat._id),{loading:'deleting...'})}
              />
            </div>
          ))}
      </div>

      {/* Bottom Section */}
      <div className="mt-6 space-y-3">

        {/* Community */}
        <div
          onClick={() => {navigate('/community'); setIsMenuOpen(false)}}
          className="flex items-center gap-2 p-2
          border border-gray-300 dark:border-white/15
          rounded-md cursor-pointer hover:scale-105 transition-all"
        >
          <img src={assets.gallery_icon} className="w-3.5 not-dark:invert" alt="" />
          <p className="text-xs">Community Images</p>
        </div>

        {/* Credits */}
        <div
          onClick={() => {navigate('/credits'); setIsMenuOpen(false)}}
          className="flex items-center gap-2 p-2
          border border-gray-300 dark:border-white/15
          rounded-md cursor-pointer hover:scale-105 transition-all"
        >
          <img src={assets.diamond_icon} className="w-3.5 dark:invert" alt="" />
          <div className="flex flex-col text-xs">
            <p>Credits: {user?.credits}</p>
            <p className="text-[10px] text-gray-400">
              Purchase credits
            </p>
          </div>
        </div>

        {/* Dark Mode */}
        <div className="flex items-center justify-between gap-2 p-2
        border border-gray-300 dark:border-white/15
        rounded-md cursor-pointer hover:scale-105 transition-all">

          <div className="flex items-center gap-2 text-xs">
            <img src={assets.theme_icon} className="w-3 not-dark:invert" alt="" />
            <p>Dark Mode</p>
          </div>

          <label className="relative inline-flex cursor-pointer">
            <input
              onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              type="checkbox"
              className="sr-only peer"
              checked={theme === 'dark'}
            />
            <div className="w-8 h-4 bg-gray-400 rounded-full peer-checked:bg-purple-600 transition-all"></div>
            <span className="absolute left-1 top-1 w-2.5 h-2.5 bg-white rounded-full transition-transform peer-checked:translate-x-4"></span>
          </label>
        </div>

      </div>

      {/* User Section */}
      <div className="flex items-center gap-3 p-3 mt-4
      border border-gray-300 dark:border-white/15
      rounded-md cursor-pointer group">
        <img src={assets.user_icon} className="w-7 rounded-full" alt="" />
        <p className="flex-1 text-sm dark:text-primary truncate">
          {user ? user.name : "Login your Account"}
        </p>
        {user &&
          <img onClick={logout}
            src={assets.logout_icon}
            className="h-5 cursor-pointer hidden not-dark:invert group-hover:block"
            alt=""
          />
        }
      </div>

      {/* Close Button (Mobile) */}
      <img
        onClick={() => setIsMenuOpen(false)}
        src={assets.close_icon}
        className="absolute top-3 right-3 w-5 h-5 cursor-pointer md:hidden not-dark:invert"
        alt=""
      />

    </div>
  )
}

export default Sidebar
