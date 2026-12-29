'use strict';

/* ===== Общие функции ===== */
function find(selector) {  // Объявляем функцию-помощник: принимает CSS-селектор
  return document.querySelector(selector);
}
function load(key, fallback) {  // Функция чтения из localStorage; fallback — значение по умолчанию
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}
function save(key, value) {  // Функция сохранения в localStorage
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Не удалось сохранить', error);
  }
}

/* ===== Тёмная тема (все страницы) ===== */
const themeBtn = find('#theme-btn');  // Находим кнопку «Сменить тему» по id
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
function applyTheme(theme) {  // Функция включения темы: 'dark' или 'light'
  document.body.classList.toggle('dark', theme === 'dark');
  document.body.classList.toggle('light', theme === 'light');
}
applyTheme(load('theme', systemDark ? 'dark' : 'light'));
themeBtn.addEventListener('click', () => {
  const next = document.body.classList.contains('dark') ? 'light' : 'dark';
  applyTheme(next);
  save('theme', next);
});

/* ===== Часы в подвале (все страницы) ===== */
function showTime() {  // Функция вывода времени
  find('#clock').textContent = 'Время: ' + new Date().toLocaleTimeString('ru-RU');
}
showTime();
setInterval(showTime, 1000);  // Повторяем каждую 1000 мс, то есть каждую секунду

/* ===== Приветствие (главная) ===== */
const helloBtn = find('#hello-btn');  // Ищем кнопку приветствия; на других страницах будет null
if (helloBtn) {
  helloBtn.addEventListener('click', () => {
    alert('Привет! Добро пожаловать на мой сайт-профиль!');
  });
}

/* ===== Подробности биографии (Обо мне) ===== */
const bioBtn = find('#bio-btn');  // Кнопка «Скрыть подробности»
if (bioBtn) {
  bioBtn.addEventListener('click', () => {
    const details = find('#bio-details');  // Блок с подробностями
    details.hidden = !details.hidden;
    bioBtn.textContent = details.hidden ? 'Показать подробности' : 'Скрыть подробности';
  });
}

/* ===== Добавление друга ===== */
const addBtn = find('#add-friend-btn');  // Кнопка «Добавить друга»
if (addBtn) {
  const addForm = find('#add-friend-form');  // Скрытая форма с полем имени
  addBtn.addEventListener('click', () => {
    addForm.hidden = false;
    find('#friend-name').focus();
  });
  addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = find('#friend-name').value.trim();  // Берём текст из поля и убираем пробелы по краям
    find('#friend-error').textContent = name ? '' : 'Введите имя';
    if (!name) return;
    const card = document.createElement('article');
    card.className = 'card';
    const title = document.createElement('h3');
    title.textContent = name;
    const text = document.createElement('p');
    text.textContent = 'Новый друг в моём списке.';
    card.append(title, text);
    find('.friends-list').appendChild(card);
    addForm.reset();
    addForm.hidden = true;
  });
}

/* ===== Галерея и слайдер (Увлечения) ===== */
const slides = [
  { src: 'images/hobby1.jpg', alt: 'Спортивный зал' },
  { src: 'images/hobby2.jpg', alt: 'Фортепиано' },
  { src: 'images/group.jpg', alt: 'Учебная группа' }
];
function showImage(img, item) {  // Функция: показать картинку item в элементе img
  img.src = item.src;
  img.alt = item.alt;
}
document.querySelectorAll('.thumb').forEach((thumb, i) => {
  thumb.addEventListener('click', () => showImage(find('#gallery-main'), slides[i]));
});
const slide = find('#slide');  // Картинка слайдера
if (slide) {
  let current = 0;
  function goTo(step) {  // Функция перехода: step = 1 вперёд, -1 назад
    current = (current + step + slides.length) % slides.length;
    showImage(slide, slides[current]);
    find('#slide-info').textContent = (current + 1) + ' / ' + slides.length;
  }
  find('#prev-btn').addEventListener('click', () => goTo(-1));
  find('#next-btn').addEventListener('click', () => goTo(1));
}

