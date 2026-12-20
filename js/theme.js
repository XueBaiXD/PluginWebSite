const themes = { blue: '星夜蓝', purple: '幻紫', green: '翠竹', orange: '橙霞', pink: '玫红', cyan: '天青', light: '白昼' };
let currentTheme;
try {
    currentTheme = localStorage.getItem('cabin-theme') || localStorage.getItem('bairplay-theme') || localStorage.getItem('BaiReplay-theme');
} catch { /* 禁用存储时仍然使用默认配色。 */ }
document.documentElement.dataset.theme = Object.hasOwn(themes, currentTheme) ? currentTheme : 'blue';
