const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const myPeerIdEl = document.getElementById('my-peer-id');
const friendPeerIdInput = document.getElementById('friend-peer-id');
const connectBtn = document.getElementById('connect-btn');
const statusIcon = document.getElementById('connection-status');

let messages = JSON.parse(localStorage.getItem('chat_messages')) || [
    { text: "Welcome to Peer-to-Peer Chat! 🚀 Share your ID to start a real-time conversation.", sender: 'received', time: 'SYSTEM' }
];

let peer;
let conn;

function initPeer() {
    // Generate a shorter, readable ID
    const randomId = 'aura-' + Math.floor(Math.random() * 10000);
    peer = new Peer(randomId);

    peer.on('open', (id) => {
        myPeerIdEl.textContent = id;
    });

    // Handle incoming connections
    peer.on('connection', (connection) => {
        setupConnection(connection);
    });

    peer.on('error', (err) => {
        console.error('Peer error:', err);
        alert('Chat Error: ' + err.type);
    });
}

function setupConnection(connection) {
    conn = connection;
    
    conn.on('open', () => {
        statusIcon.className = 'connected';
        statusIcon.title = 'Connected to ' + conn.peer;
        
        // System message
        addSystemMessage('Connected to ' + conn.peer);
    });

    conn.on('data', (data) => {
        // Handle incoming data/messages
        const now = new Date();
        const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messages.push({ text: data, sender: 'received', time });
        renderMessages();
        saveMessages();
    });

    conn.on('close', () => {
        statusIcon.className = 'disconnected';
        addSystemMessage('Connection lost');
        conn = null;
    });
}

function connectToFriend() {
    const friendId = friendPeerIdInput.value.trim();
    if (!friendId) return;

    if (friendId === peer.id) {
        alert("You can't connect to your own ID!");
        return;
    }

    const connection = peer.connect(friendId);
    setupConnection(connection);
}

function saveMessages() {
    localStorage.setItem('chat_messages', JSON.stringify(messages));
}

function renderMessages() {
    chatMessages.innerHTML = '';
    messages.forEach(msg => {
        const div = document.createElement('div');
        div.className = `message ${msg.sender}`;
        div.innerHTML = `
            ${msg.text}
            <span class="time">${msg.time}</span>
        `;
        chatMessages.appendChild(div);
    });
    // Scroll to bottom with a slight delay to ensure DOM is updated
    setTimeout(() => {
        chatMessages.scrollTo({
            top: chatMessages.scrollHeight,
            behavior: 'smooth'
        });
    }, 10);
}

function addSystemMessage(text) {
    messages.push({ text, sender: 'received', time: 'SYSTEM' });
    renderMessages();
    saveMessages();
}

function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Send via PeerJS if connected
    if (conn && conn.open) {
        conn.send(text);
    }

    messages.push({ text, sender: 'sent', time });
    chatInput.value = '';
    renderMessages();
    saveMessages();
}

// Click ID to copy
myPeerIdEl.addEventListener('click', () => {
    navigator.clipboard.writeText(myPeerIdEl.textContent).then(() => {
        const originalText = myPeerIdEl.textContent;
        myPeerIdEl.textContent = 'Copied!';
        setTimeout(() => { myPeerIdEl.textContent = originalText; }, 1000);
    });
});

connectBtn.addEventListener('click', connectToFriend);
chatSend.addEventListener('click', sendMessage);
chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Initial Setup
initPeer();
renderMessages();
