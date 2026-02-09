/* src/app/home/home.page.ts */
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { Visit } from '../../models/visit.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class HomePage implements OnInit {
  visits: Visit[] = [];

  constructor(private dataService: DataService, private router: Router) {}

  async ngOnInit() {
    await this.loadVisits();
  }

  async ionViewWillEnter() {
    await this.loadVisits();
  }

  async loadVisits() {
    this.visits = await this.dataService.getVisits();
    // Sort by date, newest first
    this.visits.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  addVisit() {
    this.router.navigate(['/add-visit']);
  }

  viewVisit(visit: Visit) {
    this.router.navigate(['/visit-detail', visit.id]);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}