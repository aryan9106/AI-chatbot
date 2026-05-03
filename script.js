(() => {
  // ─── CONFIG ───
  const API_URL   = 'https://api.groq.com/openai/v1/chat/completions';
  const API_KEY   = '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';
  const MODEL     = 'llama-3.3-70b-versatile';
  const TEMP      = 0.5;
  const MAX_TOKENS = 512;

  const SYSTEM_PROMPT = `You are a helpful, empathetic AI customer support assistant for an e-commerce company called ShopEase.

You help customers with:
- Order status and tracking (ask for order ID)
- Returns and refunds (processed in 3-5 business days)
- Shipping info (free above ₹499, flat ₹49 below; 5-7 business days delivery)
- Account issues (password reset via login > Forgot Password)
- Product information and FAQs
- Complaints and feedback

Rules:
- Keep every response under 80 words
- Be warm, empathetic, and professional
- Never make up order or account details — ask for order ID or email
- If the customer is frustrated or the issue is too complex, include this exact phrase: "I'll connect you with a human agent now."
- If user types "talk to human" or "agent", also trigger escalation`;

  // ─── STATE ───
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  let isEscalated = false;
  let lastFailedMsg = null;

  // ─── DOM ───
  const chatMessages  = document.getElementById('chat-messages');
  const userInput     = document.getElementById('user-input');
  const sendBtn       = document.getElementById('send-btn');
  const quickReplies  = document.getElementById('quick-replies');

  // ─── HELPERS ───
  function getTimestamp() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    });
  }

  function autoResize() {
    userInput.style.height = 'auto';
    userInput.style.height = Math.min(userInput.scrollHeight, 100) + 'px';
  }

  // ─── RENDER MESSAGES ───
  function addMessage(text, sender) {
    const wrapper = document.createElement('div');
    wrapper.className = `message-wrapper ${sender}`;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text;

    const ts = document.createElement('div');
    ts.className = 'timestamp';
    ts.textContent = getTimestamp();

    wrapper.appendChild(bubble);
    wrapper.appendChild(ts);
    chatMessages.appendChild(wrapper);
    scrollToBottom();
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'typing-indicator';
    el.id = 'typing';
    el.innerHTML = '<span></span><span></span><span></span>';
    chatMessages.appendChild(el);
    scrollToBottom();
  }

  function hideTyping() {
    const el = document.getElementById('typing');
    if (el) el.remove();
  }

  function showError(msg) {
    const existing = chatMessages.querySelector('.error-banner');
    if (existing) existing.remove();

    const el = document.createElement('div');
    el.className = 'error-banner';
    el.innerHTML = `<span>⚠️ ${msg}</span><button id="retry-btn">Try again</button>`;
    chatMessages.appendChild(el);
    scrollToBottom();

    document.getElementById('retry-btn').addEventListener('click', () => {
      el.remove();
      if (lastFailedMsg) {
        const retryText = lastFailedMsg;
        lastFailedMsg = null;
        // Remove the last user message from array to re-add
        if (messages.length > 1 && messages[messages.length - 1].role === 'user') {
          messages.pop();
        }
        sendMessage(retryText);
      }
    });
  }

  // ─── ESCALATION ───
  function triggerEscalation() {
    if (isEscalated) return;
    isEscalated = true;

    // Banner
    const banner = document.createElement('div');
    banner.className = 'escalation-banner';
    banner.innerHTML = '<span class="icon">⚠️</span> Connecting you to a human agent... Please hold on.';
    chatMessages.appendChild(banner);

    // Agent card
    const card = document.createElement('div');
    card.className = 'agent-card';
    card.innerHTML = `
      <h3>Agent Handoff</h3>
      <div class="agent-row">
        <div class="agent-avatar">RK</div>
        <div>
          <div class="agent-name">Raj Kumar</div>
          <div class="agent-role">Senior Support Agent</div>
        </div>
      </div>
      <div class="agent-detail"><strong>Estimated wait:</strong> ~2 minutes</div>
      <div class="agent-detail"><strong>Contact:</strong> support@shopease.com</div>
    `;
    chatMessages.appendChild(card);

    // Disable input
    userInput.disabled = true;
    sendBtn.disabled = true;
    userInput.placeholder = 'Chat handed off to agent...';

    // Hide quick replies
    quickReplies.style.display = 'none';

    // Log full conversation to console
    console.log('─── ESCALATION: Full Conversation History for Agent Briefing ───');
    console.log(JSON.parse(JSON.stringify(messages)));

    scrollToBottom();
  }

  function checkEscalationTriggers(text, sender) {
    const lower = text.toLowerCase();
    if (sender === 'user') {
      const triggers = ['talk to human', 'agent', 'human', 'speak to agent'];
      if (triggers.some(t => lower.includes(t))) return true;
    }
    if (sender === 'bot') {
      if (lower.includes('human agent')) return true;
    }
    return false;
  }

  // ─── API CALL ───
  async function callAPI() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: MODEL,
          messages: messages,
          temperature: TEMP,
          max_tokens: MAX_TOKENS
        }),
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || `API error ${res.status}`);
      }

      const data = await res.json();
      return data.choices[0].message.content.trim();
    } catch (err) {
      clearTimeout(timeout);
      if (err.name === 'AbortError') {
        throw new Error('Request timed out. Please check your connection.');
      }
      throw err;
    }
  }

  // ─── SEND MESSAGE ───
  async function sendMessage(text) {
    if (!text.trim() || isEscalated) return;

    const trimmed = text.trim();

    // Add user message
    addMessage(trimmed, 'user');
    messages.push({ role: 'user', content: trimmed });

    // Check escalation from user
    if (checkEscalationTriggers(trimmed, 'user')) {
      addMessage("Sure! I'll connect you with a human agent now. They'll be able to assist you further. 😊", 'bot');
      messages.push({ role: 'assistant', content: "Sure! I'll connect you with a human agent now. They'll be able to assist you further. 😊" });
      triggerEscalation();
      return;
    }

    // Show typing
    showTyping();
    sendBtn.disabled = true;
    lastFailedMsg = trimmed;

    try {
      const reply = await callAPI();
      hideTyping();

      addMessage(reply, 'bot');
      messages.push({ role: 'assistant', content: reply });
      lastFailedMsg = null;

      // Check escalation from bot response
      if (checkEscalationTriggers(reply, 'bot')) {
        triggerEscalation();
      }
    } catch (err) {
      hideTyping();
      showError(err.message || 'Something went wrong. Please try again.');
    } finally {
      sendBtn.disabled = isEscalated;
    }
  }

  // ─── EVENT LISTENERS ───
  sendBtn.addEventListener('click', () => {
    const text = userInput.value;
    userInput.value = '';
    userInput.style.height = 'auto';
    sendMessage(text);
    userInput.focus();
  });

  userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendBtn.click();
    }
  });

  userInput.addEventListener('input', autoResize);

  // Quick reply buttons
  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = btn.getAttribute('data-msg');
      userInput.value = msg;
      sendBtn.click();
    });
  });
})();
