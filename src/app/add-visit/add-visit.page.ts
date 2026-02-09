/* src/app/add-visit/add-visit.page.ts */
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { DataService } from '../../services/data.service';
import { Visit } from '../../models/visit.model';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-add-visit',
  templateUrl: './add-visit.page.html',
  styleUrls: ['./add-visit.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule]
})
export class AddVisitPage {
  visitForm: FormGroup;
  imagePreview: string | null = null;
  capturedImageBase64: string | null = null;
  location: { latitude: number; longitude: number } | null = null;

  constructor(
    private fb: FormBuilder,
    private dataService: DataService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {
    this.visitForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(50)]],
      description: ['', [Validators.required, Validators.maxLength(200)]]
    });
  }

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera
      });

      this.imagePreview = image.webPath || null;
      
      // Pobierz też jako base64 do zapisu
      const base64Image = await this.convertUriToBase64(image.webPath!);
      this.capturedImageBase64 = base64Image;

      // Get location
      await this.getCurrentLocation();
    } catch (error) {
      console.error('Error taking photo:', error);
      this.showToast('Błąd podczas robienia zdjęcia');
    }
  }

  async convertUriToBase64(uri: string): Promise<string> {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error converting to base64:', error);
      throw error;
    }
  }

  async getCurrentLocation() {
    try {
      const coordinates = await Geolocation.getCurrentPosition();
      this.location = {
        latitude: coordinates.coords.latitude,
        longitude: coordinates.coords.longitude
      };
    } catch (error) {
      console.error('Error getting location:', error);
      this.showToast('Nie udało się pobrać lokalizacji');
    }
  }

  async saveVisit() {
    if (this.visitForm.invalid || !this.capturedImageBase64 || !this.location) {
      this.showToast('Wypełnij wszystkie wymagane pola i zrób zdjęcie');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Zapisywanie wizyty...'
    });
    await loading.present();

    try {
      // Zapisz obraz do filesystem
      const fileName = new Date().getTime() + '.jpeg';
      const base64Data = this.capturedImageBase64.split(',')[1] || this.capturedImageBase64;
      
      await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Data
      });

      // Stwórz URI dla zapisanego pliku
      const imageUri = await Filesystem.getUri({
        directory: Directory.Data,
        path: fileName
      });

      const visit: Visit = {
        id: Date.now().toString(),
        name: this.visitForm.get('name')?.value,
        description: this.visitForm.get('description')?.value,
        imagePath: this.imagePreview || imageUri.uri, // Użyj webPath dla podglądu
        date: new Date(),
        latitude: this.location.latitude,
        longitude: this.location.longitude
      };

      await this.dataService.addVisit(visit);
      await loading.dismiss();
      
      this.showToast('Wizyta zapisana pomyślnie!');
      this.router.navigate(['/home']);
    } catch (error) {
      await loading.dismiss();
      console.error('Error saving visit:', error);
      this.showToast('Błąd podczas zapisywania wizyty');
    }
  }

  async showToast(message: string) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      position: 'bottom'
    });
    await toast.present();
  }

  cancel() {
    this.router.navigate(['/home']);
  }
}