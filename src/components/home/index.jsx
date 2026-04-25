import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/authContext';
import { db } from '../../firebase/firebase';
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  getDoc
} from 'firebase/firestore';
import './index.css';

const Home = () => {
  const { currentUser } = useAuth();

  const [status, setStatus] = useState('');
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [posts, setPosts] = useState([]);
  const [fullname, setFullName] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [coverPhoto, setCoverPhoto] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [newProfilePhoto, setNewProfilePhoto] = useState(null);
  const [newCoverPhoto, setNewCoverPhoto] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    const fetchUserDataAndPosts = async () => {
      // Fetch full name and profile data from Firestore
      const userRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        setFullName(userData.fullname || 'Unknown User');
        setProfilePhoto(userData.photoURL || '/profile.png');
        setCoverPhoto(userData.coverURL || 'cover.jpg');
      } else {
        setFullName('Unknown User');
      }

      // Subscribe to posts
      const q = query(collection(db, 'posts'), where('userId', '==', currentUser.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const userPosts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPosts(userPosts);
      });

      return unsubscribe;
    };

    const unsubscribePromise = fetchUserDataAndPosts();

    return () => {
      unsubscribePromise.then((unsubscribe) => {
        if (typeof unsubscribe === 'function') unsubscribe();
      });
    };
  }, [currentUser]);

  const handlePost = async () => {
    if (!status && !image && !video) return;

    // Convert media to Base64 if present
    const imageBase64 = image ? await convertToBase64(image) : null;
    const videoBase64 = video ? await convertToBase64(video) : null;

    const newPost = {
      text: status,
      image: imageBase64,
      video: videoBase64,
      userId: currentUser.uid,
      timestamp: Date.now(),
    };

    await addDoc(collection(db, 'posts'), newPost);

    setStatus('');
    setImage(null);
    setVideo(null);
    document.getElementById('imageUpload').value = '';
    document.getElementById('videoUpload').value = '';
  };

  const handleDelete = async (id) => {
    const postRef = doc(db, 'posts', id);
    await deleteDoc(postRef);
  };

  const handleProfileUpdate = async () => {
    const userRef = doc(db, 'users', currentUser.uid);

    // Convert profile photos to Base64 if present
    const newProfileBase64 = newProfilePhoto ? await convertToBase64(newProfilePhoto) : profilePhoto;
    const newCoverBase64 = newCoverPhoto ? await convertToBase64(newCoverPhoto) : coverPhoto;

    await updateDoc(userRef, {
      photoURL: newProfileBase64,
      coverURL: newCoverBase64,
    });

    if (newProfilePhoto) setProfilePhoto(newProfileBase64);
    if (newCoverPhoto) setCoverPhoto(newCoverBase64);
    setEditMode(false);
  };

  // Helper function to convert file to Base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  return (
    <div>
      <div className="cover-photo">
        <img src={coverPhoto} alt="Cover" />
      </div>

      <div className="profile-section">
        <img src={profilePhoto} alt="Profile" className="h-8 w-8 mr-2 rounded-full" />
        
        <h1><b>{fullname}</b></h1><br />
        <button onClick={() => setEditMode(true)}>Edit Profile</button>
      </div>

      {editMode && (
        <div className="edit-profile-modal">
          <br />
          <div>
            <label>New Profile Photo:   </label>
            <input type="file" accept="image/*" onChange={(e) => setNewProfilePhoto(e.target.files[0])} />
          </div><br /><br />
          <div>
            <label>New Cover Photo:     </label>
            <input type="file" accept="image/*" onChange={(e) => setNewCoverPhoto(e.target.files[0])} />
          </div><br />
          <br />
          <button onClick={handleProfileUpdate}>Save</button>
          <button onClick={() => setEditMode(false)}>Cancel</button>
        </div>
      )}

      <div className="status-box">
        <textarea
          placeholder="What's on your mind?"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
        <div className="media-buttons">
          <input
            type="file"
            id="imageUpload"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />
          <input
            type="file"
            id="videoUpload"
            accept="video/*"
            onChange={(e) => setVideo(e.target.files[0])}
          />
        </div>
        <br />
        <button onClick={handlePost}>Post</button>
      </div>

      <div id="feed">
        {posts.map((post) => (
          <div key={post.id} className="post">
            {post.text && <p>{post.text}</p>}
            {post.image && <img src={post.image} alt="uploaded" />}
            {post.video && <video src={post.video} controls />} <br />
            <button onClick={() => handleDelete(post.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
