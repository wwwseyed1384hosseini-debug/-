const Auth = {
    STORAGE_KEY: 'fitplus_user',
    
    BELTS: [
        { name: 'سفید', emoji: '🥋', min: 0, max: 99 },
        { name: 'زرد', emoji: '🟡', min: 100, max: 249 },
        { name: 'نارنجی', emoji: '🟠', min: 250, max: 499 },
        { name: 'سبز', emoji: '🟢', min: 500, max: 799 },
        { name: 'آبی', emoji: '🔵', min: 800, max: 1199 },
        { name: 'بنفش', emoji: '🟣', min: 1200, max: 1699 },
        { name: 'قهوه‌ای', emoji: '🟤', min: 1700, max: 2299 },
        { name: 'مشکی', emoji: '⚫', min: 2300, max: Infinity }
    ],

    isLoggedIn() {
        const user = localStorage.getItem(this.STORAGE_KEY);
        return user !== null && user !== 'null' && user !== 'undefined' && user !== '';
    },

    getUser() {
        const raw = localStorage.getItem(this.STORAGE_KEY);
        try {
            if (!raw || raw === 'null' || raw === 'undefined') return null;
            const user = JSON.parse(raw);
            if (!user.points) user.points = 0;
            if (!user.streak) user.streak = 0;
            if (!user.badges) user.badges = [];
            return user;
        } catch (e) {
            return null;
        }
    },

    register(data) {
        const user = {
            name: data.name,
            age: data.age,
            weight: data.weight,
            goal: data.goal,
            streak: 0,
            points: 0,
            badges: [],
            createdAt: new Date().toISOString()
        };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        return user;
    },

    getBelt() {
        const user = this.getUser();
        if (!user) return { current: this.BELTS[0], next: this.BELTS[1], progress: 0, pointsToNext: 100, totalPoints: 0 };
        
        const points = user.points || 0;
        let currentBelt = this.BELTS[0];
        let nextBelt = this.BELTS[1];
        
        for (let i = 0; i < this.BELTS.length; i++) {
            if (points >= this.BELTS[i].min && points <= this.BELTS[i].max) {
                currentBelt = this.BELTS[i];
                nextBelt = this.BELTS[i + 1] || this.BELTS[i];
                break;
            }
        }
        
        const range = currentBelt.max - currentBelt.min;
        const progress = range > 0 ? Math.min(100, ((points - currentBelt.min) / range) * 100) : 100;
        const pointsToNext = nextBelt ? Math.max(0, nextBelt.min - points) : 0;
        
        return {
            current: currentBelt,
            next: nextBelt,
            progress: Math.floor(progress),
            pointsToNext: pointsToNext,
            totalPoints: points
        };
    },

    addPoints(amount) {
        const user = this.getUser();
        if (!user) return { upgraded: false };
        
        const oldBelt = this.getBelt();
        user.points = (user.points || 0) + amount;
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        const newBelt = this.getBelt();
        
        if (oldBelt.current.name !== newBelt.current.name) {
            return { upgraded: true, belt: newBelt.current, points: user.points };
        }
        
        return { upgraded: false, points: user.points };
    },

    incrementStreak() {
        const user = this.getUser();
        if (!user) return 0;
        
        const today = new Date().toISOString().slice(0, 10);
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        
        if (user.lastWorkoutDate === yesterday) {
            user.streak = (user.streak || 0) + 1;
        } else if (user.lastWorkoutDate !== today) {
            user.streak = 1;
        }
        
        user.lastWorkoutDate = today;
        
        if (user.streak === 7) {
            this.addBadge('🔥 هفته طلایی');
            user.points += 50;
        } else if (user.streak === 30) {
            this.addBadge('👑 ماه طلایی');
            user.points += 200;
        }
        
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        return user.streak;
    },

    addBadge(name) {
        const user = this.getUser();
        if (!user) return false;
        
        if (!user.badges) user.badges = [];
        if (!user.badges.find(b => b.name === name)) {
            user.badges.push({ name: name, earnedAt: new Date().toISOString() });
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
            return true;
        }
        return false;
    },

    getBadges() {
        const user = this.getUser();
        return user?.badges || [];
    },

    logout() {
        localStorage.removeItem(this.STORAGE_KEY);
        document.getElementById('bottomNav').style.display = 'none';
        if (typeof App !== 'undefined') App.navigate('home');
    },

    updateProfile(data) {
        const user = this.getUser();
        if (user) {
            Object.assign(user, data);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        }
    }
};

console.log('✅ Auth module loaded with belt system');