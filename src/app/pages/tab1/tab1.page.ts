import { Component, inject } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonLabel,
  IonSegmentButton,
  IonSegment,
  IonSegmentView,
  IonSegmentContent, IonGrid, IonRow, IonCol, IonCard, IonImg, IonCardSubtitle, IonCardHeader, IonCardTitle, IonItem, IonIcon } from '@ionic/angular/standalone';
import ICouponData, { Coupon } from 'src/app/models/coupon.model';
import { FilterCouponCategoryPipe } from 'src/app/pipes/filter-coupon-category-pipe';
import { CouponService } from 'src/app/services/coupon-service';
import { NgTemplateOutlet } from '@angular/common';
import { addIcons } from 'ionicons';
import { cameraOutline } from 'ionicons/icons';
import { CapacitorBarcodeScanner, CapacitorBarcodeScannerScanResult, CapacitorBarcodeScannerTypeHint } from '@capacitor/barcode-scanner';
import { ToastService } from 'src/app/services/toast-service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    IonIcon,
    IonItem,
    IonCardTitle,
    IonCardHeader,
    IonCardSubtitle,
    IonImg,
    IonCard,
    IonCol,
    IonRow,
    IonGrid,
    IonSegment,
    IonSegmentView,
    IonSegmentButton,
    IonLabel,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSegmentContent,
    FilterCouponCategoryPipe,
    NgTemplateOutlet,
  ],
})
export class Tab1Page {

  private couponService: CouponService = inject(CouponService);
  private toastService: ToastService = inject(ToastService);

  public coupons: Coupon[] = [];

  constructor() {
    addIcons({
      cameraOutline,
    });
  }

  async ionViewWillEnter() {
    this.coupons = await this.couponService.getCoupons();
    console.log(this.coupons);
  }

  changeActive(coupon: Coupon) {
    coupon.active = !coupon.active; // Se cambia el estado del cupón invirtiendo su valor actual
    this.couponService.saveCoupons(this.coupons); // se llama cada vez que se cambia el estado de un cupón para guardar los cambios
  }

  startCamera() {
    CapacitorBarcodeScanner.scanBarcode({

        // Indicar que se quiere escanear un código QR
        hint: CapacitorBarcodeScannerTypeHint.QR_CODE, 
    })
    .then((resultBarcode: CapacitorBarcodeScannerScanResult) => {
        
        console.log('Result barcode:', resultBarcode);

        if (resultBarcode.ScanResult) {
            
            try {

              // parse convierte el string JSON a un objeto de JavaScript {}
              const couponData: ICouponData = JSON.parse(
                resultBarcode.ScanResult
              );

              const coupon: Coupon = new Coupon(couponData);

              if(coupon.isValid()) {

                // Verificar si el cupón ya existe en la lista de cupones
                const couponExists = this.coupons.some((c) => c.isEquals(coupon));

                if (!couponExists) {

                    // el operador spread (...) crea una nueva matriz que incluye todos los elementos de la matriz existente this.coupons y añade el nuevo cupón al final
                    // Importante porque a diferencia del push, este cambia la referencia en memoria del array, lo que detecta Angular para actualizar la vista
                    this.coupons = [
                        ...this.coupons,
                        coupon
                    ]

                    this.couponService.saveCoupons(this.coupons);

                    this.toastService.showToast('Cupón añadido correctamente');

                } else {
                    this.toastService.showToast('El cupón ya existe');
                }

              } else {
                this.toastService.showToast('El cupón es inválido');
              }

            } catch (error) {
                console.error('Error en el QR');
                this.toastService.showToast('El QR es inválido');
            }
            
        }
    })
  }


}
