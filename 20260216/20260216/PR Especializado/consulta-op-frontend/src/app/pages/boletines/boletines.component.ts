import { Component } from '@angular/core';
import { ComponentsModule } from '../../components/components.module';

@Component({
  selector: 'app-boletines',
  templateUrl: './boletines.component.html',
  styleUrl: './boletines.component.scss',
  imports: [ComponentsModule],
})
export class BoletinesComponent {}
