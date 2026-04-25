import React, { useState } from 'react';
import { db } from '../firebase/firebase';
import { useAuth } from '../contexts/authContext';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const PostForm = () => {
  const { currentUser } = useAuth();
  const [status, setStatus] = useState('');
  const [media, setMedia] = useState(null);
  const [mediaType, setMediaType] = useState('');

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result); // Base64 string
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  const handlePost = async () => {
    if (!status && !media) return;

    let mediaUrl = '';
    if (media) {
      const base64 = await fileToBase64(media);
      mediaUrl = base64;
      const type = media.type.startsWith('video') ? 'video' : 'image';
      setMediaType(type);
    }

    const postData = {
      uid: currentUser.uid,
      name: currentUser.displayName,
      text: status,
      mediaUrl: mediaUrl || '',
      mediaType: mediaType || '',
      timestamp: serverTimestamp()
    };

    await addDoc(collection(db, 'posts'), postData);
    setStatus('');
    setMedia(null);
    setMediaType('');
  };

  return (
    <div className="bg-white p-4 rounded shadow-md space-y-2">
      <textarea
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        placeholder="What's on your mind?"
        className="w-full border rounded p-2"
      />
      <input
        type="file"
        accept="image/*,video/*"
        onChange={(e) => setMedia(e.target.files[0])}
      />
      <button
        onClick={handlePost}
        className="bg-blue-500 text-white px-4 py-1 rounded"
      >
        Post
      </button>
    </div>
  );
};

export default PostForm;
