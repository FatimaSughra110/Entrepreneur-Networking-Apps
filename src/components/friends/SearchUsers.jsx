import React, { useState } from 'react';
import { db } from '../../firebase/firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { useAuth } from '../../contexts/authContext';
import ProfileCard from '../ProfileCard';

const SearchUsers = () => {
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    const q = query(
      collection(db, "users"),
      where("fullname", ">=", searchTerm),
      where("fullname", "<=", searchTerm + "\uf8ff")
    );

    const querySnapshot = await getDocs(q);
    const matchedUsers = [];
    querySnapshot.forEach((doc) => {
      if (doc.id !== currentUser.uid) {
        matchedUsers.push({ id: doc.id, ...doc.data() });
      }
    });

    setResults(matchedUsers);
  };

  const sendFriendRequest = async (receiverId) => {
    await addDoc(collection(db, 'friendRequests'), {
      from: currentUser.uid,
      to: receiverId,
      status: 'pending',
      timestamp: Date.now()
    });
    alert('Friend request sent!');
  };

  return (
    <div className="mt-20 px-4">
      <h2 className="text-2xl font-semibold mb-4">Search </h2>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Enter full name"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border px-3 py-2 rounded w-full"
        />
        <button onClick={handleSearch} className="bg-blue-600 text-white px-4 py-2 rounded">
          Search
        </button>
      </div>

      <div className="grid gap-4">
        {results.map((user) => (
          <div key={user.id} className="border p-3 rounded shadow">
            <ProfileCard user={user} />
            <button
              onClick={() => sendFriendRequest(user.id)}
              className="mt-2 bg-green-600 text-white px-4 py-2 rounded"
            >
              Send Friend Request
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchUsers;
