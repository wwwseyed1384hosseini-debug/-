const Storage = {
    get(key, defaultValue = null) {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : defaultValue;
    },
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    remove(key) {
        localStorage.removeItem(key);
    }
};