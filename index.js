// --- 1. МОДУЛЬ ШИФРУВАННЯ (Symmetric Encryption) ---
class Cipher {
    constructor(secretKey) {
        this.secretKey = secretKey;
    }

    // XOR шифрування + Base64 кодування
    encrypt(text) {
        let result = '';
        for (let i = 0; i < text.length; i++) {
            // XOR кожного символу з символом ключа
            result += String.fromCharCode(text.charCodeAt(i) ^ this.secretKey.charCodeAt(i % this.secretKey.length));
        }
        // Кодуємо в Base64, щоб можна було зберегти як рядок
        return btoa(result);
    }

    // Декодування Base64 + XOR розшифрування
    decrypt(encodedText) {
        let text = atob(encodedText);
        let result = '';
        for (let i = 0; i < text.length; i++) {
            result += String.fromCharCode(text.charCodeAt(i) ^ this.secretKey.charCodeAt(i % this.secretKey.length));
        }
        return result;
    }
}

const cipher = new Cipher("SECRET_LAB_KEY_123"); // Симетричний ключ

// --- 2. УПРАВЛІННЯ "БАЗОЮ ДАНИХ" (LocalStorage) ---

// Ініціалізація БД (Створення адміна, якщо немає)
function initDatabase() {
    const users = JSON.parse(localStorage.getItem('usersData')) || [];
    
    // Перевіряємо, чи є адмін
    const adminExists = users.some(u => cipher.decrypt(u.email) === 'admin@admin.com');
    
    if (!adminExists) {
        const adminUser = {
            firstName: cipher.encrypt('Admin'),
            lastName: cipher.encrypt('System'),
            email: cipher.encrypt('admin@admin.com'),
            password: cipher.encrypt('Admin123!'), // В реальності паролі хешують, а не шифрують, але для лаби ок
            role: 'admin'
        };
        users.push(adminUser);
        localStorage.setItem('usersData', JSON.stringify(users));
        console.log("Admin initialized");
    }
}

initDatabase();

// --- 3. UI ТА ВАЛІДАЦІЯ ---

const views = {
    auth: document.getElementById('auth-page'),
    admin: document.getElementById('admin-page'),
    user: document.getElementById('user-page'),
    nav: document.getElementById('navbar')
};

const form = document.getElementById('authForm');
const inputs = {
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    password: document.getElementById('password')
};
const submitBtn = document.getElementById('submitBtn');
const switchBtns = {
    login: document.getElementById('showLoginBtn'),
    register: document.getElementById('showRegisterBtn')
};

let isLoginMode = false; // Режим: false = реєстрація, true = вхід

// Перемикання режимів Вхід/Реєстрація
function toggleAuthMode(loginMode) {
    isLoginMode = loginMode;
    
    if (isLoginMode) {
        switchBtns.login.classList.add('active');
        switchBtns.register.classList.remove('active');
        document.getElementById('formTitle').textContent = "Вхід в систему";
        document.getElementById('submitBtn').textContent = "Увійти";
        
        // Ховаємо поля, непотрібні для логіну
        document.getElementById('nameGroup').classList.add('hidden');
        document.getElementById('surnameGroup').classList.add('hidden');
        
        // При вході валідація спрощена, розблоковуємо кнопку
        submitBtn.disabled = false;
    } else {
        switchBtns.register.classList.add('active');
        switchBtns.login.classList.remove('active');
        document.getElementById('formTitle').textContent = "Реєстрація";
        document.getElementById('submitBtn').textContent = "Зареєструватися";
        
        document.getElementById('nameGroup').classList.remove('hidden');
        document.getElementById('surnameGroup').classList.remove('hidden');
        submitBtn.disabled = true;
    }
    // Очистити помилки
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    document.querySelectorAll('input').forEach(el => el.classList.remove('valid', 'invalid'));
}

switchBtns.login.addEventListener('click', () => toggleAuthMode(true));
switchBtns.register.addEventListener('click', () => toggleAuthMode(false));

// Валідація (та сама, що і раніше)
const patterns = {
    name: /^[A-ZА-ЯІЇЄҐ][a-zа-яіїєґA-ZА-ЯІЇЄҐ]*$/, 
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
};

