'use strict';

// 长文档只高亮靠近视口的代码，隐藏标签页无需提前处理。
function highlight(block) {
    if (window.hljs && hljs.getLanguage(block.className.slice(9))) hljs.highlightElement(block);
}
const codeVisibility = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        codeVisibility.unobserve(target);
        highlight(target);
    }
}, { rootMargin: '450px' }) : null;

// 只渲染文档需要的 Markdown 元素，不保留原始 HTML、事件属性或脚本链接。
function renderMarkdown(container, source) {
    const template = document.createElement('template');
    template.innerHTML = marked.parse(source, { async: false });
    const permitted = new Set('H1 H2 H3 H4 H5 H6 UL OL LI P BR HR BLOCKQUOTE TABLE THEAD TBODY TR TH TD CODE PRE A IMG EM STRONG DEL'.split(' '));
    const ids = new Set();
    for (const el of template.content.querySelectorAll('*')) {
        if (!permitted.has(el.tagName) || el.namespaceURI !== 'http://www.w3.org/1999/xhtml') {
            el.replaceWith(el.textContent);
            continue;
        }
        const link = el.getAttribute('href') || '';
        const image = el.getAttribute('src') || '';
        const alt = el.getAttribute('alt');
        const language = el.className;
        const start = el.getAttribute('start');
        for (const attr of [...el.attributes]) el.removeAttribute(attr.name);
        if (el.tagName === 'A' && /^(?:https?:\/\/|#|mailto:|\/(?!\/)|\.{1,2}\/)/i.test(link)) {
            el.setAttribute('href', link);
            el.rel = 'noopener noreferrer';
        }
        if (el.tagName === 'IMG' && /^(?:https:\/\/|\/?(?:images|screenshots)\/)/i.test(image)) {
            el.src = image;
            el.alt = alt || '';
            el.loading = 'lazy';
        }
        if (el.tagName === 'CODE' && /^language-[\w-]+$/.test(language)) el.className = language;
        if (el.tagName === 'OL' && /^\d+$/.test(start)) el.start = Number(start);
        if (/^H\d$/.test(el.tagName)) {
            const slug = el.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replace(/ /g, '-');
            let id = slug;
            let n = 0;
            while (ids.has(id) || document.getElementById(id)) id = `${slug}-${++n}`;
            el.id = id;
            ids.add(id);
        }
    }
    container.replaceChildren(template.content);
    for (const block of container.querySelectorAll('pre code')) {
        if (block.className) {
            if (codeVisibility) codeVisibility.observe(block);
            else highlight(block);
        }
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'icon-btn';
        copy.title = '复制代码';
        copy.innerHTML = icon('copy');
        copy.onclick = () => copyText(block.textContent);
        block.before(copy);
    }
    for (const table of container.querySelectorAll('table')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'table-wrap';
        table.replaceWith(wrapper);
        wrapper.append(table);
    }
    if (location.hash) {
        try {
            const target = byId(decodeURIComponent(location.hash.slice(1)));
            if (target && container.contains(target)) target.scrollIntoView();
        } catch { /* 忽略格式错误的外部锚点 */ }
    }
}
