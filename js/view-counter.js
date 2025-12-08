// Счетчик просмотров для GitHub Pages
// Использует простой формат CountAPI
(function() {
    'use strict';
    
    // Получаем путь страницы для уникального ключа
    let pagePath = window.location.pathname;
    
    // Убираем начальный и конечный слэши
    pagePath = pagePath.replace(/^\/|\/$/g, '');
    
    // Убираем префикс 'mansions/' если сайт в подпапке
    pagePath = pagePath.replace(/^mansions\//, '');
    pagePath = pagePath.replace(/^mansions$/, '');
    
    // Заменяем слэши на дефисы
    pagePath = pagePath.replace(/\//g, '-');
    
    // Если путь заканчивается на .html, убираем расширение
    pagePath = pagePath.replace(/\.html$/, '');
    
    // Если путь пустой, используем 'index'
    if (!pagePath || pagePath === 'index') {
        pagePath = 'index';
    }
    
    // Создаем уникальный ключ для страницы (простой формат без namespace)
    const counterKey = `penza-estates-${pagePath}`.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    
    // Элемент для отображения счетчика
    const counterElement = document.getElementById('view-counter');
    
    if (!counterElement) {
        return;
    }
    
    // Функция для обновления счетчика
    function updateCounter(value) {
        if (value !== undefined && value !== null && !isNaN(value)) {
            counterElement.textContent = `Просмотров: ${value}`;
        }
    }
    
    // Используем простой формат CountAPI: /hit/key (без namespace)
    const apiUrl = `https://api.countapi.xyz/hit/${counterKey}`;
    const getUrl = `https://api.countapi.xyz/get/${counterKey}`;
    
    // Функция для работы со счетчиком с таймаутом
    function fetchWithTimeout(url, timeout = 4000) {
        return Promise.race([
            fetch(url, { 
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache'
            }),
            new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Timeout')), timeout)
            )
        ]);
    }
    
    // Пытаемся использовать CountAPI
    function tryCountAPI() {
        // Сначала просто увеличиваем счетчик (CountAPI создаст его автоматически)
        return fetchWithTimeout(apiUrl, 4000)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data && typeof data.value === 'number') {
                    updateCounter(data.value);
                    return true;
                }
                throw new Error('Неверный формат ответа');
            });
    }
    
    // Fallback: используем localStorage для локального подсчета
    function useLocalStorage() {
        const storageKey = `view-counter-${counterKey}`;
        let count = parseInt(localStorage.getItem(storageKey) || '0', 10);
        count++;
        localStorage.setItem(storageKey, count.toString());
        updateCounter(count);
        counterElement.style.opacity = '0.8';
        counterElement.title = 'Локальный счетчик (API недоступен)';
    }
    
    // Основная логика: пытаемся использовать API, если не получается - localStorage
    tryCountAPI()
        .then(success => {
            if (!success) {
                throw new Error('API не вернул данные');
            }
        })
        .catch(error => {
            // Тихая ошибка - просто используем localStorage
            useLocalStorage();
        });
})();