function validateInput(field, type) {
    if (isLoginMode) return; // Не валідувати жорстко при вході

    const value = field.value;
    const errorElement = document.getElementById(`error-${field.name}`);
    let isValid = true;
    let msg = "";

    if (type === 'password') {
        if (value.length < 8 || !/[A-Z]/.test(value) || !/[a-z]/.test(value) || !/\d/.test(value) || !/[!@#$%^&*]/.test(value)) {
            isValid = false;
            msg = "Мін 8 симв, Велика, мала, цифра, спец.символ";
        }
    } else if (type === 'name') {
        if (!patterns.name.test(value)) {
            isValid = false;
            msg = "З великої літери, тільки букви";
        }
    } else if (type === 'email') {
        if (!patterns.email.test(value)) {
            isValid = false;
            msg = "Невірний формат e-mail";
        }
    }

    errorElement.textContent = isValid ? "" : msg;
    field.classList.toggle('valid', isValid);
    field.classList.toggle('invalid', !isValid);
    
    checkFormValidity();
}

function checkFormValidity() {
    if (isLoginMode) return;
    const fields = [inputs.firstName, inputs.lastName, inputs.email, inputs.password];
    const allValid = fields.every(input => input.classList.contains('valid'));
    submitBtn.disabled = !allValid;
}

// Слухачі валідації
inputs.firstName.addEventListener('input', () => validateInput(inputs.firstName, 'name'));
inputs.lastName.addEventListener('input', () => validateInput(inputs.lastName, 'name'));
inputs.email.addEventListener('input', () => validateInput(inputs.email, 'email'));
inputs.password.addEventListener('input', () => validateInput(inputs.password, 'password'));

// Показати пароль
document.getElementById('showPass').addEventListener('change', (e) => {
    inputs.password.type = e.target.checked ? 'text' : 'password';
});

// --- 4. ОБРОБКА ФОРМИ ---

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const emailVal = inputs.email.value;
    const passVal = inputs.password.value;
    const users = JSON.parse(localStorage.getItem('usersData')) || [];

    if (isLoginMode) {
        // --- ЛОГІКА ВХОДУ ---
        // Шукаємо користувача (дешифруємо email кожного для перевірки)
        const user = users.find(u => cipher.decrypt(u.email) === emailVal && cipher.decrypt(u.password) === passVal);

        if (user) {
            loginUser(user);
        } else {
            alert("Невірний логін або пароль!");
        }

    } else {
        // --- ЛОГІКА РЕЄСТРАЦІЇ ---
        // Перевірка чи існує
        const exists = users.some(u => cipher.decrypt(u.email) === emailVal);
        if (exists) {
            alert("Користувач з таким email вже існує!");
            return;
        }

        // Створення об'єкта з ЗАШИФРОВАНИМИ даними
        const newUser = {
            firstName: cipher.encrypt(inputs.firstName.value),
            lastName: cipher.encrypt(inputs.lastName.value),
            email: cipher.encrypt(emailVal),
            password: cipher.encrypt(passVal),
            role: 'user' // Звичайний користувач
        };

        users.push(newUser);
        localStorage.setItem('usersData', JSON.stringify(users));
        
        alert("Реєстрація успішна! Тепер увійдіть.");
        toggleAuthMode(true); // Перемикаємо на вхід
    }
});

// --- 5. УПРАВЛІННЯ СЕСІЄЮ ТА СТОРІНКАМИ ---

function loginUser(user) {
    // Ховаємо auth, показуємо навігацію
    views.auth.classList.add('hidden');
    views.nav.classList.remove('hidden');
    document.getElementById('currentUserEmail').textContent = cipher.decrypt(user.email);

    if (user.role === 'admin') {
        renderAdminPage();
        views.admin.classList.remove('hidden');
    } else {
        renderUserPage(user);
        views.user.classList.remove('hidden');
    }
}

function renderAdminPage() {
    const users = JSON.parse(localStorage.getItem('usersData')) || [];
    const tbody = document.querySelector('#usersTable tbody');
    tbody.innerHTML = '';

    users.forEach(u => {
        const tr = document.createElement('tr');
        // Адмін бачить розшифровані дані
        tr.innerHTML = `
            <td>${cipher.decrypt(u.firstName)}</td>
            <td>${cipher.decrypt(u.lastName)}</td>
            <td>${cipher.decrypt(u.email)}</td>
            <td style="font-family:monospace; color:red;">${u.password.substring(0, 10)}...</td>
            <td>${u.role}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderUserPage(user) {
    const display = document.getElementById('userEncryptedData');
    // Показуємо користувачу, як виглядають його дані в базі
    display.textContent = JSON.stringify(user, null, 2);
}

// Вихід
document.getElementById('logoutBtn').addEventListener('click', () => {
    location.reload(); // Просте перезавантаження для виходу
});