import React, { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  getDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../../firebase/firebase';
import { useAuth } from '../../contexts/authContext';

const ChatBox = () => {
  const { currentUser } = useAuth();
  const [friends, setFriends] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');

  // Fetch friends
  useEffect(() => {
    if (!currentUser || !currentUser.uid) return;

    const q1 = query(collection(db, 'friends'), where('user1', '==', currentUser.uid));
    const q2 = query(collection(db, 'friends'), where('user2', '==', currentUser.uid));

    const unsub1 = onSnapshot(q1, async (snapshot1) => {
      const friendIds1 = snapshot1.docs.map((doc) => doc.data().user2);

      const unsub2 = onSnapshot(q2, async (snapshot2) => {
        const friendIds2 = snapshot2.docs.map((doc) => doc.data().user1);

        const allFriendIds = [...friendIds1, ...friendIds2];

        const friendProfiles = await Promise.all(
          allFriendIds.map(async (id) => {
            const docSnap = await getDoc(doc(db, 'users', id));
            return docSnap.exists() ? { id, ...docSnap.data() } : null;
          })
        );

        setFriends(friendProfiles.filter(Boolean));
      });

      return () => unsub2();
    });

    return () => unsub1();
  }, [currentUser]);

  // Fetch messages when a user is selected
  useEffect(() => {
    if (!selectedUser || !currentUser) return;

    const combinedId =
      currentUser.uid > selectedUser.id
        ? `${currentUser.uid}_${selectedUser.id}`
        : `${selectedUser.id}_${currentUser.uid}`;

    const chatRef = collection(db, 'chats', combinedId, 'messages');

    const chatQuery = query(chatRef, orderBy('timestamp'));

    const unsubscribe = onSnapshot(chatQuery, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedUser, currentUser]);

  // Send message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;

    const combinedId =
      currentUser.uid > selectedUser.id
        ? `${currentUser.uid}_${selectedUser.id}`
        : `${selectedUser.id}_${currentUser.uid}`;

    const chatRef = collection(db, 'chats', combinedId, 'messages');

    await addDoc(chatRef, {
      senderId: currentUser.uid,
      receiverId: selectedUser.id,
      text: newMsg,
      timestamp: serverTimestamp(),
    });

    setNewMsg('');
  };

  return (
    <div className="flex h-screen">
      <br /><br /><br />{/* Friend list */}
      <div className="w-1/4 border-r p-4 overflow-y-auto bg-gray-50" style={{ backgroundColor: '#D9C9A3' }}>
       <br /><br /> <h2 className="text-lg font-semibold mb-4">Connections</h2>
        {friends.length === 0 ? (
          <p className="text-gray-500">No Connections found.</p>
        ) : (
          friends.map((friend) => (
            <div
              key={friend.id}
              onClick={() => setSelectedUser(friend)}
              className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-gray-100 ${
                selectedUser?.id === friend.id ? 'bg-blue-100' : ''
              }`}
            >
              <img
                src={friend.photoURL || '/default-profile.png'}
                alt="profile"
                className="w-8 h-8 rounded-full"
              />
              <span>{friend.username || friend.email || 'Unknown'}</span>
            </div>
          ))
        )}
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col p-4 bg-white">
        {selectedUser ? (
          <>
            <div className="flex items-center gap-2 border-b pb-2 mb-3" >
              <img
                src={selectedUser.profilePhotoURL || '/default-profile.png'}
                alt="friend"
                className="w-10 h-10 rounded-full"
              />
              <h3 className="text-lg font-semibold">
                {selectedUser.username || selectedUser.email || 'Chat'}
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto mb-3 p-2 flex flex-col">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mb-2 p-2 rounded max-w-[70%] ${
                    msg.senderId === currentUser.uid
                      ? 'bg-blue-100 text-right self-end'
                      : 'bg-gray-100 self-start'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>
            <form onSubmit={sendMessage} className="flex gap-2 mt-auto"style={{ backgroundColor: '#F8F5F0' }}>
              <input
                type="text"
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                placeholder="Type your message..."
                className="flex-grow border rounded px-3 py-2"
              />
              <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded"style={{ backgroundColor: '#6B4E31' }}>
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="text-gray-500 text-center mt-20 text-lg">
            Select a Connection to start chatting.
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBox;
