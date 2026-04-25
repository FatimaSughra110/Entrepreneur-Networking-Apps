import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/authContext';
import { doSignOut } from '../../firebase/auth';

const Header = () => {
  const navigate = useNavigate();
  const { userLoggedIn } = useAuth();

  return (
    <nav className='flex justify-between items-center px-4 w-full z-20 fixed top-0 left-0 h-16 border-b' style={{ backgroundColor: '#DAD0B0' }}>

      {/* Left: Logo and App Name */}
      <div className="flex items-center">
        <img src="/qaim.png" alt="Logo" className="h-14 w-auto mr-4" />
        <span className="text-4xl font-serif font-extrabold tracking-wider text-gray-800 text-color-whitea">Qaim</span>
      </div>

      {/* Right: Navigation Buttons */}
      <div className='flex gap-x-6 items-center'>

        {userLoggedIn ? (
          <>
            {/* Profile */}
    <Link to="/" className="flex flex-col items-center text-xs text-gray-700 hover:text-gray-900"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-6 h-6 mb-1"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M5.121 17.804A9.004 9.004 0 0112 15c2.003 0 3.847.66 5.293 1.764M15 11a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
      Profile
    </Link>
            {/* Feed */}
    <Link to="UserFeed" className="flex flex-col items-center text-xs text-gray-700 hover:text-gray-900">
      <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7m-9 2v7m4 0v-7m5 7h2a2 2 0 002-2v-5a2 2 0 00-2-2h-2.5" />
      </svg>
      Home
    </Link>
            {/* Search Users */}
            <Link to="/search-users" className="flex flex-col items-center text-xs text-gray-700 hover:text-gray-900">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35m1.42-5.58a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search
            </Link>

            {/* Friend Requests */}
            <Link to="/friend-requests" className="flex flex-col items-center text-xs text-gray-700 hover:text-gray-900">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9a3 3 0 11-6 0 3 3 0 016 0zm-3 4v2m-4 4H7a2 2 0 01-2-2v-1a2 2 0 012-2h4" />
              </svg>
              Requests
            </Link>

            {/* Friend List */}
            <Link to="/friends" className="flex flex-col items-center text-xs text-gray-700 hover:text-gray-900">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87M12 12a4 4 0 100-8 4 4 0 000 8z" />
              </svg>
              Connections
            </Link>
            
            {/* Chat */}
<Link
  to="/ChatBox"
  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black transition"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8s-9-3.582-9-8 4.03-8 9-8 9 3.582 9 8z"
    />
  </svg>
  <span>Chat</span>
</Link>

{/* Logout */}
<button
  onClick={() => {
    doSignOut().then(() => navigate('/login'));
  }}
  className="flex flex-col items-center text-white bg-red-500 hover:bg-red-700 px-3 py-2 rounded text-xs"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-6 h-6 mb-1"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 11-4 0v-1m0-4V9a2 2 0 114 0v1"
    />
  </svg>
  Logout
</button>

          </>
        ) : (
          <>
            <Link className='text-sm text-gray-700 hover:underline' to={'/login'}>Login</Link>
            <Link className='text-sm text-gray-700 hover:underline' to={'/register'}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Header;
