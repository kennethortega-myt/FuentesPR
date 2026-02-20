import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-pop-imagen-acta',
  templateUrl: './pop-imagen-acta.component.html',
  styleUrl: './pop-imagen-acta.component.css',
})
export class PopImagenActaComponent {
  @Input() imageSrc: string = ''; // Ruta de la imagen

  // Estados para transformar la imagen
  rotation: number = 0;
  scale: number = 1;
  translateX: number = 0;
  translateY: number = 0;

  // Dragging
  isDragging: boolean = false;
  lastMouseX: number = 0;
  lastMouseY: number = 0;

  // Métodos para controlar transformaciones
  rotateImage() {
    this.rotation += 90;
  }

  zoomIn() {
    this.scale += 0.1;
  }

  zoomOut() {
    this.scale = Math.max(0.1, this.scale - 0.1); // Evita que el zoom sea menor a 0.1
  }

  resetTransform() {
    this.rotation = 0;
    this.scale = 1;
    this.translateX = 0;
    this.translateY = 0;
  }

  getTransform(): string {
    return `translate(${this.translateX}px, ${this.translateY}px) rotate(${this.rotation}deg) scale(${this.scale})`;
  }

  // Métodos para arrastrar la imagen
  startDragging(event: MouseEvent) {
    this.isDragging = true;
    this.lastMouseX = event.clientX;
    this.lastMouseY = event.clientY;
  }

  onDragging(event: MouseEvent) {
    if (!this.isDragging) return;

    const deltaX = event.clientX - this.lastMouseX;
    const deltaY = event.clientY - this.lastMouseY;

    this.translateX += deltaX;
    this.translateY += deltaY;

    this.lastMouseX = event.clientX;
    this.lastMouseY = event.clientY;
  }

  stopDragging() {
    this.isDragging = false;
  }
}
