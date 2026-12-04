import { createContext } from 'react'

// Who is logged in. Provided by AuthProvider, read with useAuth().
const AuthContext = createContext(null)

export default AuthContext
