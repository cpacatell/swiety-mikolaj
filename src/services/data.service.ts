import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { Visit } from '../models/visit.model';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private _storage: Storage | null = null;

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    const storage = await this.storage.create();
    this._storage = storage;
  }

  async addVisit(visit: Visit): Promise<void> {
    const visits = await this.getVisits();
    visits.push(visit);
    await this._storage?.set('visits', visits);
  }

  async getVisits(): Promise<Visit[]> {
    const visits = await this._storage?.get('visits');
    return visits || [];
  }

  async getVisit(id: string): Promise<Visit | undefined> {
    const visits = await this.getVisits();
    return visits.find(v => v.id === id);
  }

  async deleteVisit(id: string): Promise<void> {
    const visits = await this.getVisits();
    const filteredVisits = visits.filter(v => v.id !== id);
    await this._storage?.set('visits', filteredVisits);
  }
}