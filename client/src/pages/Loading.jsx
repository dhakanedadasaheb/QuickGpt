import { useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useAppContext } from "../context/AppContext"

const Loading = () => {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { axios, token } = useAppContext()

  useEffect(()=>{

    const transactionId = params.get("transactionId")

    const verify = async () => {
      if (transactionId) {
        await axios.post(
          "/api/credit/verify",
          { transactionId },
          { headers: { Authorization: token } }
        )
      }
    }

    verify()

    const timeout = setTimeout(()=>{
      navigate('/')
    },8000)

    return ()=> clearTimeout(timeout)

  },[])

  return (
    <div className=" bg-gradient-to-b from-[#531b81] to-[#29184b] backdrop-opacity-60 flex items-center justify-center h-screen w-screen text-white text-2xl">
      <div className=" w-10 h-10 rounded-full border-3 border-white border-t-transparent animate-spin"></div>
    </div>
  )
}

export default Loading