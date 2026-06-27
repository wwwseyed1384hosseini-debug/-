const ChatModule = {
    messages: [],

    init() {
        try {
            const saved = localStorage.getItem('fitplus_messages');
            this.messages = saved ? JSON.parse(saved) : [];
        } catch (e) {
            this.messages = [];
        }
        this.render();
    },

    send() {
        const input = document.getElementById('chatInput');
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;
        
        const user = Auth.getUser();
        if (!user) return;

        this.messages.push({
            text: text,
            sender: user.name || 'کاربر',
            time: new Date().toLocaleTimeString('fa-IR')
        });

        localStorage.setItem('fitplus_messages', JSON.stringify(this.messages));
        input.value = '';
        this.render();
    },

    render() {
        const container = document.getElementById('chatMessages');
        if (!container) return;

        if (this.messages.length === 0) {
            container.innerHTML = '<p style="color:var(--text2);text-align:center;padding:20px;">هنوز پیامی ارسال نشده است.</p>';
            return;
        }

        container.innerHTML = this.messages.map(m => `
            <div class="chat-bubble user">
                <strong>${m.sender}</strong> <small style="opacity:0.7;">${m.time}</small>
                <br>${m.text}
            </div>
        `).join('');
        
        container.scrollTop = container.scrollHeight;
    },

    clear() {
        if (confirm('همه پیام‌ها پاک شوند؟')) {
            this.messages = [];
            localStorage.removeItem('fitplus_messages');
            this.render();
        }
    }
};