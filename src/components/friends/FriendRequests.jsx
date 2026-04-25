import React, { useEffect, useState } from 'react';
import { db } from '../../firebase/firebase';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  addDoc, // ✅ import added here
} from 'firebase/firestore';
import { useAuth } from '../../contexts/authContext';
import ProfileCard from '../ProfileCard';
import './FriendsList.css';

const FriendRequests = () => {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, 'friendRequests'),
      where('to', '==', currentUser.uid),
      where('status', '==', 'pending')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRequests(reqs);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const acceptRequest = async (requestId, fromUserId) => {
    const requestRef = doc(db, 'friendRequests', requestId);
    await updateDoc(requestRef, { status: 'accepted' });

    await addDoc(collection(db, 'friends'), {
      user1: currentUser.uid,
      user2: fromUserId,
    });

    alert('Friend added!');
  };

  return (
    <div className="p-4">
      <br /><br /><br />
      <h2 className="text-xl font-bold mb-4">Connection Requests</h2>
      {requests.length === 0 ? (
        <p>No pending requests.</p>
      ) : (
        requests.map(req => (
          <div key={req.id} className="mb-4 border p-2 rounded shadow-sm">
            <ProfileCard userId={req.from} />
            <br /><br /><br /><button
              onClick={() => acceptRequest(req.id, req.from)}
              className="mt-2 px-4 py-1 text-white bg-green-600 rounded hover:bg-green-700"
            >
              Accept
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default FriendRequests;
