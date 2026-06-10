// Переменные для хранения данных
let selectedFile = null;
let selectedFormat = null;
let convertedBlobUrl = null;

// Находим элементы на странице
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const info = document.getElementById('info');
const convertBtn = document.getElementById('convertBtn');
const downloadBtn = document.getElementById('downloadBtn');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const historyList = document.getElementById('historyList');

// Функция плавной прокрутки
function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

// Клик по зоне открывает окно выбора файла
dropZone.addEventListener('click', () => fileInput.click());

// Обработка перетаскивания файлов мыcounterшкой (Drag & Drop)
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#818cf8'; // меняем цвет рамки при наведении
});

dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '#38bdf8';
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#38bdf8';
    if (e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
    }
});

// Обработка выбора через меню файлов
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    // Проверяем, что это точно картинка
    if (!file.type.startsWith('image/')) {
        alert('Пожалуйста, выберите файл-картинку!');
        return;
    }
    selectedFile = file;
    info.textContent = `Выбран файл: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    
    // Сбрасываем старый результат, если он был
    downloadBtn.style.display = 'none';
    progressFill.style.width = '0%';
    progressText.textContent = 'Ожидание конвертации...';
}

// Выбор формата
const formatButtons = document.querySelectorAll('.format');
formatButtons.forEach(button => {
    button.addEventListener('click', () => {
        formatButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        selectedFormat = button.getAttribute('data-format');
    });
});

// Кнопка НАСТОЯЩЕЙ конвертации
convertBtn.addEventListener('click', () => {
    if (!selectedFile) {
        alert('Сначала загрузите картинку!');
        return;
    }
    if (!selectedFormat) {
        alert('Выберите формат!');
        return;
    }

    progressText.textContent = 'Чтение файла...';
    progressFill.style.width = '30%';

    // Читаем файл в память браузера
    const reader = new FileReader();
    reader.onload = function (event) {
        progressFill.style.width = '60%';
        progressText.textContent = 'Обработка картинки...';

        const img = new Image();
        img.onload = function () {
            // Создаем виртуальный холст для перерисовки
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            
            // Рисуем картинку на холсте
            ctx.drawImage(img, 0, 0);

            // Определяем правильный системный тип формата
            let mimeType = 'image/png';
            if (selectedFormat === 'jpeg') mimeType = 'image/jpeg';
            if (selectedFormat === 'webp') mimeType = 'image/webp';

            progressFill.style.width = '90%';
            progressText.textContent = 'Сохранение результата...';

            // Превращаем холст в настоящий файл
            canvas.toBlob((blob) => {
                if (convertedBlobUrl) {
                    URL.revokeObjectURL(convertedBlobUrl); // очищаем старую память
                }
                
                // Создаем ссылку на новый готовый файл
                convertedBlobUrl = URL.createObjectURL(blob);

                progressFill.style.width = '100%';
                progressText.textContent = 'Готово к скачиванию!';
                downloadBtn.style.display = 'inline-block';

                // Настраиваем кнопку скачивания
                downloadBtn.onclick = () => {
                    const a = document.createElement('a');
                    a.href = convertedBlobUrl;
                    const nameWithoutExt = selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.'));
                    a.download = `${nameWithoutExt}.${selectedFormat}`;
                    a.click();
                };

                // Добавляем в историю на панели справа
                addToHistory(selectedFile.name, selectedFormat);
            }, mimeType, 0.9); // 0.9 — это качество сжатия для JPG/WebP
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(selectedFile);
});


