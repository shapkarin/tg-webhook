import { useState, useEffect, useRef } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAppStore } from '../store/useAppStore';
import { getUpdates, sendMessage } from '../lib/telegram';

interface ChatMessage {
  id: number;
  text: string;
  incoming: boolean;
  ts: number;
  status?: 'pending' | 'success' | 'error';
}

interface Chat {
  id: number;
  name: string;
  username?: string;
  chatType: 'private' | 'group' | 'supergroup' | 'channel';
  lastSeen: number;
  lastMsg: string;
  unread: number;
  msgs: ChatMessage[];
}

const Messaging = () => {
  const { activeToken, isDemoMode } = useAppStore();

  const [inputText, setInputText] = useState('');
  const [broadcastText, setBroadcastText] = useState('');

  const [isPollingState, setIsPollingState] = useState(false);
  const isPollingRef = useRef(false);

  const [activeTab, setActiveTab] = useState<'users'|'groups'>('users');
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [selectedChatIds, setSelectedChatIds] = useState<Set<number>>(new Set());
  const [showBroadcast, setShowBroadcast] = useState(false);

  const [chats, setChats] = useState<Record<number, Chat>>({});

  const pollOffset = useRef(0);
  const pollController = useRef<AbortController | null>(null);
  const isMounted = useRef(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (pollController.current) {
        pollController.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (activeChatId) {
      scrollToBottom();
    }
  }, [chats, activeChatId]);

  useEffect(() => {
    if (isDemoMode) {
      const demoUserChatId = 999;
      setChats({
        [demoUserChatId]: {
          id: demoUserChatId,
          name: "Demo User",
          chatType: "private",
          lastSeen: Date.now(),
          lastMsg: "How can I help you?",
          unread: 0,
          msgs: [
            { id: 1, text: "Hello! Welcome to Demo Bot.", incoming: true, ts: Date.now() - 100000 },
            { id: 2, text: "How can I help you?", incoming: true, ts: Date.now() - 50000 },
          ]
        }
      });
      setActiveChatId(demoUserChatId);
    } else {
      setChats({});
      setActiveChatId(null);
      pollOffset.current = 0;
    }
  }, [isDemoMode, activeToken]);

  // Demo mode needs to setup mock user once component mount correctly without issues.
  useEffect(() => {
    if (isDemoMode && Object.keys(chats).length === 0) {
      const demoUserChatId = 999;
      setChats({
        [demoUserChatId]: {
          id: demoUserChatId,
          name: "Demo User",
          chatType: "private",
          lastSeen: Date.now(),
          lastMsg: "How can I help you?",
          unread: 0,
          msgs: [
            { id: 1, text: "Hello! Welcome to Demo Bot.", incoming: true, ts: Date.now() - 100000 },
            { id: 2, text: "How can I help you?", incoming: true, ts: Date.now() - 50000 },
          ]
        }
      });
      setActiveChatId(demoUserChatId);
    }
  }, [isDemoMode, chats]);


  const startPolling = async () => {
    if (!activeToken || isDemoMode || isPollingRef.current) return;
    setIsPollingState(true);
    isPollingRef.current = true;
    pollController.current = new AbortController();
    poll();
  };

  const stopPolling = () => {
    setIsPollingState(false);
    isPollingRef.current = false;
    if (pollController.current) {
      pollController.current.abort();
      pollController.current = null;
    }
  };

  const processUpdate = (update: any) => {
    const msg = update.message;
    if (!msg || !msg.chat) return;

    const chatId = msg.chat.id;
    const chatType = msg.chat.type;
    const text = msg.text || msg.caption || '[media]';
    const ts = msg.date || Math.floor(Date.now() / 1000);
    const name = chatType === 'private'
       ? `${msg.chat.first_name || ''} ${msg.chat.last_name || ''}`.trim() || `User ${chatId}`
       : msg.chat.title || `Group ${chatId}`;

    setChats(prev => {
      const chat = prev[chatId] || {
        id: chatId,
        name,
        username: msg.chat.username,
        chatType,
        msgs: [],
        unread: 0
      };

      const isCurrentChat = activeChatId === chatId;

      return {
        ...prev,
        [chatId]: {
          ...chat,
          name,
          lastSeen: Date.now(),
          lastMsg: text.slice(0, 50),
          unread: isCurrentChat ? 0 : chat.unread + 1,
          msgs: [...chat.msgs, { id: update.update_id, text, ts, incoming: true }]
        }
      };
    });
  };

  const poll = async () => {
    if (!isMounted.current || !activeToken) return;

    try {
      const resp = await getUpdates(
        activeToken,
        { offset: pollOffset.current, timeout: 25, allowed_updates: ['message'] },
        pollController.current?.signal
      );

      if (resp.ok && resp.result) {
        const updates = resp.result;
        updates.forEach((u: any) => {
          pollOffset.current = u.update_id + 1;
          processUpdate(u);
        });
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.error("Poll error", e);
      }
    }

    if (isMounted.current && isPollingRef.current) {
       setTimeout(poll, 200);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || !activeChatId) return;

    const text = inputText;
    const tempId = Date.now();
    setInputText('');

    if (isDemoMode) {
      setChats(prev => {
        const chat = prev[activeChatId];
        return {
          ...prev,
          [activeChatId]: {
            ...chat,
            msgs: [...chat.msgs, { id: tempId, text, incoming: false, ts: Date.now(), status: 'success' }]
          }
        }
      });
      return;
    }

    setChats(prev => {
      const chat = prev[activeChatId];
      return {
        ...prev,
        [activeChatId]: {
          ...chat,
          msgs: [...chat.msgs, { id: tempId, text, incoming: false, ts: Math.floor(Date.now()/1000), status: 'pending' }]
        }
      }
    });

    try {
      const resp = await sendMessage(activeToken!, activeChatId, text);
      if (resp.ok) {
         setChats(prev => {
           const chat = prev[activeChatId];
           return {
             ...prev,
             [activeChatId]: {
               ...chat,
               msgs: chat.msgs.map(m => m.id === tempId ? { ...m, status: 'success' } : m)
             }
           }
         });
      } else {
        throw new Error(resp.description);
      }
    } catch (e) {
         setChats(prev => {
           const chat = prev[activeChatId];
           return {
             ...prev,
             [activeChatId]: {
               ...chat,
               msgs: chat.msgs.map(m => m.id === tempId ? { ...m, status: 'error' } : m)
             }
           }
         });
    }
  };

  const toggleSelection = (chatId: number) => {
    const newSel = new Set(selectedChatIds);
    if (newSel.has(chatId)) {
      newSel.delete(chatId);
    } else {
      newSel.add(chatId);
    }
    setSelectedChatIds(newSel);
  };

  const handleBroadcast = async () => {
    if (!broadcastText.trim() || selectedChatIds.size === 0 || isDemoMode || !activeToken) return;

    for (const chatId of selectedChatIds) {
      try {
        await sendMessage(activeToken, chatId, broadcastText);
      } catch(e) {
        console.error(`Broadcast failed for ${chatId}`);
      }
    }
    setBroadcastText('');
    setShowBroadcast(false);
    alert('Broadcast complete');
  };

  const usersList = Object.values(chats).filter(c => c.chatType === 'private').sort((a,b) => b.lastSeen - a.lastSeen);
  const groupsList = Object.values(chats).filter(c => c.chatType !== 'private').sort((a,b) => b.lastSeen - a.lastSeen);

  const currentList = activeTab === 'users' ? usersList : groupsList;
  const activeChat = activeChatId ? chats[activeChatId] : null;

  return (
    <Card className="flex flex-col h-[80vh] bg-surface2 border-border overflow-hidden relative">

      {/* Remove DemoMode check here, we can hide the whole row but we want to display it anyway or just not show polling button in demomode */}
      {(!isDemoMode || isDemoMode) && (
        <div className="h-12 border-b border-border bg-surface flex items-center px-4 justify-between">
           <div className="flex items-center gap-2">
             <div className={`w-2 h-2 rounded-full ${isPollingState ? 'bg-green animate-pulse' : 'bg-muted'}`} />
             <span className="text-sm text-muted">{isPollingState ? 'Polling active' : 'Polling stopped'}</span>
           </div>
           <div>
              {!isPollingState ? (
                <Button variant="outline" size="sm" onClick={startPolling}>Start Polling</Button>
              ) : (
                <Button variant="destructive" size="sm" onClick={stopPolling}>Stop Polling</Button>
              )}
           </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-72 border-r border-border flex flex-col bg-surface hidden md:flex">
           <div className="flex border-b border-border">
              <button
                className={`flex-1 p-2 text-sm font-semibold uppercase ${activeTab === 'users' ? 'text-primary border-b-2 border-primary' : 'text-muted hover:text-text'}`}
                onClick={() => setActiveTab('users')}
              >
                Users
              </button>
              <button
                className={`flex-1 p-2 text-sm font-semibold uppercase ${activeTab === 'groups' ? 'text-primary border-b-2 border-primary' : 'text-muted hover:text-text'}`}
                onClick={() => setActiveTab('groups')}
              >
                Groups
              </button>
           </div>

           <div className="p-2 border-b border-border flex justify-between items-center bg-surface2">
             <span className="text-xs text-primary font-medium">{selectedChatIds.size > 0 ? `${selectedChatIds.size} selected` : ''}</span>
             {selectedChatIds.size > 0 && (
               <Button size="sm" onClick={() => setShowBroadcast(true)}>Broadcast</Button>
             )}
           </div>

           <div className="flex-1 overflow-y-auto">
             {currentList.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted">No {activeTab} yet.</div>
             ) : (
               currentList.map(chat => (
                <div
                  key={chat.id}
                  className={`p-3 border-b border-border cursor-pointer flex items-center gap-3 ${activeChatId === chat.id ? 'bg-primary-focus/20' : 'hover:bg-surface2'}`}
                  onClick={() => setActiveChatId(chat.id)}
                >
                  <input
                    type="checkbox"
                    className="rounded border-border bg-background cursor-pointer"
                    checked={selectedChatIds.has(chat.id)}
                    onChange={() => toggleSelection(chat.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="w-8 h-8 rounded-full bg-surface2 border border-border flex items-center justify-center text-xs text-muted font-bold shrink-0">
                    {chat.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-sm font-medium truncate">{chat.name}</span>
                    <span className="text-xs text-muted truncate">{chat.lastMsg}</span>
                  </div>
                  {chat.unread > 0 && activeChatId !== chat.id && (
                     <div className="w-5 h-5 rounded-full bg-danger text-white text-[10px] flex items-center justify-center shrink-0">
                       {chat.unread}
                     </div>
                  )}
                </div>
               ))
             )}
           </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-background relative">
          {activeChat ? (
            <>
              {/* Chat Header */}
              <div className="h-14 border-b border-border bg-surface2 flex items-center px-4">
                 <div className="font-semibold text-sm">{activeChat.name}</div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeChat.msgs.map(msg => (
                  <div key={msg.id} className={`flex ${msg.incoming ? 'justify-start' : 'justify-end'}`}>
                    <div
                      className={`max-w-[70%] rounded-lg px-4 py-2 text-sm ${
                        msg.incoming
                          ? 'bg-surface border border-border text-text'
                          : 'bg-primary-focus text-white'
                      }`}
                    >
                      <div>{msg.text}</div>
                      <div className="text-[10px] opacity-70 text-right mt-1 flex justify-end gap-1 items-center">
                        {new Date((msg.ts > 10000000000 ? msg.ts : msg.ts * 1000)).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                        {!msg.incoming && msg.status === 'pending' && <span>⏳</span>}
                        {!msg.incoming && msg.status === 'success' && <span>✓</span>}
                        {!msg.incoming && msg.status === 'error' && <span className="text-danger">✗</span>}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-border bg-surface2 flex gap-2">
                <Input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type a message..."
                  className="bg-background border-border"
                />
                <Button onClick={handleSend}>Send</Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted">
              Select a chat to start messaging
            </div>
          )}

          {/* Broadcast Overlay */}
          {showBroadcast && (
            <div className="absolute top-0 right-0 w-80 h-full border-l border-border bg-surface flex flex-col z-10 shadow-lg">
               <div className="p-3 border-b border-border flex justify-between items-center">
                 <h3 className="font-semibold text-sm">Mass Broadcast</h3>
                 <button className="text-muted hover:text-text" onClick={() => setShowBroadcast(false)}>✕</button>
               </div>
               <div className="p-4 flex flex-col flex-1">
                 <div className="text-xs text-muted mb-2">Sending to {selectedChatIds.size} recipients</div>
                 <textarea
                   className="w-full flex-1 bg-background border border-border rounded-md p-2 text-sm mb-4 resize-none focus:outline-none focus:border-primary"
                   placeholder="Type broadcast message..."
                   value={broadcastText}
                   onChange={(e) => setBroadcastText(e.target.value)}
                 />
                 <Button onClick={handleBroadcast} className="w-full bg-green hover:bg-green-bright text-white">
                   Send to All
                 </Button>
               </div>
            </div>
          )}

        </div>
      </div>
    </Card>
  );
};

export default Messaging;
