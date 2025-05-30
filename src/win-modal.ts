import { gsap } from "gsap";
import { CONFETTI_COLORS, CONFETTI_COUNT } from "./config";

export class WinModal {
  element: HTMLDivElement;
  confettiContainer?: HTMLDivElement;

  constructor() {
    this.element = document.getElementById("win-modal")! as HTMLDivElement;
    this.isVisible = false
  }

  set isVisible(value: boolean) {
    if (value) {
      this.element.style.visibility = "visible";
    } else {
      this.element.style.visibility = "hidden";
    }
  }

  async show(text: string): Promise<void> {
    return new Promise<void>((resolve) => {
      // первоначальные параметры окна
      gsap.set(this.element, {
        opacity: 0,
      });
      gsap.set(this.element.querySelector(".win-modal-content"), {
        scale: 0.8,
      });

      this.isVisible = true;
      document.getElementById("win-modal-text")!.innerText = text;

      // создаем анимацию появления окна
      gsap.to(this.element, {
        opacity: 1,
        duration: 0.5,
        ease: "power1.out",
      });
      gsap.to(this.element.querySelector(".win-modal-content"), {
        scale: 1,
        duration: 0.5,
        ease: "back.out(1.7)",
      });
      // анимация закрытия окна
      const closeModal = () => {
        gsap.to(this.element, {
          opacity: 0,
          duration: 0.3,
          ease: "power1.in",
        });
        gsap.to(this.element.querySelector(".win-modal-content"), {
          scale: 0.8,
          duration: 0.3,
          ease: "power1.in",
          onComplete: () => {
            this.confettiContainer?.remove();
            this.isVisible = false;
            resolve();
          },
        });
      };
      // автоматическое закрытие окна
      const modalCloseTimeout = setTimeout(() => {
        closeModal();
      }, 5000);

      this.element.addEventListener("click", () => {
        clearTimeout(modalCloseTimeout);
        closeModal();
      });

      this.showConfetti();
    });
  }

  showConfetti() {
    this.confettiContainer = document.createElement("div");
    this.confettiContainer.className = "confetti-container";
    document.body.appendChild(this.confettiContainer);

    // создание конфетти
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const confetti = document.createElement("div");
      confetti.className = "confetti";
      confetti.style.backgroundColor =
        CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      this.confettiContainer.appendChild(confetti);

      // рандомные начальные и конечные позиции
      const startX = Math.random() * window.innerWidth;
      const startY = -20;

      const endX = startX + (Math.random() * 200 - 100);
      const endY = Math.random() * window.innerHeight + window.innerHeight / 2;

      // рандомное вращение
      const rotation = Math.random() * 360;

      gsap.set(confetti, {
        x: startX,
        y: startY,
        rotation: 0,
        width: Math.random() * 10 + 5,
        height: Math.random() * 10 + 5,
      });

      // анимация конфетти
      gsap.to(confetti, {
        x: endX,
        y: endY,
        rotation: rotation,
        duration: Math.random() * 2 + 2,
        ease: "power1.out",
        delay: Math.random() * 0.5,
        onComplete: () => {
          // добавляем дополнительное падение
          gsap.to(confetti, {
            y: window.innerHeight + 100,
            duration: Math.random() * 2 + 1,
            ease: "power1.in",
            onComplete: () => {
              confetti.remove();
            },
          });
        },
      });
    }
  }
}