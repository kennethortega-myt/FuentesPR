import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Module, Usuario } from '../../../interfaces/login';
import { DataLoginStore } from '../../../states/data-login.store';
import { PotiticGroupsService } from '../../../services/potitic-groups.service';
import { take } from 'rxjs';

@Component({
  selector: 'app-panel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './panel.component.html',
})
export class PanelComponent implements OnInit {

  readonly potiticGroupsService = inject(PotiticGroupsService);
  readonly dataLoginStore = inject(DataLoginStore);

  usuarioLogin: Usuario = this.dataLoginStore.usuario() ?? {} as Usuario;
  labelUserLogin = '';

  modulos: Module[] = [];

  ngOnInit(): void {
    this.modulos = this.dataLoginStore.modulos().filter( el => el.nombre.toLowerCase() != 'inicio');
    this.loadPoliticGroupDescription();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      (event.target as HTMLElement).click();
    }
  }
  
  private loadPoliticGroupDescription(): void {
    const { codigoOp, nombres = '', apellidoPaterno = '', apellidoMaterno = '' } = this.usuarioLogin;

    if (codigoOp) {
      this.potiticGroupsService
        .getPoliticGroupDescription$({ codigoOP: codigoOp })
        .pipe(take(1))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.labelUserLogin = response.data?.descripcion ?? 'Agrupación política';
            } else {
              console.error('[HeaderComponent] Error al obtener descripción del grupo político.');
            }
          },
          error: (err) => console.error('[HeaderComponent] Error en servicio:', err),
        });
    } else {
      this.labelUserLogin = `${nombres} ${apellidoPaterno} ${apellidoMaterno}`.trim();
    }
  }
}
