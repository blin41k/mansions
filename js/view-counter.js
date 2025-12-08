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
    
    function makeRequest(url) {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('Timeout')), 4000);
            
            fetch(url, {
                method: 'GET',
                mode: 'cors',
                cache: 'no-store'
            })
            .then(response => {
                clearTimeout(timeout);
                if (!response.ok) {
                    reject(new Error(`HTTP ${response.status}`));
                    return;
                }
                return response.json();
            })
            .then(data => resolve(data))
            .catch(error => {
                clearTimeout(timeout);
                reject(error);
            });
        });
    }
    
    function updateCounterWithAPI() {
        const apiUrl = `https://api.countapi.xyz/hit/${counterKey}`;
        
        makeRequest(apiUrl)
            .then(data => {
                if (data && typeof data.value === 'number') {
                    updateCounter(data.value);
                } else {
                    counterElement.textContent = 'Просмотров: ошибка';
                }
            })
            .catch(() => {
                counterElement.textContent = 'Просмотров: недоступно';
            });
    }
    
    updateCounterWithAPI();
})();

