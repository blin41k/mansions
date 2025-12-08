// Счетчик просмотров для GitHub Pages
(function() {
    // Получаем путь страницы для уникального ключа
    let pagePath = window.location.pathname;
    // Убираем начальный и конечный слэши, заменяем слэши на дефисы
    pagePath = pagePath.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'index';
    // Если путь заканчивается на .html, убираем расширение
    pagePath = pagePath.replace(/\.html$/, '');
    // Если путь пустой или равен 'index', используем 'index'
    if (!pagePath || pagePath === 'index') {
        pagePath = 'index';
    }
    
    const counterKey = `penza-estates-${pagePath}`;
    
    // URL API для счетчика
    const apiUrl = `https://api.countapi.xyz/hit/${counterKey}`;
    
    // Элемент для отображения счетчика
    const counterElement = document.getElementById('view-counter');
    
    if (counterElement) {
        // Загружаем текущее значение счетчика
        fetch(`https://api.countapi.xyz/get/${counterKey}`)
            .then(response => response.json())
            .then(data => {
                if (data.value !== undefined) {
                    counterElement.textContent = `Просмотров: ${data.value}`;
                }
            })
            .catch(error => {
                console.error('Ошибка загрузки счетчика:', error);
            });
        
        // Увеличиваем счетчик при загрузке страницы
        fetch(apiUrl)
            .then(response => response.json())
            .then(data => {
                if (data.value !== undefined) {
                    counterElement.textContent = `Просмотров: ${data.value}`;
                }
            })
            .catch(error => {
                console.error('Ошибка обновления счетчика:', error);
                counterElement.textContent = 'Просмотров: загрузка...';
            });
    }
})();

