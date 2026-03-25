import { useMutation } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"

import type { Body_login_login_access_token as AccessToken } from "@/client"

const isLoggedIn = () => {
  return true
}

const useAuth = () => {
  const navigate = useNavigate()

  const user = {
    id: "usr_admin_1",
    email: "admin@example.com",
    full_name: "Admin User",
    is_superuser: true,
  } as any

  const signUpMutation = useMutation({
    mutationFn: async (_data: any) => {
      return
    },
    onSuccess: () => {
      navigate({ to: "/login" })
    },
  })

  const login = async (data: AccessToken) => {
    if (!data.username || !data.password) {
      throw new Error("Missing credentials")
    }
    localStorage.setItem("access_token", "mock_access_token")
  }

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      navigate({ to: "/worklogs" })
    },
  })

  const logout = () => {
    localStorage.removeItem("access_token")
    navigate({ to: "/worklogs" })
  }

  return {
    signUpMutation,
    loginMutation,
    logout,
    user,
  }
}

export { isLoggedIn }
export default useAuth
