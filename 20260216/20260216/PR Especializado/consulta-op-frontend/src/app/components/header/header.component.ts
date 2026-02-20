import { Component, Input, OnInit, inject } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';
import { take } from 'rxjs';
import { Usuario } from '../../interfaces/login';
import { DrawerService } from '../../services/drawer.service';
import { PotiticGroupsService } from '../../services/potitic-groups.service';
import { ROUTE_PATHS } from '../../settings/app-routing.settings';
import { DataLoginStore } from '../../states/data-login.store';
import { AccessibilityService } from '../accessibility/services';

interface Ipsum {
  value: string;
  viewValue: string;
  timeValue: string;
}

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  standalone: false,
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  @Input() isBoletines = false;

  readonly routePaths = ROUTE_PATHS;
  readonly drawerService = inject(DrawerService);
  readonly router = inject(Router);
  readonly potiticGroupsService = inject(PotiticGroupsService);
  readonly bottomSheet = inject(MatBottomSheet);
  readonly dataLoginStore = inject(DataLoginStore);
  readonly accessibilityService = inject(AccessibilityService);

  usuarioLogin: Usuario = this.dataLoginStore.usuario() ?? ({} as Usuario);
  labelUserLogin = '';

  ipsums: Ipsum[] = [
    { value: 'valor-0', viewValue: 'Loren Ipsum 1', timeValue: '12:50:30' },
    { value: 'valor-1', viewValue: 'Loren Ipsum 2', timeValue: '12:50:30' },
    { value: 'valor-2', viewValue: 'Loren Ipsum 3', timeValue: '12:50:30' }
  ];
  selectedIpsum: Ipsum = this.ipsums[1];

  ngOnInit(): void {
    this.loadPoliticGroupDescription();
  }

  openDrawer(): void {
    this.drawerService.toggleDrawer();
  }

  cerrarSession(): void {
    this.dataLoginStore.clearDataLogin();
    this.router.navigate(['/']);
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
          error: (err) => console.error('[HeaderComponent] Error en servicio:', err)
        });
    } else {
      this.labelUserLogin = `${nombres} ${apellidoPaterno} ${apellidoMaterno}`.trim();
    }
  }

  openBottomSheet(): void {
    this.accessibilityService.show();
  }
}
