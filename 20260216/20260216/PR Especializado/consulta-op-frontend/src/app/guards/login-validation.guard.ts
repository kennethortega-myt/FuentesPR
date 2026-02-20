import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtDecodeService } from '../services/jwt-decode.service';
import { ResumenGeneralApiService } from '../services/resumen-general-api.service';
import { DialogService } from '../services/dialog.service';

export const loginValidationGuard: CanActivateFn = async (route, state) => {
  const router = inject(Router);
  const jwtDecodeService = inject(JwtDecodeService);
  const resumenGeneralApiService = inject(ResumenGeneralApiService);
  const dialogService = inject(DialogService);

  const redirectToLogin = () => {
    localStorage.clear();
    router.navigateByUrl('/');
  };

  if (!jwtDecodeService.isJWTFromLoginValid) {
    redirectToLogin();
    return false;
  }

  const idEleccion = await resumenGeneralApiService.getIdEleccionPrincipal();

  if (!idEleccion) {
    dialogService.show('error', `No se pudo obtener el ID de elección principal`).subscribe({
      next: (result) => {
        if(result) redirectToLogin();
      }
    });
    setTimeout(() => redirectToLogin(), 2525);
    return false;
  }

  return true;
};
