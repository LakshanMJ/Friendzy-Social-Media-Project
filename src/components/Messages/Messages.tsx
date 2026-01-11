import {
  Avatar,
  Box,
  IconButton,
  Paper,
  TextField,
  Typography
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getMessages, getMyConversations, sendMessage } from "../../api/postsApis";

/* ================= TYPES ================= */

type ConversationThread = {
  id: string;
  conversationId: string;
  first_name: string;
  last_name: string;
};

type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
};

/* ================= COMPONENT ================= */

export default function Messenger() {
  const { user } = useAuth();
  const LOGGED_IN_USER_ID = user.user.id;

  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    getMyConversations(LOGGED_IN_USER_ID).then(setThreads);
  }, [LOGGED_IN_USER_ID]);

  useEffect(() => {
    if (!activeConversationId) return;
    getMessages(activeConversationId).then(setMessages);
  }, [activeConversationId]);

  const handleSend = async () => {
    if (!input.trim() || !activeConversationId) return;

    await sendMessage({
      id: crypto.randomUUID(),
      conversationId: activeConversationId,
      senderId: LOGGED_IN_USER_ID,
      text: input,
      createdAt: new Date().toISOString()
    });

    setInput("");
    getMessages(activeConversationId).then(setMessages);
  };

  const activeThread = threads.find(
    t => t.conversationId === activeConversationId
  );

  return (
    <Box sx={{ height: "100%", display: "flex" }}>
      {/* SIDEBAR */}
      <Box sx={{ width: 300, borderRight: "1px solid #ddd" }}>
        {threads.map(t => (
          <Box
            key={t.id}
            onClick={() => setActiveConversationId(t.conversationId)}
            sx={{ p: 2, cursor: "pointer" }}
          >
            <Avatar />
            <Typography fontWeight={600}>
              {t.first_name} {t.last_name}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* CHAT */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {!activeConversationId ? (
          <Typography sx={{ m: "auto" }}>
            Select a conversation
          </Typography>
        ) : (
          <>
            <Box sx={{ p: 2, borderBottom: "1px solid #eee" }}>
              <Typography fontWeight={600}>
                {activeThread?.first_name} {activeThread?.last_name}
              </Typography>
            </Box>

            <Box sx={{ flex: 1, p: 2 }}>
              {messages.map(m => (
                <Paper
                  key={m.id}
                  sx={{
                    p: 1,
                    mb: 1,
                    alignSelf:
                      m.senderId === LOGGED_IN_USER_ID
                        ? "flex-end"
                        : "flex-start"
                  }}
                >
                  {m.text}
                </Paper>
              ))}
            </Box>

            <Box sx={{ p: 2, display: "flex" }}>
              <TextField
                fullWidth
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSend()}
              />
              <IconButton onClick={handleSend}>
                <SendIcon />
              </IconButton>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
