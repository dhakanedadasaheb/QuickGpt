import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { assets } from "../assets/assets"
import { useAppContext } from "../context/AppContext"
import Message from "./Message"

const Chatbox = () => {
   const { setSelectedChat, selectedChat, theme, navigate, user, axios, token, setUser } = useAppContext()
   const [messages , setMessages] = useState([])
   const [loading , setLoading] = useState(false)
   const [prompt , setPrompt] = useState('')
   const [mode , setMode] = useState('text')
   const [isPublished , setIsPublished] = useState(false)

   const onSubmit = async(e)=>{
    try {
      e.preventDefault()
      setLoading(true) // ✅ FIX

      if(!user){
        setLoading(false) // ✅ FIX
        return toast.error('login to send a message')
      }

      if(!selectedChat){
        setLoading(false) // ✅ FIX
        return toast.error('No chat selected')
      }

      const promptCopy = prompt
      setPrompt('')

      setMessages(prev=> [
        ...prev ,
        {role: 'user' , content: prompt, timestamp: Date.now() , isImage: false}
      ])

      const {data} = await axios.post(
        `/api/message/${mode}`,
        {chatId : selectedChat._id , prompt , isPublished},
        {headers : {Authorization : token}}
      )

      if(data.success){
        setMessages(prev=> [...prev , data.reply])

        if(mode === 'image'){
          setUser(prev=> ({...prev , credits: prev.credits - 2}))
        }else{
          setUser(prev=> ({...prev , credits: prev.credits - 1}))
        }
      }else{
        toast.error(data.message)
        setPrompt(promptCopy)
      }

    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false) // ✅ FIX
    }
   }

   useEffect(()=>{
    if(selectedChat){
      setMessages(selectedChat.messages)
    }
   },[selectedChat])

  return (
    <div className="flex-1 flex flex-col justify-between m-5 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40">

      {/* Chat Message  */}
      <div className=" flex-1 mb-5 overflow-y-scroll">
        {messages.length === 0 && (
          <div className=" h-full flex flex-col items-center justify-center gap-2 text-primary">
            <img src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark} className="w-full max-w-56 sm:max-w-68" alt="" />
            <p className=" mt-5 text-4xl sm:text-6xl text-center text-gray-400 dark:text-white">Ask me anything.</p>
          </div>
        )}

        {messages.map((message , index)=> (
          <Message key={index} message={message}/>
        ))}

        {/* Loader */}
        {loading && 
        <div className=" loader flex items-center gap-1.5">
          <div className=" w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce"></div>
          <div className=" w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce"></div>
          <div className=" w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce"></div>
        </div>
        }
      </div>

      {/* prompt input box */}
      <form 
        onSubmit={onSubmit}   // ✅ FIX
        className=" bg-primary/20 dark:bg-[#583c79]/30 border border-primary dark:border-[#80609f]/30 rounded-full w-full max-w-2xl p-3 pl-4 mx-auto flex gap-4 items-center"
      >
        <select onChange={(e)=>setMode(e.target.value)} value={mode} className=" text-sm pl-3 pr-2 outline-none">
          <option className=" dark:bg-purple-900" value="text">Text</option>
          <option className=" dark:bg-purple-900" value="image">Image</option>
        </select>

        <input 
          value={prompt}   // ✅ FIX
          onChange={(e)=>setPrompt(e.target.value)} 
          type="text" 
          placeholder="Type your prompt here" 
          className=" flex-1 w-full text-sm outline-none" 
          required
        />

        <button type="submit" disabled={loading}> {/* ✅ FIX */}
          <img src={loading ? assets.stop_icon : assets.send_icon} className=" w-8 cursor-pointer" alt="" />
        </button>
      </form>
    </div>
  )
}

export default Chatbox