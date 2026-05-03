# AI-chatbot
# 🤖 ShopEase Support Assistant

An AI-powered customer support chatbot for **ShopEase**, built with vanilla HTML, CSS, and JavaScript. Uses the Groq API with the Llama 3.3 70B model to deliver fast, intelligent responses.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🧠 **AI-Powered Responses** | Uses Groq's Llama 3.3 70B model for natural, context-aware replies |
| 💬 **Multi-Turn Conversations** | Full conversation history maintained across messages |
| ⚡ **Quick Reply Buttons** | One-tap access to Track Order, Refund, Shipping, and Agent |
| 🔄 **Typing Indicator** | Animated dots displayed while waiting for AI response |
| 🚨 **Escalation System** | Auto-detects frustrated users and hands off to human agents |
| 🧑‍💼 **Agent Handoff Card** | Displays agent name, wait time, and contact info on escalation |
| ❌ **Error Handling** | Friendly error messages with "Try again" option |
| 📱 **Mobile Responsive** | Fully responsive design, works on all screen sizes |
| 🎨 **Modern UI** | Clean card layout with smooth animations and professional styling |

---

## 📁 Project Structure

```
chatbot/
├── index.html    → Main HTML structure
├── style.css     → All styles & animations
├── script.js     → Chat logic, API calls & escalation
└── README.md     → Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- Internet connection (for API calls and Google Fonts)

### Run Locally

1. **Clone or download** this repository.
2. **Open `index.html`** in your browser — that's it!

```bash
# Or serve with any static file server:
npx serve .
```

> **Note:** The chatbot calls the Groq API directly from the browser. No backend server is required.

---

## ⚙️ API Configuration

The chatbot is pre-configured with the following settings in `script.js`:

| Parameter | Value |
|---|---|
| **Endpoint** | `https://api.groq.com/openai/v1/chat/completions` |
| **Model** | `llama-3.3-70b-versatile` |
| **Temperature** | `0.5` |
| **Max Tokens** | `512` |
| **Timeout** | `30 seconds` |

To change the API key or model, edit the config section at the top of `script.js`:

```javascript
const API_URL   = 'https://api.groq.com/openai/v1/chat/completions';
const API_KEY   = 'your-api-key-here';
const MODEL     = 'llama-3.3-70b-versatile';
```

---

## 🧑‍💻 How It Works

### Chat Flow

1. User types a message or clicks a quick reply button.
2. Message is added to the conversation history array.
3. Full history (including system prompt) is sent to the Groq API.
4. Bot response is displayed with a typing animation.

### System Prompt

The bot acts as a **ShopEase customer support agent** and can help with:

- 📦 **Order tracking** — asks for order ID
- 💰 **Returns & refunds** — processed in 3–5 business days
- 🚚 **Shipping info** — free above ₹499, flat ₹49 below, 5–7 days delivery
- 🔑 **Account issues** — password reset via Forgot Password
- 📋 **Product FAQs**
- 📝 **Complaints & feedback**

### Escalation Triggers

The chat escalates to a human agent when:

| Trigger | Source |
|---|---|
| User types `"talk to human"`, `"agent"`, `"human"`, or `"speak to agent"` | User input |
| Bot response contains `"human agent"` | AI response |

**On escalation:**
- ⚠️ Yellow/amber warning banner is shown
- 🧑‍💼 Agent handoff card appears (Agent: **Raj Kumar**, Wait: **~2 min**)
- 🔒 Chat input and send button are disabled
- 🚫 Quick reply buttons are hidden
- 📋 Full conversation history is logged to the browser console

---

## 🎨 Customization

### Colors

Edit CSS custom properties in `style.css` under `:root`:

```css
:root {
  --user-bubble: #0b6bcb;   /* User message color */
  --bot-bubble: #f1f3f5;    /* Bot message color */
  --header-bg: linear-gradient(135deg, #0b6bcb 0%, #185abc 100%);
}
```

### Agent Info

Edit the escalation card in `script.js` inside the `triggerEscalation()` function:

```javascript
card.innerHTML = `
  <h3>Agent Handoff</h3>
  ...
  <div class="agent-name">Raj Kumar</div>
  <div class="agent-detail"><strong>Estimated wait:</strong> ~2 minutes</div>
  <div class="agent-detail"><strong>Contact:</strong> support@shopease.com</div>
`;
```

---

## 🛡️ Error Handling

| Scenario | Behavior |
|---|---|
| API call fails | Friendly error message with **Try again** button |
| Network timeout (30s) | Timeout error displayed |
| Invalid API response | Parsed error message shown |

---

