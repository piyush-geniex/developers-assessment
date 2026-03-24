const isLoggedIn = () => {
  return true
}

const useAuth = () => {
  return {
    user: {
      id: "admin-001",
      email: "admin@worklog.io",
      full_name: "Sarah Mitchell",
      is_superuser: true,
      is_active: true,
    },
    logout: () => {
      window.location.href = "/login"
    },
    loginMutation: {
      isPending: false,
      mutate: (_data: unknown) => {},
    },
  }
}

export { isLoggedIn }
export default useAuth
