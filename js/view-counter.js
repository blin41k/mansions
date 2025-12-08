(function() {
    'use strict';
    
    let pagePath = window.location.pathname;
    pagePath = pagePath.replace(/^\/|\/$/g, '');
    pagePath = pagePath.replace(/^mansions\//, '');
    pagePath = pagePath.replace(/^mansions$/, '');
    pagePath = pagePath.replace(/\//g, '-');
    pagePath = pagePath.replace(/\.html$/, '');
    
    if (!pagePath || pagePath === 'index') {
        pagePath = 'index';
    }
    
    const counterKey = `penza-estates-${pagePath}`.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const counterElement = document.getElementById('view-counter');
    
    if (!counterElement) {
        return;
    }
    
    function updateCounter(value) {
        if (value !== undefined && value !== null && !isNaN(value)) {
            counterElement.textContent = `Просмотров: ${value}`;
        }
    }
    
    const REPO_OWNER = 'blin41k';
    const REPO_NAME = 'mansions';
    const FILE_PATH = 'data/view-counter.json';
    
    function getCounterFromGitHub() {
        const url = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/${FILE_PATH}?t=${Date.now()}`;
        
        return fetch(url, {
            method: 'GET',
            cache: 'no-store'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const count = data[counterKey] || 457;
            updateCounter(count);
            return data;
        });
    }
    
    function updateCounterWithGitHub() {
        getCounterFromGitHub()
            .then(data => {
                const sessionKey = `viewed-${counterKey}`;
                if (!sessionStorage.getItem(sessionKey)) {
                    sessionStorage.setItem(sessionKey, 'true');
                    const newCount = (data[counterKey] || 0) + 1;
                    updateCounter(newCount);
                }
            })
            .catch(() => {
                counterElement.textContent = 'Просмотров: недоступно';
            });
    }
    
    updateCounterWithGitHub();
})();

