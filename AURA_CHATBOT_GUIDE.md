# Aura Chatbot — PCOS Wellness Companion

## Overview
Aura is an interactive AI wellness companion built into the PCOS Care homepage. It provides personalized guidance for mood tracking, symptom management, lifestyle tips, and wellness education through a conversational interface.

## Features

### 🎯 Main Mood Tracking Options
Users can select from six primary moods:

#### 1. **😊 Energetic**
- **Actions:**
  - 🧘 Yoga Flow (2 min) — Displays a quick 2-minute yoga routine (neck rolls, cat-cow, child's pose, seated twist, forward fold)
  - 🥗 Today's Nutrition Tip — Shows a randomized wellness nutrition tip
  - 📊 Wellness Progress — Displays balance score and past-week wellness data

#### 2. **😴 Tired**
- **Actions:**
  - ⚡ Hormonal imbalance — Suggests gentle walks and breathing exercises
  - 🍎 Diet or hydration — Recommends iron/magnesium-rich foods (spinach, lentils, nuts)
  - 😴 Lifestyle or sleep — Offers to set a customizable sleep reminder

#### 3. **🤰 Bloated**
- **Actions:**
  - 🍽️ After meals — Suggests mindful eating habits (slow chewing, smaller portions)
  - 📅 Before periods — Recommends hydration and salt reduction
  - 🚫 After specific foods — Prompts user to log trigger foods (stored locally for pattern detection)

#### 4. **😰 Stressed**
- **Sub-options:**
  - 💼 Work or studies — Pomodoro technique, task breaks, short walks
  - 💕 Relationships — Journaling, meditation, boundary-setting
  - 💉 Health concerns — Small routines, celebrate wins
  - 💰 Financial stress — Relaxation, budgeting, journaling
- **Bonus:** Auto-offers 2-minute guided breathing exercise (4-4-6 pattern)

#### 5. **🎢 Mood Swings**
- **Actions:**
  - 🙏 Emotional grounding — Gratitude journaling guide
  - 🥗 Mood-boosting foods — Serotonin-rich food list (eggs, salmon, nuts, oats, turkey, bananas)
  - ✨ Quick relaxation — 1-minute breathing exercise (4-4-8 pattern)

#### 6. **🍪 Cravings**
- **Options:** Sweet, Salty, Caffeine
- **Smart Pattern Detection:** After logging the same craving 3+ times, Aura detects patterns and offers control tips:
  - Plan snacks ahead
  - Keep high-protein options ready
  - Brush teeth after meals
  - Stay well-hydrated
  - Manage stress and sleep

---

## 🎨 Visual Enhancements

### Modern UI/UX
- **Floating Button:** Pulsing gradient button (✨) with smooth animations
- **Responsive Design:** Adapts to mobile (full-screen mode) and desktop
- **Smooth Animations:** 
  - Slide-in widget
  - Fade-in messages
  - Hover effects on buttons
  - Hover transformations on options

### Message Display
- **Aura Messages:** Purple light background, left-aligned
- **User Messages:** Gradient purple-pink background, right-aligned
- **Emojis:** Every option and message has contextual emojis for visual interest
- **Line Breaks:** Messages preserve formatting for better readability

### Interactive Buttons
- **Gradient backgrounds** with smooth transitions
- **Hover effects:** Lift-up animation and enhanced shadows
- **Active states:** Scale down on click
- **Color coding:** Primary actions highlighted in gradient purple-pink

---

## 💾 Data Storage

### Local Storage (Browser)
All data is initially stored in the browser's `localStorage` for privacy:

```
aura_balance_score       — Current wellness score (0-100)
aura_week               — Array of 7 daily scores
aura_sleep_reminder     — User's preferred bedtime
aura_craving_counts     — Tracks how many times each craving type is logged
aura_bloat_triggers     — List of foods logged as bloating triggers
aura_events             — Complete log of all user interactions
```

### Backend Logging (Optional)
If the server is running, Aura also posts events to `/api/aura/log`:

**Endpoint:** `POST /api/aura/log`

**Payload Structure:**
```json
{
  "type": "energetic_selected",
  "ts": 1701324000000,
  "payload": { /* event-specific data */ },
  "receivedAt": "2025-11-30T12:00:00.000Z",
  "ip": "192.168.1.100"
}
```

**Stored at:** `backend/uploads/aura_logs.json`

Event types logged:
- `session_start` — User opens Aura
- `energetic_selected`, `energetic_yoga`, `energetic_nutrition`, `energetic_progress`
- `tired_selected`, `tired_hormonal`, `tired_diet`, `sleep_reminder_set`
- `bloated_selected`, `bloating_after_meals`, `bloating_before_period`, `bloat_trigger`
- `stressed_selected`, `stressed_work`, `stressed_relationships`, `stressed_health`, `stressed_finance`, `stressed_breathing`
- `mood_selected`, `mood_grounding`, `mood_food`, `mood_relax`
- `craving`, `craving_pattern_alert`

---

## 🚀 How to Run Locally

### Option 1: Frontend Only (Browser Storage Only)
```powershell
cd 'c:\Users\Lakshita\Desktop\PCOS_Care-2 - Copy'
python -m http.server 8000
# Open http://localhost:8000 in browser
```

### Option 2: With Backend Logging
**Terminal 1 — Start Server:**
```powershell
cd 'c:\Users\Lakshita\Desktop\PCOS_Care-2 - Copy\backend'
npm install  # if needed
node server.js
```

**Terminal 2 — Open Frontend:**
```powershell
cd 'c:\Users\Lakshita\Desktop\PCOS_Care-2 - Copy'
python -m http.server 8000
# Open http://localhost:8000 in browser
```

When server is running, event logs will accumulate in `backend/uploads/aura_logs.json`.

---

## 🔧 Technical Details

### Files
- **`aura-chat.js`** — Main widget logic (229 lines)
- **`aura-chat.css`** — Enhanced styling with animations (78 lines)
- **`index.html`** — Widget markup injected before closing body tag
- **`backend/server.js`** — Express endpoint for `/api/aura/log`

### Key Functions
- `startConversation()` — Initial greeting and mood selection
- `energeticFlow()`, `tiredFlow()`, etc. — Mood-specific flows
- `setOptions(items)` — Renders interactive buttons
- `appendMessage(text, who)` — Adds messages to chat
- `postEvent(type, payload)` — Logs events locally and to backend
- `registerCraving(type)` — Tracks cravings and triggers pattern alerts

---

## 🎯 Future Enhancements

### Potential Additions
1. **Progress Chart** — Visual wellness score trend (Chart.js)
2. **User Authentication** — Save per-user profiles and history
3. **Notifications** — Browser push notifications for reminders
4. **Export Reports** — Download wellness summaries as PDF
5. **AI Integration** — Connect to ML model for personalized recommendations
6. **Dark Mode** — Theme toggle
7. **Multi-language** — Support Hindi, regional languages
8. **Offline Mode** — Service workers for offline functionality

---

## 🛡️ Privacy & Security
- **No sensitive data** is collected without user consent
- **Local storage only** by default — data stays on device
- **Optional backend** — users can disable backend logging by modifying `postEvent()`
- **GDPR-friendly** — users can clear localStorage anytime

---

## 📞 Support & Troubleshooting

### Common Issues

**Q: Options don't appear after clicking a mood?**
- A: Clear browser cache and reload. Check browser console (F12) for errors.

**Q: Backend logging not working?**
- A: Ensure `backend/server.js` is running on port 3000. Check network tab in DevTools (F12).

**Q: Sleep reminder not persisting?**
- A: Browser might have storage limits. Try clearing cache or increasing quota.

---

## 📝 Notes
- All emojis are supported across modern browsers
- Mobile responsive — full-screen chat on phones
- Accessibility: Aria labels for screen readers included
- No external dependencies except Express (backend)

---

**Created:** November 30, 2025  
**Version:** 1.0  
**Status:** Production Ready
