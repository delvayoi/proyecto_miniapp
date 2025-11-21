import { useState, useRef } from 'react'
import Editor from "@monaco-editor/react"
import * as Y from "yjs"
import { WebrtcProvider } from "y-webrtc"
import { MonacoBinding } from "y-monaco"

function App() {
  const [users, setUsers] = useState([]);
  const [activeUser, setActiveUser] = useState(null);   
  const editorRef = useRef(null);

  function handleEditorDidMount(editor, monaco){
    editorRef.current = editor;
    const doc = new Y.Doc();
    const provider = new WebrtcProvider("test-room", doc );
    const type = doc.getText("monaco");
    const binding = new MonacoBinding(
      type, 
      editorRef.current.getModel(), 
      new Set([editorRef.current]),
      provider.awareness
    );

    const userName = prompt("Introduce tu nombre de usuario");
    const userColor = '#' + Math.floor(Math.random() * 16777215).toString(16);

    provider.awareness.setLocalStateField('user', {
      name: userName || 'Anonimo',
      color: userColor
    });

    provider.awareness.on('change', () => {
      const allStates = Array.from(provider.awareness.getStates().values());
      
      const writingUsers = allStates.filter(state => state.user && state.selection);
      if (writingUsers.length) {
        setActiveUser(writingUsers[0].user.name);
      } else {
        setActiveUser(null);
      }
    });

    provider.awareness.on("update", () => {
      const states = Array.from(provider.awareness.getStates().values());
      setUsers(states);
    });
  }

  return (
    <>
      <div className="user-list-top" style={{
        display: 'flex',
        gap: '10px',
        padding: '10px',
        backgroundColor: '#222',
        color: 'white',
        position: 'fixed',
        width: '100%',
        top: 0,
        left: 0,
        zIndex: 1000,
      }}>
        {users.map((user, idx) => (
          <div key={idx} className="user-avatar" style={{ backgroundColor: user.user.color, padding: '5px 10px', borderRadius: '5px' }}>
            {user.user.name}
          </div>
        ))}
        {/* Mensaje a la derecha en la barra de usuarios */}
        {activeUser && (
          <div style={{ marginLeft: 'auto', fontWeight: 'bold' }}>
            <strong>{activeUser}</strong> está escribiendo...
          </div>
        )}
      </div>
      <div style={{ marginTop: '60px' }}>
        <Editor
          height="calc(100vh - 60px)"
          width="100vw"
          theme="vs-dark"
          defaultLanguage="javascript"
          onMount={handleEditorDidMount}
        />
      </div>
    </>
  );
}

export default App
