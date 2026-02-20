import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ComponentsModule } from '../../../components/components.module';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-password-update',
  templateUrl: './actualizar-contrasena.component.html',
  styleUrl: './actualizar-contrasena.component.scss',
  imports: [NgIf, FormsModule, MatIconModule, MatDialogModule, ComponentsModule],
})
export class ActualizarContrasenaComponent {
  showPassword = false;
  showPassword2 = false;
  contrasenia: string = '';
  contrasenia2: string = '';
  onKeyDown: any;

  constructor(public dialogRef: MatDialogRef<ActualizarContrasenaComponent>) { }

  onNoClick(): void {
    this.dialogRef.close();
  }

  checkButton(): boolean {
    const value = this.contrasenia;
    const regex = /^(?!\s)(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}(?<!\s)$/;
    const valid = regex.test(value);

    // Validación adicional solicitada: patrón de usuario (Login)
    const userPatternRegex = /^(?!.*[-_]{2})(?![-_])[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*(?<![-_])$/;
    const isPatternValid = userPatternRegex.test(value);

    return (valid && isPatternValid && this.contrasenia !== "" && this.contrasenia.length > 7 && this.contrasenia2 !== "" && this.contrasenia2.length > 7 && this.contrasenia === this.contrasenia2);
  }

  isPatternInvalid(): boolean {
    if (!this.contrasenia) return false;
    const userPatternRegex = /^(?!.*[-_]{2})(?![-_])[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*(?<![-_])$/;
    return !userPatternRegex.test(this.contrasenia);
  }

  enviar(): void {
    if (this.checkButton()) {
      this.dialogRef.close({ clave: this.contrasenia, clave2: this.contrasenia2 });
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  togglePasswordVisibility2() {
    this.showPassword2 = !this.showPassword2;
  }

  bloquearEvent(event: any) {
    event.preventDefault();
  }
}
