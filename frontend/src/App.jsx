import { useCallback, useState } from 'react';
import AmbientBackground from './components/AmbientBackground';
import ChatInterface from './components/ChatInterface';
import Header from './components/Header';
import InputForm from './components/InputForm';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');

/**
 * Root application orchestrating The Gale Archive React frontend
 * and communicating with the decoupled Flask REST API.
 */
export default function App() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState(null);

  const isChatActive = messages.length > 0 || isLoading;

  const handleSendQuery = useCallback(async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    setError(null);
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: trimmed }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || `Server responded with status ${response.status}`);
      }

      const assistantText = data.response || 'No response retrieved from the archive.';

      setIsLoading(false);
      setIsTyping(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: assistantText,
          animate: true,
        },
      ]);
    } catch (err) {
      setIsLoading(false);
      setIsTyping(false);
      setError(err.message || 'Connection error. Please ensure the Flask API is running on http://127.0.0.1:5000.');
    }
  }, []);

  const handleTypingComplete = useCallback((messageId) => {
    setIsTyping(false);
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, animate: false } : msg))
    );
  }, []);

  const handleResetSession = useCallback(async () => {
    setIsResetting(true);
    setError(null);

    try {
      await fetch(`${API_BASE_URL}/api/clear`, {
        method: 'POST',
      });
    } catch {
      // Stateless reset still succeeds locally even if backend is offline
    } finally {
      setMessages([]);
      setIsLoading(false);
      setIsTyping(false);
      setIsResetting(false);
    }
  }, []);

  return (
    <div className="relative flex h-screen w-full justify-center overflow-hidden bg-[#0f0d0c] text-[#f2eee3]">
      <AmbientBackground isThinking={isLoading} />

      <div
        className={`relative z-10 mx-auto flex h-screen w-full flex-col px-6 py-5 transition-[max-width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:py-8 ${
          isChatActive
            ? 'max-w-[900px]'
            : 'max-w-full xl:max-w-[calc(100%-180px)]'
        }`}
      >
        <Header
          onReset={handleResetSession}
          isResetting={isResetting}
          hasMessages={messages.length > 0}
        />

        <ChatInterface
          messages={messages}
          isLoading={isLoading}
          error={error}
          onSelectSample={handleSendQuery}
          onTypingComplete={handleTypingComplete}
        />

        <InputForm
          onSubmit={handleSendQuery}
          disabled={isLoading || isTyping}
        />
      </div>
    </div>
  );
}
