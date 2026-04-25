import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../../firebase/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

const ViewProfile = () => {
  const { userId } = useParams();
  const [userProfile, setUserProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const docRef = doc(db, 'users', userId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setUserProfile(docSnap.data());
        } else {
          console.log('User does not exist');
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    const fetchUserPosts = async () => {
      try {
        const q = query(collection(db, 'posts'), where('userId', '==', userId));
        const snap = await getDocs(q);
        const posts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const sorted = posts.sort((a, b) => b.timestamp - a.timestamp);
        setUserPosts(sorted);
      } catch (error) {
        console.error('Error fetching posts:', error);
      }
    };

    if (userId) {
      fetchUserProfile();
      fetchUserPosts();
    }
  }, [userId]);

  if (!userProfile) return <div>Loading profile...</div>;

  return (
    <div className="p-4 mt-16 max-w-3xl mx-auto bg-white rounded shadow">
      <br /><br /><br />
      {/* Cover Photo */}
      {userProfile.coverPhotoURL && (
        <img
          src={userProfile.coverPhotoURL}
          alt="Cover"
          className="w-full h-48 object-cover rounded-t"
        />
      )}

      {/* Profile Info */}
      <div className="flex items-center mt-[-3rem] px-4">
        <img
          src={userProfile.photoURL || '/default-avatar.png'}
          alt="Profile"
          className="w-24 h-24 rounded-full border-4 border-white object-cover"
        />
        <div className="ml-4">
          <h2 className="text-2xl font-bold">{userProfile.fullname}</h2>
          <p className="text-sm text-gray-600">@{userProfile.email}</p>
          <p className="text-sm text-gray-500 mt-1">{userProfile.bio}</p>
        </div>
      </div>

      {/* User Posts */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Posts</h3>
        {userPosts.length === 0 ? (
          <p className="text-gray-500">No posts yet.</p>
        ) : (
          userPosts.map(post => (
            <div key={post.id} className="border rounded p-3 mb-4">
              <p className="mb-2">{post.text}</p>
              {post.image && (
                <img
                  src={post.image}
                  alt="Post"
                  className="w-full h-auto rounded"
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ViewProfile;
