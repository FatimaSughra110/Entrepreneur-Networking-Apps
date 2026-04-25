import React, { useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/authContext';
import { doCreateUserWithEmailAndPassword } from '../../../firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../../firebase/firebase';

const Register = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { userLoggedIn } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    setErrorMessage('');
    setIsRegistering(true);

    try {
      const userCredential = await doCreateUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      // Save full name and gender to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        fullname: fullName,
        gender,
        email,
      });

      navigate('/home');
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsRegistering(false);
    }
  };

  if (userLoggedIn) {
    return <Navigate to="/home" replace />;
  }

  return (
    <main className="w-full h-screen flex items-center justify-center">
      <div className="w-96 text-gray-600 space-y-5 p-4 shadow-xl border rounded-xl">
        <div className="text-center mb-6">
          <br /><br /><br /><br />
          <h3 className="text-gray-800 text-xl font-semibold sm:text-2xl">Create a New Account</h3>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-bold">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full mt-2 px-3 py-2 text-gray-500 border rounded-lg outline-none bg-transparent focus:border-indigo-600 shadow-sm transition duration-300"
            />
          </div>

          <div>
            <label className="text-sm font-bold">Gender</label>
            <select
              required
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full mt-2 px-3 py-2 text-gray-500 border rounded-lg outline-none bg-transparent focus:border-indigo-600 shadow-sm transition duration-300"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-bold">Email</label>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-2 px-3 py-2 text-gray-500 border rounded-lg outline-none bg-transparent focus:border-indigo-600 shadow-sm transition duration-300"
            />
          </div>

          <div>
            <label className="text-sm font-bold">Password</label>
            <input
              type="password"
              autoComplete="new-password"
              required
              disabled={isRegistering}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-2 px-3 py-2 text-gray-500 border rounded-lg outline-none bg-transparent focus:border-indigo-600 shadow-sm transition duration-300"
            />
          </div>

          <div>
            <label className="text-sm font-bold">Confirm Password</label>
            <input
              type="password"
              autoComplete="off"
              required
              disabled={isRegistering}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full mt-2 px-3 py-2 text-gray-500 border rounded-lg outline-none bg-transparent focus:border-indigo-600 shadow-sm transition duration-300"
            />
          </div>

          {errorMessage && <p className="text-red-600 font-bold">{errorMessage}</p>}

          <button
            type="submit"
            disabled={isRegistering}
            className={`w-full px-4 py-2 text-white font-medium rounded-lg ${isRegistering ? 'bg-gray-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl transition duration-300'}`}
          >
            {isRegistering ? 'Signing Up...' : 'Sign Up'}
          </button>

          <div className="text-sm text-center">
            Already have an account?{' '}
            <Link to="/login" className="font-bold hover:underline">Continue</Link>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Register;
