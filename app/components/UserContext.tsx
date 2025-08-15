import { createContext, useContext } from "react";

interface User {
  id: number;
  name: string;
  email: string;
}

interface UserContextType {
  currentUser: User | null;
}

const UserContext = createContext<UserContextType>({ currentUser: null });

export function useCurrentUser() {
  return useContext(UserContext);
}

export { UserContext };