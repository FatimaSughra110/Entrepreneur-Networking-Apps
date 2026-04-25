import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/authContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/firebase';

const Profile = () => {
  const { currentUser } = useAuth();
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      const snap = await getDoc(doc(db, 'users', currentUser.uid));
      if (snap.exists()) setUserData(snap.data());
    };
    fetch();
  }, [currentUser]);

  if (!userData) return <p>Loading...</p>;

  return (
    <div>
      {userData.coverPhoto && (
        <img src={userData.coverPhoto} alt="Cover" className="w-full h-40 object-cover rounded-md" />
      )}
      <div className="flex items-center space-x-4 mt-4">
        <img
          src={userData.profilePhoto || '/default-avatar.png'}
          alt="Profile"
          className="w-16 h-16 object-cover rounded-full"
        />
        <h2 className="text-xl font-semibold">{userData.fullname}</h2>
      </div>
    </div>
  );
};

export default Profile;
