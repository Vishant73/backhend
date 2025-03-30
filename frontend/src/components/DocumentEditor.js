import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

const DocumentEditor = ({ documentId }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    useEffect(() => {
        socket.emit('joinDocument', documentId);

        socket.on('receiveUpdate', (data) => {
            setTitle(data.title);
            setContent(data.content);
        });

        return () => {
            socket.disconnect();
        };
    }, [documentId]);

    const handleUpdate = () => {
        socket.emit('documentUpdate', { documentId, title, content });
    };

    return (
        <div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea value={content} onChange={(e) => setContent(e.target.value)} />
            <button onClick={handleUpdate}>Save</button>
        </div>
    );
};

export default DocumentEditor;
