import { Component, inject } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonRow, IonCol, IonGrid, IonText } from '@ionic/angular/standalone';
import { QRCodeComponent } from 'angularx-qrcode';
import { Coupon } from 'src/app/models/coupon.model';
import { CouponService } from 'src/app/services/coupon-service';
import { GetBrightnessReturnValue, ScreenBrightness } from '@capacitor-community/screen-brightness'
import { Platform } from '@ionic/angular';
import { App } from '@capacitor/app';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonText, IonGrid, IonCol, IonRow, IonHeader, IonToolbar, IonTitle, IonContent, QRCodeComponent],
})
export class Tab2Page {

    // El platform se usa para detectar en qué plataforma se está ejecutando la app
    private platform = inject(Platform);

    private couponService: CouponService = inject(CouponService);

    public QRCode!: string;

    private currentBrightness!: GetBrightnessReturnValue;

    async ionViewWillEnter() {

        if (!this.platform.is('desktop')) {

          // Obtener el brillo actual de la pantalla
          this.currentBrightness = await ScreenBrightness.getBrightness();

          this.setMaxBrightness();

          // Arreglar problema de IOS de no restablecer el brillo al cambiar de app
          if (this.platform.is('ios')) {

            App.addListener('appStateChange', (state) => {

                // si estoy en la aplicacion (aplicacion activa)
                if (state.isActive) {
                    this.setMaxBrightness();
                } else {
                    this.restoreBrightness();
                }
            })
          }

          
        }

        const coupons: Coupon[] = await this.couponService.getCoupons();

        const couponsActive: Coupon[] = coupons.filter((coupon) => coupon.active);

        // si hay cupones activos, es decir, el tamaño del array es mayor que 0
        if (couponsActive.length > 0) {
          // convertir el array de objetos couponsActive a un string JSON
          this.QRCode = JSON.stringify(couponsActive);
        } else {
            this.QRCode = '';
        }
    }

    setMaxBrightness() {
        // Establecer el brillo al máximo
        ScreenBrightness.setBrightness({
            brightness: 1,
        });
    }

    restoreBrightness(){
        ScreenBrightness.setBrightness({
            // Cuando me vaya de la página, restablecer el brillo original
            brightness: this.currentBrightness.brightness,
        });
    }

    ionViewDidLeave() {

        if (!this.platform.is('desktop')) {
            
            this.restoreBrightness();

            if (this.platform.is('ios')) {

              // Eliminar todos los listeners para evitar múltiples listeners y cerralos
              App.removeAllListeners();
            }
            
        }
    }
}
