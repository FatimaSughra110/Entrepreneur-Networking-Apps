import React, { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db } from '../../firebase/firebase';
import { useAuth } from '../../contexts/authContext';
import './friend.css';

const UserFeed = () => {
  const { currentUser } = useAuth();
  const [friends, setFriends] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState({});
  const [comments, setComments] = useState({});

  // Fetch friends
  useEffect(() => {
    if (!currentUser?.uid) return;
    getDocs(collection(db, 'friends')).then(snapshot => {
      const ids = snapshot.docs.map(d => d.data()).reduce((acc, { user1, user2 }) => {
        if (user1 === currentUser.uid) acc.push(user2);
        else if (user2 === currentUser.uid) acc.push(user1);
        return acc;
      }, []);
      setFriends(ids);
    });
  }, [currentUser]);

  // Fetch profiles
  useEffect(() => {
    if (!friends.length) return;
    const chunked = chunkArray(friends, 10);
    Promise.all(chunked.map(async ids => {
      const q = query(collection(db, 'users'), where('__name__', 'in', ids));
      const snap = await getDocs(q);
      return snap.docs.reduce((acc, d) => {
        acc[d.id] = { username: d.data().fullname || 'Unknown', photo: d.data().photoURL || '' };
        return acc;
      }, {});
    })).then(results => {
      setProfiles(Object.assign({}, ...results));
    });
  }, [friends]);

  // Fetch posts
  useEffect(() => {
    if (!friends.length) return;
    const chunked = chunkArray(friends, 10);
    Promise.all(chunked.map(async ids => {
      const q = query(collection(db, 'posts'), where('userId', 'in', ids));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    })).then(results => {
      const all = results.flat().sort((a, b) => b.timestamp - a.timestamp);
      setPosts(all);
    });
  }, [friends]);

  // Likes and Comments subscriptions
  useEffect(() => onSnapshot(collection(db, 'likes'), snap => {
    const l = {};
    snap.docs.forEach(d => {
      const { postId, userId } = d.data();
      l[postId] = l[postId] || [];
      l[postId].push(userId);
    });
    setLikes(l);
  }), []);

useEffect(() => {
  const unsubscribe = onSnapshot(collection(db, 'comments'), async (snapshot) => {
    const allComments = {};
    const userIdsSet = new Set();

    // Collect all unique commenter userIds
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      userIdsSet.add(data.userId);
    });

    const userIds = Array.from(userIdsSet);
    const userChunks = [];
    for (let i = 0; i < userIds.length; i += 10) {
      userChunks.push(userIds.slice(i, i + 10));
    }

    // Fetch usernames from users collection
    const usernames = {};
    for (const chunk of userChunks) {
      const q = query(collection(db, 'users'), where('__name__', 'in', chunk));
      const usersSnap = await getDocs(q);
      usersSnap.forEach(u => {
        const userData = u.data();
        usernames[u.id] = userData.fullname || 'Unknown';
      });
    }

    // Attach usernames to comments
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      const postId = data.postId;
      const commentWithUser = {
        ...data,
        id: doc.id,
        username: usernames[data.userId] || 'User'
      };

      if (!allComments[postId]) allComments[postId] = [];
      allComments[postId].push(commentWithUser);
    });

    setComments(allComments);
  });

  return () => unsubscribe();
}, []);

  const handleLike = async (postId) => {
    const ref = collection(db, 'likes');
    if (likes[postId]?.includes(currentUser.uid)) {
      const q = query(ref, where('postId', '==', postId), where('userId', '==', currentUser.uid));
      const snap = await getDocs(q);
      snap.forEach(d => deleteDoc(doc(db, 'likes', d.id)));
    } else {
      await addDoc(ref, { postId, userId: currentUser.uid });
    }
  };

  const handleComment = async (postId, text) => {
    if (!text.trim()) return;
    await addDoc(collection(db, 'comments'), {
      postId,
      userId: currentUser.uid,
      comment: text,
      timestamp: Date.now()
    });
  };

  return (
    <div id="feed">
      <br /><br /><br />
      <h2 >Home</h2>
      {!posts.length ? <p className="text-gray-500">No posts to show yet.</p> : posts.map(p => (
        <div key={p.id} className="border p-4 rounded mb-6 bg-white shadow-sm">
          <div >
            <img src={profiles[p.userId]?.photo || '/default-profile.png'} alt={profiles[p.userId]?.username || 'User'} className="w-10 h-10 rounded-full object-cover" />
            <span className="font-semibold">{profiles[p.userId]?.username || 'Unknown User'}</span>
          </div>
          <p>{p.text}</p>
          {p.image && (
  <img
    src={p.image}
    alt="Post"
    className="mt-2 w-full rounded object-contain"
    style={{ height: 'auto', display: 'block', margin: '20px auto' }}
  />
)}

          <div >
            <button className={`text-sm ${likes[p.id]?.includes(currentUser.username) ? 'text-red-500' : 'text-gray-600'}`} onClick={() => handleLike(p.id)}>
              ❤️ {likes[p.id]?.length || 0}
            </button>
          </div>
          <form onSubmit={e => { e.preventDefault(); handleComment(p.id, e.target.comment.value); e.target.reset(); }} className="mt-3">
            <input name="comment" type="text" placeholder="Add a comment..." className="text-sm border rounded px-2 py-1 w-full" />
          </form>
          <div className="mt-2 space-y-1 text-sm">
            {comments[p.id]?.map(c => <div key={c.id}><strong>{c.username}</strong>: {c.comment}</div>)}
          </div>
        </div>
      ))}
    </div>
  );
};

const chunkArray = (arr, size) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
};

export default UserFeed;
