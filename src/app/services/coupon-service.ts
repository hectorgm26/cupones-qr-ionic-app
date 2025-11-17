import { Injectable } from '@angular/core';
import ICouponData, { Coupon } from '../models/coupon.model';
import { Preferences } from '@capacitor/preferences'

@Injectable({
  providedIn: 'root',
})
export class CouponService {

    private readonly KEY_COUPONS = 'ddr_key_coupons';

    async getCoupons() {

        const couponsData: ICouponData[] | null = await this.recoverCoupons();

        if (couponsData) {
            return this.processCoupon(couponsData);
        }

        return fetch('assets/data/coupons.json')
            .then( async (response: Response) => {

                const couponsData: ICouponData[] = await response.json();
                const coupons: Coupon[] = this.processCoupon(couponsData);

                coupons.forEach((coupon) => coupon.active = false);

                return coupons;
            })
            .catch((error) => {
                return [];
            })
    }

    private processCoupon(couponsData: ICouponData[]) {

        const coupons: Coupon[] = [];

        for (const couponData of couponsData) {
            const coupon: Coupon = new Coupon(couponData);        
            coupons.push(coupon);
        }

        return coupons;
    }

    saveCoupons(coupons: Coupon[]) {

        const couponsData: ICouponData[] = coupons.map((coupon: Coupon) => {
            return coupon.toCouponData()
        });

        Preferences.set({
            key: this.KEY_COUPONS,
            // stringify: Convierte un objeto de JavaScript {} a un string JSON
            value: JSON.stringify(couponsData)
        })
    }

    async recoverCoupons() {

        const couponsPreferences = await Preferences.get({
            key: this.KEY_COUPONS
        });

        if (couponsPreferences.value) {
            // PARSE: Convierte el string JSON a un objeto de JavaScript {}
            return JSON.parse(couponsPreferences.value) as ICouponData[];
        }

        return null;
    }
  
}
