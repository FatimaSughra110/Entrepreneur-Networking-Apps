import React, { useEffect, useState } from 'react';
import { db } from '../../firebase/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../../contexts/authContext';
import ProfileCard from '../ProfileCard';
import './FriendsList.css';

const FriendsList = () => {
  const { currentUser } = useAuth();
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    if (!currentUser?.uid) return;

    // Query where current user is user1 and user2 is their friend
    const q = query(
      collection(db, 'friends'),
      where('user1', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const friendIds = snapshot.docs.map(doc => doc.data().user2);
      setFriends(friendIds);
    });

    return () => unsubscribe();
  }, [currentUser]);

  return (
    <div className="friends-page">
      <h2>My Connections</h2>
      {friends.length === 0 ? (
        <p className="loading-message">No Connections has been built yet.</p>
      ) : (
        <div className="friend-cards">
          {friends.map((friendId, index) => (
            <ProfileCard key={index} userId={friendId} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FriendsList;
