import SuccessReg from './alfabet/success-reg.js';

// Елементи форми
const form = document.querySelector('#form');
const nameInput = document.querySelector('#name');
const surnameInput = document.querySelector('#surname');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const showPassCheckbox = document.querySelector('#showPass');
const submitBtn = document.querySelector('#submitBtn');

// Елементи попапу
const popup = document.querySelector('#popup');
const closePopupBtn = document.querySelector('#closePopup');
const closeBtn = document.querySelector('#closeBtn');
const userNameDisplay = document.querySelector('#userNameDisplay');

// Об'єкт класу SuccessReg (якщо файл існує)
let successReg;
try {
    successReg = new SuccessReg();
} catch (e) {
    console.warn("SuccessReg module not found or failed to load.");
}

// 1. Функція показу/приховування пароля
showPassCheckbox.addEventListener('change', () => {
    if (showPassCheckbox.checked) {
        passwordInput.type = 'text';
    } else {
        passwordInput.type = 'password';
    }
});

// 2. Логіка валідації
const patterns = {
    // Англ або Укр літери, перша - велика.
    // ^[A-ZА-ЯІЇЄҐ] - початок з великої
    // [a-zа-яіїєґA-ZА-ЯІЇЄҐ]*$ - далі будь-які літери
    name: /^[A-ZА-ЯІЇЄҐ][a-zа-яіїєґA-ZА-ЯІЇЄҐ]*$/, 
    surname: /^[A-ZА-ЯІЇЄҐ][a-zа-яіїєґA-ZА-ЯІЇЄҐ]*$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
};

// Функція перевірки окремого поля
function validateInput(field, regex, errorElementId, type) {
    const value = field.value;
    const errorElement = document.getElementById(errorElementId);
    let isValid = true;
    let errorMessage = "";

    // Логіка для Пароля (складна перевірка)
    if (type === 'password') {
        if (value.length < 8) {
            isValid = false;
            errorMessage = "Мінімум 8 символів.";
        } else if (!/[A-Z]/.test(value)) {
            isValid = false;
            errorMessage = "Має містити хоча б одну велику літеру.";
        } else if (!/[a-z]/.test(value)) {
            isValid = false;
            errorMessage = "Має містити хоча б одну маленьку літеру.";
        } else if (!/\d/.test(value)) {
            isValid = false;
            errorMessage = "Має містити хоча б одну цифру.";
        } else if (!/[!@#$%^&*]/.test(value)) {
            isValid = false;
            errorMessage = "Має містити спец. символ (!@#$%^&*).";
        }
    } 
    // Логіка для Ім'я та Прізвища
    else if (type === 'name' || type === 'surname') {
        if (!regex.test(value)) {
            isValid = false;
            errorMessage = "Має починатися з великої літери (лише букви).";
        }
    }
    // Логіка для Email
    else if (type === 'email') {
        if (!regex.test(value)) {
            isValid = false;
            errorMessage = "Невірний формат e-mail.";
        }
    }

    // Візуалізація результату
    if (isValid && value.length > 0) {
        field.classList.add('valid');
        field.classList.remove('invalid');
        errorElement.textContent = "";
    } else if (!isValid && value.length > 0) {
        field.classList.add('invalid');
        field.classList.remove('valid');
        errorElement.textContent = errorMessage;
    } else {
        // Якщо поле пусте
        field.classList.remove('valid');
        field.classList.remove('invalid');
        errorElement.textContent = "";
    }

    checkFormValidity();
}

// 3. Перевірка всієї форми для активації кнопки
function checkFormValidity() {
    // Перевіряємо, чи всі поля мають клас 'valid'
    const inputs = [nameInput, surnameInput, emailInput, passwordInput];
    const allValid = inputs.every(input => input.classList.contains('valid'));

    if (allValid) {
        submitBtn.removeAttribute('disabled');
    } else {
        submitBtn.setAttribute('disabled', 'true');
    }
}

// 4. Додавання слухачів подій (Live Validation)
nameInput.addEventListener('input', () => validateInput(nameInput, patterns.name, 'error-name', 'name'));
surnameInput.addEventListener('input', () => validateInput(surnameInput, patterns.surname, 'error-surname', 'surname'));
emailInput.addEventListener('input', () => validateInput(emailInput, patterns.email, 'error-email', 'email'));
passwordInput.addEventListener('input', () => validateInput(passwordInput, null, 'error-password', 'password'));

// 5. Обробка відправки форми
form.addEventListener('submit', (event) => {
    event.preventDefault();

    // Фінальна перевірка перед відправкою
    if (!submitBtn.disabled) {
        const formData = {
            firstName: nameInput.value,
            lastName: surnameInput.value,
            email: emailInput.value,
            password: passwordInput.value
        };

        // Вивід у консоль та alert
        console.log("Form Data:", formData);
        alert(`Дані валідні!\nІм'я: ${formData.firstName}\nПрізвище: ${formData.lastName}`);

        // Робота з класом SuccessReg (з вашого коду)
        if (successReg) {
            successReg.writeName(nameInput.value);
        }

        // Відображення попапу (якщо треба, інакше просто алерт)
        userNameDisplay.textContent = `${nameInput.value} ${surnameInput.value}`;
        popup.classList.remove('hidden');
    }
});

// Логіка закриття попапу
const closePopup = () => {
    popup.classList.add('hidden');
    // Очищення форми після успішної реєстрації
    form.reset();
    [nameInput, surnameInput, emailInput, passwordInput].forEach(el => {
        el.classList.remove('valid');
        el.classList.remove('invalid');
    });
    submitBtn.setAttribute('disabled', 'true');
};

closePopupBtn.addEventListener('click', closePopup);
closeBtn.addEventListener('click', closePopup);