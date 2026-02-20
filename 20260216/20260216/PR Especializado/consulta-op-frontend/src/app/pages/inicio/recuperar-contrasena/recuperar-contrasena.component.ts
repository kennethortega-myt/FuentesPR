import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { filter, from, Subject, switchMap, take, takeUntil, tap } from 'rxjs';

import { AuthService } from '../../../services/auth-service.service';
import { RecaptchaService } from '../../../services/recaptcha.service';
import { Restore } from '../../../interfaces/login';
import { DialogService } from '../../../services/dialog.service';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-recuperar-contrasena',
  templateUrl: './recuperar-contrasena.component.html',
  styleUrls: ['./recuperar-contrasena.component.css'],
  standalone: true,
  imports: [ReactiveFormsModule, MatInputModule, CommonModule],
})
export class RecuperarContrasenaComponent implements OnInit, OnDestroy {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly dialogService = inject(DialogService);
  private readonly destroy$ = new Subject<void>();
  public form!: FormGroup;

  constructor(
      private readonly recaptchaService: RecaptchaService,
      private readonly dialogRef: DialogRef<RecuperarContrasenaComponent>
  ){
      this.form = new FormGroup({});
  }

  ngOnInit() {
    this.buildForm();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      usuario: this.fb.control<string>('', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
        Validators.pattern(/^(?!.*[-_]{2})(?![-_])[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*(?<![-_])$/)
      ]),
    });

    this.form.get('usuario')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        const cleaned = value?.replaceAll(/[^a-zA-Z0-9_-]/g, '').toUpperCase() ?? '';
        if (value !== cleaned) {
          this.form.get('usuario')?.setValue(cleaned, { emitEvent: false });
        }
      });
  }

  get usuario() {
    return this.form.get('usuario');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

public notifyRecoveryPassword(): void {
  this.dialogService.mostrarMensajeConfirmacion('¿Está seguro de realizar la operación?')
    .pipe(
      take(1),
      filter(Boolean),
      tap(() => {
        if (this.form.invalid) {
          this.usuario?.markAsTouched();
          throw new Error('FORM_INVALID');
        }
      }),
      switchMap(() =>
        from(this.recaptchaService.execute('importantAction'))
      ),
      switchMap((token) => {
        const restore: Restore = {
          usuario: this.usuario?.value!,
          recaptcha: token
        };

        return this.authService.passwordRestore(restore).pipe(take(1));
      })
    )
    .subscribe({
      next: (response) => {
        if (response.resultado !== 1) {
          this.dialogService.mostrarMensajeError(response.mensaje);
          console.warn('⚠️ Falló la recuperación:', response.message);
          return;
        }

        this.dialogService.mostrarMensajeExitoConCallback(
          response.mensaje,
          () => this.dialogRef.close()
        );
      },
      error: (error) => {
        if (error?.message !== 'FORM_INVALID') {
          console.error('❌ Error en recuperación de contraseña', error);
          this.dialogRef.close();
        }
      }
    });
}


  volver(){
    this.dialogRef.close();
  }

  bloquearEvent(event: any) {
    event.preventDefault();
  }
}
