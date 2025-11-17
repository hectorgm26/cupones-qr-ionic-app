import { Pipe, PipeTransform } from '@angular/core';
import { Coupon } from '../models/coupon.model';

@Pipe({
  name: 'filterCouponCategory'
})
export class FilterCouponCategoryPipe implements PipeTransform {

    // Primero se le pasa lo que se quiere que se transforme con el pipe
    // Segundo, los argumentos adicionales que necesite
    // y el : es el tipo de dato que devuelve
  transform(coupons: Coupon[], category: string): Coupon[] {
    return coupons
        .filter((coupon) => coupon.category == category);
  }

}
