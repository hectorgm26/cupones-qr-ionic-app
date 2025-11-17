# 📦 Coupons App

Aplicación móvil híbrida construida con Ionic 8, Angular 20 y Capacitor 7.
Permite gestionar cupones categorizados, activarlos/desactivarlos y canjearlos mediante códigos QR.

Esta documentación incluye explicaciones de implementación, lógica de código y buenas prácticas.

## 🛠 Tecnologías

- **Angular 20** – Standalone Components, Lazy Loading.
- **Ionic 8** – Componentes UI multiplataforma.
- **Capacitor 7** – Integración con APIs nativas.
- **Capacitor Preferences** – Persistencia local de cupones.
- **angularx-qrcode** – Generación de QR.
- **Capacitor Barcode Scanner** – Escaneo de QR.

## 🗂 Estructura del proyecto

```
src/
├─ app/
│  ├─ pages/
│  │  ├─ tabs/               # Contiene TabsPage y rutas de tabs
│  │  ├─ tab1/               # Página Cupones
│  │  └─ tab2/               # Página Canjear cupones
│  ├─ models/
│  │  └─ coupon.model.ts     # Modelo de datos Coupon e interfaz ICouponData
│  ├─ services/
│  │  ├─ coupon-service.ts   # Lógica de gestión de cupones
│  │  └─ toast-service.ts    # Servicio para mostrar toasts
│  └─ pipes/
│     └─ filter-coupon-category-pipe.ts
├─ assets/
│  ├─ data/coupons.json      # Cupones de ejemplo
│  └─ icon/                  # Iconos de categorías
```

## 📖 Rutas

Archivo `app.routes.ts`:

```typescript
export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./pages/tabs/tabs.routes').then((m) => m.routes),
  },
];
```

- La ruta raíz carga las tabs (`tabs.routes.ts`) mediante lazy loading.
- Todas las páginas y tabs son **Standalone Components**, siguiendo buenas prácticas de Angular 20.

## 🟢 Servicio Toast (toast-service.ts)

```typescript
@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastController: ToastController = inject(ToastController);

  async showToast(message: string, position: 'top' | 'middle' | 'bottom' = "top", duration: number = 5000) {
    const toast = await this.toastController.create({ message, duration, position });
    await toast.present();
  }
}
```

- Servicio inyectable reutilizable para mostrar notificaciones tipo toast.
- Permite personalizar mensaje, posición y duración.
- Uso de `inject()` en lugar de constructor para Standalone Components.

## 💳 Servicio Cupones (coupon-service.ts)

Gestiona carga, almacenamiento y recuperación de cupones.

**Persistencia con Capacitor Preferences.**

```typescript
private readonly KEY_COUPONS = 'ddr_key_coupons';

async getCoupons() {
  // Primero intenta recuperar cupones guardados localmente
  const couponsData: ICouponData[] | null = await this.recoverCoupons();
  if (couponsData) return this.processCoupon(couponsData);

  // Si no existen, carga los cupones del JSON local
  return fetch('assets/data/coupons.json')
    .then(async (response: Response) => {
      const couponsData: ICouponData[] = await response.json();
      const coupons: Coupon[] = this.processCoupon(couponsData);
      coupons.forEach((coupon) => coupon.active = false); // desactivar por defecto
      return coupons;
    })
    .catch(() => []); // devuelve array vacío si falla
}
```

- `processCoupon(couponsData)` convierte objetos planos (`ICouponData`) a instancias de `Coupon`.
- `saveCoupons(coupons: Coupon[])` guarda los cupones en Preferences.
- `recoverCoupons()` los recupera desde Preferences.

## 🔀 Pipe personalizada (filter-coupon-category-pipe.ts)

```typescript
@Pipe({ name: 'filterCouponCategory' })
export class FilterCouponCategoryPipe implements PipeTransform {
  transform(coupons: Coupon[], category: string): Coupon[] {
    return coupons.filter((coupon) => coupon.category == category);
  }
}
```

- Filtra cupones por categoría.
- Se usa en la vista con pipes y argumentos, ejemplo:

```typescript
@for (coupon of coupons | filterCouponCategory: category)
```

## 🏷 Clase Coupon (coupon.model.ts)

```typescript
export class Coupon {
  constructor(data: ICouponData) { Object.assign(this, data); }

  isEquals(coupon: Coupon) { return this._idProduct === coupon.idProduct; }
  isValid(): boolean { return !!(this._idProduct && this._name && this.discount && this._category); }
  toCouponData() { return { idProduct: this._idProduct, img: this._img, name: this._name, category: this._category, discount: this._discount, active: this._active }; }
}
```

**Encapsula lógica de negocio de los cupones.**

Métodos importantes:

- `isValid()` → verifica propiedades mínimas.
- `isEquals()` → compara si dos cupones son iguales.
- `toCouponData()` → convierte instancia a objeto plano para guardar.

## 🏛 Tab1: Mis Cupones (tab1.page.ts)

Lista cupones con categorías segmentadas (`ion-segment`).

**Plantilla reutilizable con `ng-template` y `NgTemplateOutlet`:**

```html
<ng-template #couponTemplate let-category="category">
  <ion-grid>
    <ion-row>
      @for (coupon of coupons | filterCouponCategory: category) {
        <ion-col size="6">
          <ion-card [color]="coupon.active ? 'secondary' : 'light'" (click)="changeActive(coupon)">
            <ion-img [src]="coupon.img"/>
            <ion-card-header class="ion-text-center">
              <ion-card-subtitle>{{ coupon.name }}</ion-card-subtitle>
              <ion-card-title>{{ coupon.discount }}%</ion-card-title>
            </ion-card-header>
          </ion-card>
        </ion-col>
      }
    </ion-row>
  </ion-grid>
</ng-template>
```

- Uso de Pipe para filtrar por categoría.
- Cambio de estado `active` al hacer clic en un cupón.
- Guardado automático después de activar/desactivar.

**Escaneo QR:**

- Valida JSON del QR.
- Comprueba duplicados con `isEquals()`.
- Muestra toast según resultado (añadido, duplicado, inválido).

## 🏛 Tab2: Canjear Cupones (tab2.page.ts)

- Muestra cupones activos en código QR (`angularx-qrcode`).
- Ajusta brillo de pantalla al máximo para lectura del QR.
- Restauración de brillo al salir de la página.

**Escucha AppState en iOS para evitar pérdida de brillo al cambiar de app:**

```typescript
if (this.platform.is('ios')) {
  App.addListener('appStateChange', (state) => {
    if (state.isActive) this.setMaxBrightness();
    else this.restoreBrightness();
  });
}
```

- Si no hay cupones activos, muestra mensaje "No hay cupones activos".

## 📄 Persistencia

- Cupones guardados en **Capacitor Preferences** bajo la clave `ddr_key_coupons`.
- Permite mantener estado entre cierres de la app.
- `saveCoupons()` y `recoverCoupons()` gestionan lectura y escritura.

## ⚡ Conclusión

Esta app combina:

- Arquitectura moderna con **Standalone Components**.
- Reutilización de plantillas con `ng-template` / `NgTemplateOutlet`.
- Persistencia local y lógica de negocio encapsulada.
- Integración con APIs nativas: brillo de pantalla, escaneo QR, estado de app.
- Pipe personalizada para filtrado dinámico de datos.

Es educativa, funcional y lista para ampliar con funcionalidades futuras.
