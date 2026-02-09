/* src/app/visit-detail/visit-detail.page.ts */
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { Visit } from '../../models/visit.model';
import { AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-visit-detail',
  templateUrl: './visit-detail.page.html',
  styleUrls: ['./visit-detail.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class VisitDetailPage implements OnInit {
  visit: Visit | undefined;

  constructor(
    private route: ActivatedRoute,
    private dataService: DataService,
    private router: Router,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.visit = await this.dataService.getVisit(id);
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCoordinates(lat: number, lng: number): string {
    return `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
  }

  async deleteVisit() {
    if (!this.visit) return;

    const alert = await this.alertController.create({
      header: 'Potwierdzenie',
      message: 'Czy na pewno chcesz usunąć tę wizytę?',
      buttons: [
        {
          text: 'Anuluj',
          role: 'cancel'
        },
        {
          text: 'Usuń',
          handler: async () => {
            await this.dataService.deleteVisit(this.visit!.id);
            this.router.navigate(['/home']);
          }
        }
      ]
    });

    await alert.present();
  }

  openMap() {
    if (this.visit) {
      const url = `https://maps.google.com/?q=${this.visit.latitude},${this.visit.longitude}`;
      window.open(url, '_system');
    }
  }
}