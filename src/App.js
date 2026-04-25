import Login from "./components/auth/login";
import Register from "./components/auth/register";
import Header from "./components/header";
import Home from "./components/home";

import SearchUsers from "./components/friends/SearchUsers";
import FriendRequests from "./components/friends/FriendRequests";
import FriendsList from "./components/friends/FriendsList";

import { AuthProvider, useAuth } from "./contexts/authContext";
import { useRoutes, Navigate } from "react-router-dom";
import ViewProfile from "./components/friends/ViewProfile";
import UserFeed from "./components/friends/UserFeed";
import ChatBox from "./components/friends/ChatBox";

const AppRoutes = () => {
  const { currentUser } = useAuth();
  const userLoggedIn = !!currentUser; // boolean for user logged in status

  const routesArray = [
    {
      path: "/login",
      element: <Login />,
    },
    {
      path: "/register",
      element: <Register />,
    },
    {
      path: "/home",
      element: <Home />,
    },
    {
      path: "/search-users",
      element: userLoggedIn ? <SearchUsers /> : <Navigate to="/login" />,
    },
    {
      path: "/friend-requests",
      element: userLoggedIn ? <FriendRequests /> : <Navigate to="/login" />,
    },
    {
      path: "/friends",
      element: userLoggedIn ? <FriendsList /> : <Navigate to="/login" />,
    },
    {
      path: "/ViewProfile/:userId",
      element: userLoggedIn ? <ViewProfile /> : <Navigate to="/login" />,
    },
    {
      path: "/UserFeed",
      element: userLoggedIn ? <UserFeed /> : <Navigate to="/login" />,
    },
    {
      path: "/ChatBox",
      element: userLoggedIn ? <ChatBox /> : <Navigate to="/login" />,
    },
    {
      path: "*",
      element: userLoggedIn ? <Home /> : <Navigate to="/login" />,
    },
  ];

  return useRoutes(routesArray);
};

function App() {
  return (
    <AuthProvider>
      <Header />
      <div className="w-full h-screen flex flex-col">
        <AppRoutes />
      </div>
    </AuthProvider>
  );
}

export default App;
