import { Component } from '@angular/core';
import { ComponentsModule } from '../../../components/components.module';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.component.html',
  styleUrl: './detalle.component.scss',
  imports: [ComponentsModule, MatTabsModule],
})
export class DetalleComponent {}
