// Aura Chat Widget — Enhanced with visual polish and interactive features
(function(){
    const toggle = document.getElementById('aura-toggle');
    const widget = document.getElementById('aura-widget');
    const closeBtn = document.getElementById('aura-close');
    const messagesEl = document.getElementById('aura-messages');
    const optionsEl = document.getElementById('aura-options');
    const clearBtn = document.getElementById('aura-clear');

    toggle.innerText = '✨';  // Set Aura icon

    function openWidget(){ widget.style.display='flex'; widget.setAttribute('aria-hidden','false'); scrollBottom(); }
    function closeWidget(){ widget.style.display='none'; widget.setAttribute('aria-hidden','true'); }

    toggle.addEventListener('click', ()=>{
        if(widget.style.display==='flex') closeWidget();
        else {
            openWidget();
            if(!sessionStorage.getItem('aura_seen')) {
                sessionStorage.setItem('aura_seen','1');
                startConversation();
            }
        }
    });
    closeBtn.addEventListener('click', closeWidget);
    clearBtn.addEventListener('click', ()=>{ messagesEl.innerHTML=''; optionsEl.innerHTML=''; startConversation(); });

    function appendMessage(text, who='aura'){
        const wrap = document.createElement('div');
        wrap.className = 'aura-msg ' + (who==='aura' ? 'aura' : 'user');
        const bubble = document.createElement('div');
        bubble.className='msg-bubble';
        bubble.innerText = text;
        wrap.appendChild(bubble);
        messagesEl.appendChild(wrap);
        scrollBottom();
    }

    function scrollBottom(){ setTimeout(()=>{ messagesEl.scrollTop = messagesEl.scrollHeight; }, 60); }

    function setOptions(items){
        optionsEl.innerHTML='';
        items.forEach(it=>{
            const btn = document.createElement('button');
            btn.textContent = it.label;
            if(it.primary) btn.classList.add('primary');
            btn.addEventListener('click', ()=>{
                appendMessage(it.label,'user');
                optionsEl.innerHTML='';
                if(it.onClick) it.onClick();
            });
            optionsEl.appendChild(btn);
        });
    }

    // non-blocking backend logger
    function postEvent(type,payload){
        const url='/api/aura/log';
        const body={type,ts:Date.now(),payload};
        try{
            const storageKey='aura_events';
            const all=JSON.parse(localStorage.getItem(storageKey)||'[]');
            all.push(body);
            localStorage.setItem(storageKey,JSON.stringify(all));
        }catch(e){}
        if(navigator.onLine){
            fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{});
        }
    }

    const nutritionTips=[
        '🥗 Include lean proteins and colorful vegetables at meals.',
        '🥜 Snack on nuts, seeds and fruit to moderate cravings.',
        '💧 Stay hydrated — aim for 8 cups of water daily.',
        '🌾 Add fiber-rich foods: whole grains, legumes, fruits.'
    ];
    function randomTip(){ return nutritionTips[Math.floor(Math.random()*nutritionTips.length)]; }

    function startConversation(){
        appendMessage("👋 Hi, I'm Aura, your PCOS wellness companion. How are you feeling today?");
        setOptions([
            {label:' Energetic', onClick: energeticFlow},
            {label:' Tired', onClick: tiredFlow},
            {label:' Bloated', onClick: bloatedFlow},
            {label:' Stressed', onClick: stressedFlow},
            {label:' Mood Swings', onClick: moodFlow},
            {label:' Cravings', onClick: cravingsFlow}
        ]);
        postEvent('session_start',{seen:true});
    }

    // ENERGETIC FLOW
    function energeticFlow(){
        appendMessage("🌟 That's great! What would you like to do today?");
        setOptions([
            {label:'🧘 Yoga Flow (2 min)', onClick: showYoga},
            {label:'🥗 Today\'s Nutrition Tip', onClick: ()=>{
                const tip=randomTip();
                appendMessage(tip);
                postEvent('energetic_nutrition',{tip});
            }},
            {label:'📊 Wellness Progress', onClick: showProgress}
        ]);
        postEvent('energetic_selected',{});
    }

    function showYoga(){
        appendMessage("🧘 2-Minute Yoga Flow:\n\n1️⃣ Neck rolls — 20s\n2️⃣ Cat-cow stretch — 30s\n3️⃣ Child's pose (breathe) — 30s\n4️⃣ Seated twist — 20s\n5️⃣ Gentle forward fold — 20s\n\n✅ Perfect for energizing your body!");
        postEvent('energetic_yoga',{});
    }

    function showProgress(){
        let score=localStorage.getItem('aura_balance_score');
        if(!score){ score=Math.floor(60 + Math.random()*30); localStorage.setItem('aura_balance_score',score); }
        let week=JSON.parse(localStorage.getItem('aura_week')||'null');
        if(!week){ week=[70,68,72,69,71,73,70]; localStorage.setItem('aura_week',JSON.stringify(week)); }
        const emoji = score >= 75 ? '🌟' : score >= 60 ? '😊' : '💪';
        appendMessage(emoji + ' Your balance score: '+score+'/100\n📈 Past week: '+week.join('%, ')+'%');
        postEvent('energetic_progress',{score,week});
    }

    // TIRED FLOW
    function tiredFlow(){
        appendMessage("😴 Seems like you need some rest. What do you think is causing it?");
        setOptions([
            {label:'⚡ Hormonal imbalance', onClick: ()=>{
                appendMessage("🚶 Try gentle short walks, light stretching, and breathing exercises.\n💡 Tip: Even 5 minutes of movement can boost energy!");
                postEvent('tired_hormonal',{});
            }},
            {label:'🍎 Diet or hydration', onClick: ()=>{
                appendMessage("🥬 Consider magnesium or iron-rich foods:\n• Spinach • Lentils • Nuts • Seeds\n💧 Hydrate regularly — dehydration causes fatigue!");
                postEvent('tired_diet',{});
            }},
            {label:'😴 Lifestyle or sleep', onClick: askSetSleepReminder}
        ]);
        postEvent('tired_selected',{});
    }

    function askSetSleepReminder(){
        appendMessage("🕐 Would you like me to set a sleep reminder?");
        setOptions([
            {label:'✅ Yes, set reminder', onClick: ()=>{
                const time=prompt('Enter preferred bedtime (e.g. 22:30)');
                if(time){ localStorage.setItem('aura_sleep_reminder',time); appendMessage('⏰ Sleep reminder set for '+time+'\n💤 Try winding down 30 minutes before bed!'); postEvent('sleep_reminder',{time}); }
                else appendMessage('No problem — reminder not set.');
            }},
            {label:'❌ No thanks', onClick: ()=>{ appendMessage('Okay — if you change your mind, I can set it later.'); }}
        ]);
    }

    // CRAVINGS FLOW
    function cravingsFlow(){
        appendMessage("🍪 What type of craving are you experiencing?");
        setOptions([
            {label:'🍫 Sweet', onClick: ()=>{ appendMessage("🍌 Try fruits, Greek yogurt, or a small piece of dark chocolate.\n💡 Dark chocolate is rich in antioxidants!"); registerCraving('Sweet'); postEvent('craving',{type:'Sweet'}); }},
            {label:'🧂 Salty', onClick: ()=>{ appendMessage("🥒 Try roasted chickpeas, unsalted nuts, or roasted veggies.\n💧 Sometimes salt cravings mean you need hydration!"); registerCraving('Salty'); postEvent('craving',{type:'Salty'}); }},
            {label:'☕ Caffeine', onClick: ()=>{ appendMessage("🍵 Try herbal tea, green tea, or warm lemon water.\n💡 Decaf tea gives you the ritual without the caffeine!"); registerCraving('Caffeine'); postEvent('craving',{type:'Caffeine'}); }}
        ]);
    }

    function registerCraving(type){
        const key='aura_craving_counts';
        let obj=JSON.parse(localStorage.getItem(key)||'{}');
        obj[type]=(obj[type]||0)+1;
        localStorage.setItem(key,JSON.stringify(obj));
        postEvent('craving',{type});
        if(obj[type]>=3){
            appendMessage("📊 Aura noticed you often log "+type.toLowerCase()+" cravings.\n💡 Would you like some tips to control them?");
            setOptions([
                {label:'💡 Yes, show tips', onClick: ()=>{ appendMessage("📌 Tips to manage cravings:\n• Plan snacks ahead\n• Keep high-protein options ready\n• Brush teeth after meals\n• Stay well-hydrated\n• Manage stress and sleep"); postEvent('craving_pattern',{type}); }},
                {label:'❌ Not now', onClick: ()=>{ appendMessage("No problem — I'll check in later."); }}
            ]);
        }
    }

    // BLOATED FLOW
    function bloatedFlow(){
        appendMessage("🤰 Bloating can have several causes. When do you feel it most?");
        setOptions([
            {label:'🍽️ After meals', onClick: ()=>{ appendMessage("🍽️ Try mindful eating habits:\n• Slow bites\n• Smaller portions\n• Avoid carbonated drinks\n• Chew thoroughly"); postEvent('bloating_after_meals',{}); }},
            {label:'📅 Before periods', onClick: ()=>{ appendMessage("💧 Stay hydrated and reduce salt intake.\n🚶 Try light walking — it helps tremendously!"); postEvent('bloating_before_period',{}); }},
            {label:'🚫 After specific foods', onClick: logBloatTrigger}
        ]);
        postEvent('bloated_selected',{});
    }

    function logBloatTrigger(){
        const food=prompt('Which food caused bloating? (e.g. beans, dairy, fried foods)');
        if(!food){ appendMessage('No food logged.'); return; }
        const key='aura_bloat_triggers';
        const list=JSON.parse(localStorage.getItem(key)||'[]');
        list.push({food,ts:Date.now()});
        localStorage.setItem(key,JSON.stringify(list));
        appendMessage('✅ Logged "'+food+'" as a trigger.\n📊 I\'ll watch for patterns to help you avoid bloating!');
        postEvent('bloat_trigger',{food});
    }

    // STRESSED FLOW
    function stressedFlow(){
        appendMessage("😰 What's been stressing you out lately?");
        setOptions([
            {label:'💼 Work or studies', onClick: ()=>{ appendMessage("⏱️ Try Pomodoro: 25-min focus, 5-min breaks\n🚶 Schedule short walks between tasks\n📱 Minimize distractions"); postEvent('stressed_work',{}); }},
            {label:'💕 Relationships', onClick: ()=>{ appendMessage("📝 Try journaling your feelings\n🧘 Meditation can help process emotions\n💬 Consider talking to someone you trust"); postEvent('stressed_relationships',{}); }},
            {label:'💉 Health concerns', onClick: ()=>{ appendMessage("📌 Focus on small, achievable routines\n✅ Celebrate small wins\n📖 Consult reliable health resources"); postEvent('stressed_health',{}); }},
            {label:'💰 Financial stress', onClick: ()=>{ appendMessage("💰 Break down finances into small steps\n🧘 Try relaxation exercises\n📝 Budget planning can reduce anxiety"); postEvent('stressed_finance',{}); }}
        ]);
        setTimeout(()=>{
            appendMessage("🫁 Would you like a 2-minute guided breathing exercise?");
            setOptions([
                {label:'✅ Yes, guide me', onClick: ()=>{ appendMessage("🫁 Breathing Exercise: 4-4-6 Pattern\n\n👃 Inhale for 4 seconds\n⏸️ Hold for 4 seconds\n😮‍💨 Exhale for 6 seconds\n\n🔄 Repeat for 2 minutes\n\n✨ You've got this! Feel free to do it again anytime."); postEvent('stressed_breathing',{}); }},
                {label:'⏭️ Maybe later', onClick: ()=>{ appendMessage("Okay — I'll be here whenever you need it."); }}
            ]);
        },350);
        postEvent('stressed_selected',{});
    }

    // MOOD SWINGS FLOW
    function moodFlow(){
        appendMessage("🎢 Mood changes can happen due to hormonal fluctuations.\n💭 What would help you most right now?");
        setOptions([
            {label:'🙏 Emotional grounding', onClick: ()=>{ appendMessage("🙏 Gratitude Journaling:\n1️⃣ List 3 things you're grateful for\n2️⃣ Write why each one matters\n3️⃣ Take a deep breath\n\n💡 Even small things count!"); postEvent('mood_grounding',{}); }},
            {label:'🥗 Mood-boosting foods', onClick: ()=>{ appendMessage("🥚 Serotonin-boosting foods:\n• Eggs (high in tyrosine)\n• Salmon (omega-3s)\n• Nuts (mood minerals)\n• Oats (slow-release energy)\n• Turkey (tryptophan)\n• Bananas (B vitamins)"); postEvent('mood_food',{}); }},
            {label:'✨ Quick relaxation', onClick: ()=>{ appendMessage("✨ 1-Minute Breathing:\n\n👃 4 sec inhale\n⏸️ 4 sec hold\n😮‍💨 8 sec exhale\n\n🔄 Repeat 5 times\n\n😌 Notice how you feel!"); postEvent('mood_relax',{}); }}
        ]);
        postEvent('mood_selected',{});
    }

    // INIT
    function init(){ if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',()=>{}); } }
    window.auraStartConversation=startConversation;
    init();

})();
