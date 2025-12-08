// Счетчик просмотров для GitHub Pages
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
    
    // Используем namespace и key для CountAPI
    const namespace = 'penza-estates';
    const key = pagePath;
    
    // URL API для счетчика (формат: /hit/namespace/key)
    const apiUrl = `https://api.countapi.xyz/hit/${namespace}/${key}`;
    const getUrl = `https://api.countapi.xyz/get/${namespace}/${key}`;
    
    // Элемент для отображения счетчика
    const counterElement = document.getElementById('view-counter');
    
    if (!counterElement) {
        console.error('Элемент счетчика не найден');
        return;
    }
    
    // Функция для обновления счетчика
    function updateCounter(value) {
        if (value !== undefined && value !== null && !isNaN(value)) {
            counterElement.textContent = `Просмотров: ${value}`;
        }
    }
    
    // Функция для создания счетчика
    function createCounter() {
        const createUrl = `https://api.countapi.xyz/create?namespace=${encodeURIComponent(namespace)}&key=${encodeURIComponent(key)}&value=0`;
        return fetch(createUrl, {
            method: 'GET',
            mode: 'cors'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .catch(error => {
            console.error('Ошибка создания счетчика:', error);
            throw error;
        });
    }
    
    // Функция для получения значения счетчика
    function getCounter() {
        return fetch(getUrl, {
            method: 'GET',
            mode: 'cors'
        })
        .then(response => {
            if (!response.ok) {
                if (response.status === 404) {
                    // Счетчик не существует, создаем его
                    return createCounter().then(() => getCounter());
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        });
    }
    
    // Функция для увеличения счетчика
    function incrementCounter() {
        return fetch(apiUrl, {
            method: 'GET',
            mode: 'cors'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        });
    }
    
    // Основная логика: получаем значение, затем увеличиваем
    getCounter()
        .then(data => {
            if (data && data.value !== undefined) {
                // Показываем текущее значение
                updateCounter(data.value);
                // Увеличиваем счетчик
                return incrementCounter();
            } else {
                throw new Error('Неверный формат ответа API');
            }
        })
        .then(data => {
            if (data && data.value !== undefined) {
                updateCounter(data.value);
            }
        })
        .catch(error => {
            console.error('Ошибка работы со счетчиком:', error);
            // Пытаемся создать счетчик заново
            createCounter()
                .then(() => incrementCounter())
                .then(data => {
                    if (data && data.value !== undefined) {
                        updateCounter(data.value);
                    } else {
                        counterElement.textContent = 'Просмотров: недоступно';
                    }
                })
                .catch(err => {
                    console.error('Критическая ошибка счетчика:', err);
                    counterElement.textContent = 'Просмотров: недоступно';
                });
        });
})();

