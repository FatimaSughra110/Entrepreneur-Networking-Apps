import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { Link } from 'react-router-dom';

const ProfileCard = ({ user, userId }) => {
  const [profileData, setProfileData] = useState(user || null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!user && userId) {
        const docRef = doc(db, 'users', userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfileData({ id: docSnap.id, ...docSnap.data() });
        }
      }
    };
    fetchUser();
  }, [user, userId]);

  if (!profileData) return null;

  return (
    <div className="flex items-center gap-4 p-3 border rounded-md shadow-sm bg-white w-full max-w-md">
      <img
        src={profileData.photoURL || '/default-avatar.png'}
        alt="Profile"
        className="w-12 h-12 rounded-full object-cover"
      />
      <div className="flex flex-col">
        <p className="font-semibold text-gray-800">{profileData.fullname || 'Unknown'}</p>
        <p className="text-sm text-gray-500">{profileData.email || 'No email'}</p>
        <Link to={`/ViewProfile/${userId || profileData.id}`} className="mt-2">
          <button className="text-white-500 font-semibold text-sm">View Profile</button>
        </Link>
      </div>
    </div>
  );
};

export default ProfileCard;