/* ===== To-Do список с localStorage ===== */
const todoForm = find('#todo-form');  // Форма добавления задачи
if (todoForm) {
  const list = find('#todo-list');  // Список задач
  let tasks = load('tasks', []);
  if (!Array.isArray(tasks)) tasks = [];
  function makeButton(label, action) {  // Функция создания кнопки с действием
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    return button;
  }
  function update() {  // Сохранить и перерисовать
    save('tasks', tasks);
    render();
  }
  function render() {  // Функция вывода списка на экран
    list.innerHTML = '';
    tasks.forEach((task, i) => {
      const item = document.createElement('li');
      item.classList.toggle('done', task.done);
      const text = document.createElement('span');
      text.textContent = task.text;
      const doneBtn = makeButton(task.done ? 'Вернуть' : 'Готово', () => {
        task.done = !task.done;
        update();
      });
      const deleteBtn = makeButton('Удалить', () => {
        tasks.splice(i, 1);
        update();
      });
      item.append(text, doneBtn, deleteBtn);
      list.appendChild(item);
    });
  }
  todoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = find('#todo-input');  // Поле ввода
    const text = input.value.trim();
    find('#todo-error').textContent = text ? '' : 'Введите задачу';
    if (!text) return;
    tasks.push({ text: text, done: false });
    input.value = '';
    update();
  });
  render();
}

/* ===== Расписание: показать, скрыть и поиск (Группа) ===== */
const scheduleBtn = find('#schedule-btn');  // Кнопка расписания
if (scheduleBtn) {
  scheduleBtn.addEventListener('click', () => {
    const box = find('#schedule-box');  // Блок с расписанием
    box.hidden = !box.hidden;
    scheduleBtn.textContent = box.hidden ? 'Показать расписание' : 'Скрыть расписание';
  });
  const days = Array.from(document.querySelectorAll('.schedule tbody')).map((body) => ({
    cell: body.querySelector('th'),
    rows: Array.from(body.rows)
  }));
  find('#search').addEventListener('input', (event) => {
    const query = event.target.value.trim().toLowerCase();
    let found = 0;
    days.forEach((day) => {
      const visible = day.rows.filter((row) => {
        const cells = Array.from(row.querySelectorAll('td'));
        const match = cells.some((cell) => cell.textContent.toLowerCase().includes(query));
        row.hidden = !match;
        return match;
      });
      found += visible.length;
      if (visible.length) {
        visible[0].prepend(day.cell);
        day.cell.rowSpan = visible.length;
      }
    });
    find('#not-found').hidden = found > 0;
  });
}

/* ===== Карта с меткой ===== */
const map = find('#map');  // Область карты
if (map) {
  map.addEventListener('click', (event) => {
    const rect = map.getBoundingClientRect();
    const x = Math.round(event.clientX - rect.left - map.clientLeft);
    const y = Math.round(event.clientY - rect.top - map.clientTop);
    const marker = find('#marker');  // Метка
    marker.hidden = false;
    marker.style.left = x + 'px';
    marker.style.top = y + 'px';
    find('#coords').textContent = 'Координаты метки: x = ' + x + ', y = ' + y;
  });
}

/* ===== Проверка форм ===== */
function getError(field) {  // Функция возвращает текст ошибки для поля или пустую строку
  const value = field.type === 'password' ? field.value : field.value.trim();
  if (field.type === 'checkbox') return field.checked ? '' : 'Нужно поставить галочку';
  if (field.type === 'radio') return field.form.querySelector('[name="gender"]:checked') ? '' : 'Выберите пол';
  if (!value) return 'Заполните это поле';
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Неверный формат email';
  if (field.minLength > 0 && value.length < field.minLength) return 'Минимум символов: ' + field.minLength;
  if (field.max && value > field.max) return 'Дата слишком поздняя';
  if (field.id === 'pass2' && value !== find('#pass').value) return 'Пароли не совпадают';
  return '';
}
function checkField(field) {  // Проверить одно поле и показать результат
  const id = field.type === 'radio' ? field.name : field.id;
  const message = getError(field);
  find('#' + id + '-error').textContent = message;
  return message === '';
}
document.querySelectorAll('.validate').forEach((form) => {
  const fields = form.querySelectorAll('input, textarea, select');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const results = Array.from(fields).map(checkField);
    form.querySelector('.success').hidden = !results.every(Boolean);
  });
  form.addEventListener('input', (event) => {
    checkField(event.target);
    form.querySelector('.success').hidden = true;
  });
  form.addEventListener('reset', () => {
    form.querySelectorAll('.error').forEach((error) => { error.textContent = ''; });
    form.querySelector('.success').hidden = true;
  });
});

/* ===== Появление блоков при прокрутке ===== */
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !calm) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll('.content section').forEach((section) => {
    section.classList.add('reveal');
    observer.observe(section);
  });
}
