import React, { useEffect, useState } from 'react';
import { db } from '../firebase/firebase';
import { useAuth } from '../contexts/authContext';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';

const Feed = () => {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) return;

      const postsQuery = query(
        collection(db, 'posts'),
        where('uid', '==', currentUser.uid),
        orderBy('timestamp', 'desc')
      );

      const querySnapshot = await getDocs(postsQuery);
      const userPosts = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      setPosts(userPosts);
    };

    fetchData();
  }, [currentUser]);

  if (!currentUser) return <p>Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto mt-5 space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold mt-6">Your Posts</h3>
        {posts.map((post) => (
          <div key={post.id} className="p-4 border rounded shadow-sm bg-white">
            {post.text && <p className="mb-2">{post.text}</p>}
            {post.mediaType === 'image' && post.mediaUrl && (
              <img
                src={post.mediaUrl}
                alt="Post"
                className="w-full rounded"
              />
            )}
            {post.mediaType === 'video' && post.mediaUrl && (
              <video controls src={post.mediaUrl} className="w-full rounded" />
            )}
          </div>
        ))}
        {posts.length === 0 && <p>No posts yet.</p>}
      </div>
    </div>
  );
};

export default Feed;
