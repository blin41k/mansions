// Счетчик просмотров для GitHub Pages
// Использует глобальный API для единого счетчика на всех устройствах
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
    
    // Создаем уникальный ключ для страницы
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
    
    // Используем простой формат CountAPI: просто /hit/key (CountAPI создаст счетчик автоматически)
    const apiUrl = `https://api.countapi.xyz/hit/${counterKey}`;
    
    // Функция для работы со счетчиком с таймаутом и повторными попытками
    function fetchWithRetry(url, retries = 2, timeout = 6000) {
        return new Promise((resolve, reject) => {
            let attempts = 0;
            let timeoutId = null;
            
            function attempt() {
                attempts++;
                const controller = new AbortController();
                
                // Очищаем предыдущий таймаут если есть
                if (timeoutId) {
                    clearTimeout(timeoutId);
                }
                
                timeoutId = setTimeout(() => {
                    controller.abort();
                }, timeout);
                
                fetch(url, {
                    method: 'GET',
                    mode: 'cors',
                    cache: 'no-store',
                    headers: {
                        'Accept': 'application/json'
                    },
                    signal: controller.signal
                })
                .then(response => {
                    if (timeoutId) {
                        clearTimeout(timeoutId);
                        timeoutId = null;
                    }
                    if (!response.ok) {
                        // Если 404, это нормально - счетчик будет создан
                        if (response.status === 404) {
                            return { value: 0 };
                        }
                        throw new Error(`HTTP ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    if (timeoutId) {
                        clearTimeout(timeoutId);
                        timeoutId = null;
                    }
                    resolve(data);
                })
                .catch(error => {
                    if (timeoutId) {
                        clearTimeout(timeoutId);
                        timeoutId = null;
                    }
                    
                    // AbortError - это нормально при таймауте, не логируем как ошибку
                    const isAbortError = error.name === 'AbortError';
                    const isNetworkError = error.message && (
                        error.message.includes('Failed to fetch') || 
                        error.message.includes('NetworkError') ||
                        error.message.includes('Network request failed')
                    );
                    
                    if (attempts < retries && (isAbortError || isNetworkError)) {
                        // Повторяем попытку через 2 секунды
                        setTimeout(() => attempt(), 2000);
                    } else {
                        // Только для реальных ошибок создаем объект ошибки
                        if (isAbortError) {
                            reject(new Error('Timeout: сервер не отвечает'));
                        } else {
                            reject(error);
                        }
                    }
                });
            }
            
            attempt();
        });
    }
    
    // Обновляем счетчик через API (только глобальный, без localStorage)
    function updateCounterWithAPI() {
        // Просто увеличиваем счетчик - CountAPI создаст его автоматически при первом обращении
        fetchWithRetry(apiUrl, 3, 6000)
            .then(data => {
                if (data && typeof data.value === 'number') {
                    updateCounter(data.value);
                } else {
                    // Если формат неверный, показываем ошибку
                    counterElement.textContent = 'Просмотров: ошибка';
                }
            })
            .catch(error => {
                // Не логируем AbortError как ошибку - это нормальный таймаут
                if (error.name !== 'AbortError' && error.message !== 'Timeout: сервер не отвечает') {
                    console.error('Ошибка счетчика:', error);
                }
                // Показываем сообщение, но НЕ используем localStorage
                counterElement.textContent = 'Просмотров: загрузка...';
                
                // Пытаемся еще раз через 5 секунд
                setTimeout(() => {
                    fetchWithRetry(apiUrl, 1, 5000)
                        .then(data => {
                            if (data && typeof data.value === 'number') {
                                updateCounter(data.value);
                            }
                        })
                        .catch(() => {
                            counterElement.textContent = 'Просмотров: недоступно';
                        });
                }, 5000);
            });
    }
    
    // Запускаем обновление счетчика
    updateCounterWithAPI();
})();

