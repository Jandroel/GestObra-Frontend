import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { WeatherType } from '../models/daily-log.models';

@Component({
  selector: 'app-weather-badge',
  standalone: true,
  imports: [CommonModule],
  template: '<span class="weather-badge" [ngClass]="weatherClass"><i class="pi" [ngClass]="icon"></i>{{ value }}</span>',
  styles: `
    .weather-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 26px;
      border-radius: 999px;
      padding: 0 10px;
      font-size: 0.78rem;
      font-weight: 900;
    }

    .weather-sunny {
      background: rgba(245, 158, 11, 0.16);
      color: #92400e;
    }

    .weather-cloudy,
    .weather-foggy {
      background: rgba(100, 116, 139, 0.14);
      color: #334155;
    }

    .weather-rainy {
      background: rgba(2, 132, 199, 0.14);
      color: #075985;
    }

    .weather-windy,
    .weather-other {
      background: rgba(29, 78, 216, 0.12);
      color: #1e40af;
    }
  `
})
export class WeatherBadgeComponent {
  @Input({ required: true }) value: WeatherType = 'OTHER';

  get weatherClass(): string {
    return `weather-${this.value.toLowerCase()}`;
  }

  get icon(): string {
    const icons: Record<WeatherType, string> = {
      SUNNY: 'pi-sun',
      CLOUDY: 'pi-cloud',
      RAINY: 'pi-cloud-download',
      WINDY: 'pi-send',
      FOGGY: 'pi-align-justify',
      OTHER: 'pi-info-circle'
    };
    return icons[this.value];
  }
}
