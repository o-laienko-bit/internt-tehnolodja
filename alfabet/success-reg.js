export default class SuccessReg {
    constructor() {
        this.popup = document.querySelector('.pop-up');
        this.closeButton = document.querySelector('.close-button');
        this.close = document.querySelector('.close');
        this.userName = document.querySelector('.user-name');

        this.closeButton.addEventListener('click', () => this.openClose(true));
        this.close.addEventListener('click', () => this.openClose(true));
    }

    openClose(close) {
        if (close) {
            this.popup.classList.add('hidden');
        } else {
            this.popup.classList.remove('hidden');
        }
    }

    writeName(name) {
        this.openClose(false);
        this.userName.textContent = name;
    }
}
