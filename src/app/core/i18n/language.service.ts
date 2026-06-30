import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AppLanguage = 'en' | 'es';

type Dictionary = Record<string, string>;

const EN: Dictionary = {
  'nav.dashboard': 'Dashboard',
  'nav.users': 'Users',
  'nav.roles': 'Roles',
  'nav.clients': 'Clients',
  'nav.projects': 'Projects',
  'nav.workers': 'Workers',
  'nav.materials': 'Materials',
  'nav.inventory': 'Inventory',
  'nav.suppliers': 'Suppliers',
  'nav.purchases': 'Purchases',
  'nav.progress': 'Progress',
  'nav.tasks': 'Tasks',
  'nav.dailyLogs': 'Daily Logs',
  'nav.costs': 'Costs',
  'nav.reports': 'Reports',
  'topbar.logout': 'Logout',
  'topbar.language': 'Language',
  'role.ADMIN': 'ADMIN',
  'role.MANAGER': 'MANAGER',
  'role.SUPERVISOR': 'SUPERVISOR',
  'role.WAREHOUSE_MANAGER': 'WAREHOUSE MANAGER',
  'role.CLIENT': 'CLIENT',
  'role.USER': 'USER',
  'status.ACTIVE': 'ACTIVE',
  'status.INACTIVE': 'INACTIVE',
  'status.LOCKED': 'LOCKED',
  'status.ON_BUDGET': 'ON BUDGET',
  'status.OVER_BUDGET': 'OVER BUDGET',
  'status.AVAILABLE': 'AVAILABLE',
  'status.ASSIGNED': 'ASSIGNED',
  'status.PLANNED': 'PLANNED',
  'status.IN_PROGRESS': 'IN PROGRESS',
  'status.PAUSED': 'PAUSED',
  'status.COMPLETED': 'COMPLETED',
  'status.CANCELLED': 'CANCELLED',
  'status.DRAFT': 'DRAFT',
  'status.ORDERED': 'ORDERED',
  'status.RECEIVED': 'RECEIVED',
  'status.SUBMITTED': 'SUBMITTED',
  'status.APPROVED': 'APPROVED',
  'status.REJECTED': 'REJECTED',
  'status.TODO': 'TODO',
  'status.BLOCKED': 'BLOCKED',
  'status.DONE': 'DONE',
  'status.LOW_STOCK': 'LOW STOCK',
  'status.OUT_OF_STOCK': 'OUT OF STOCK',
  'status.NORMAL': 'NORMAL',
  'status.LOW': 'LOW',
  'status.MEDIUM': 'MEDIUM',
  'status.HIGH': 'HIGH',
  'status.CRITICAL': 'CRITICAL',
  'status.IN': 'INPUT',
  'status.OUT': 'OUTPUT',
  'status.RETURN': 'RETURN',
  'status.LOSS': 'LOSS',
  'status.ADJUSTMENT': 'ADJUSTMENT',
  'priority.LOW': 'LOW',
  'priority.MEDIUM': 'MEDIUM',
  'priority.HIGH': 'HIGH',
  'priority.CRITICAL': 'CRITICAL',
  'movement.IN': 'INPUT',
  'movement.OUT': 'OUTPUT',
  'movement.RETURN': 'RETURN',
  'movement.LOSS': 'LOSS',
  'movement.ADJUSTMENT': 'ADJUSTMENT',
  'trade.MASTER_BUILDER': 'MASTER BUILDER',
  'trade.MASON': 'MASON',
  'trade.ELECTRICIAN': 'ELECTRICIAN',
  'trade.PLUMBER': 'PLUMBER',
  'trade.PAINTER': 'PAINTER',
  'trade.CARPENTER': 'CARPENTER',
  'trade.WELDER': 'WELDER',
  'trade.HELPER': 'HELPER',
  'trade.SUPERVISOR': 'SUPERVISOR',
  'trade.OTHER': 'OTHER',
  'unit.UNIT': 'UNIT',
  'unit.KG': 'KG',
  'unit.M': 'M',
  'unit.M2': 'M2',
  'unit.M3': 'M3',
  'unit.BAG': 'BAG',
  'unit.BOX': 'BOX',
  'unit.LITER': 'LITER',
  'unit.GALLON': 'GALLON',
  'unit.TON': 'TON',
  'activity.DAILY_LOG': 'DAILY LOG',
  'activity.PROGRESS': 'PROGRESS',
  'activity.INVENTORY': 'INVENTORY',
  'activity.PURCHASE': 'PURCHASE'
};

const ES: Dictionary = {
  'nav.dashboard': 'Panel',
  'nav.users': 'Usuarios',
  'nav.roles': 'Roles',
  'nav.clients': 'Clientes',
  'nav.projects': 'Proyectos',
  'nav.workers': 'Trabajadores',
  'nav.materials': 'Materiales',
  'nav.inventory': 'Inventario',
  'nav.suppliers': 'Proveedores',
  'nav.purchases': 'Compras',
  'nav.progress': 'Avances',
  'nav.tasks': 'Tareas',
  'nav.dailyLogs': 'Bitacoras',
  'nav.costs': 'Costos',
  'nav.reports': 'Reportes',
  'topbar.logout': 'Salir',
  'topbar.language': 'Idioma',
  'role.ADMIN': 'ADMIN',
  'role.MANAGER': 'GERENTE',
  'role.SUPERVISOR': 'SUPERVISOR',
  'role.WAREHOUSE_MANAGER': 'ALMACEN',
  'role.CLIENT': 'CLIENTE',
  'role.USER': 'USUARIO',
  'status.ACTIVE': 'ACTIVO',
  'status.INACTIVE': 'INACTIVO',
  'status.LOCKED': 'BLOQUEADO',
  'status.AVAILABLE': 'DISPONIBLE',
  'status.ASSIGNED': 'ASIGNADO',
  'status.PLANNED': 'PLANIFICADO',
  'status.IN_PROGRESS': 'EN PROGRESO',
  'status.PAUSED': 'PAUSADO',
  'status.COMPLETED': 'COMPLETADO',
  'status.CANCELLED': 'CANCELADO',
  'status.DRAFT': 'BORRADOR',
  'status.ORDERED': 'ORDENADO',
  'status.RECEIVED': 'RECIBIDO',
  'status.SUBMITTED': 'ENVIADO',
  'status.APPROVED': 'APROBADO',
  'status.REJECTED': 'RECHAZADO',
  'status.TODO': 'PENDIENTE',
  'status.BLOCKED': 'BLOQUEADO',
  'status.DONE': 'HECHO',
  'status.LOW_STOCK': 'STOCK BAJO',
  'status.OUT_OF_STOCK': 'SIN STOCK',
  'status.NORMAL': 'NORMAL',
  'status.LOW': 'BAJA',
  'status.MEDIUM': 'MEDIA',
  'status.HIGH': 'ALTA',
  'status.CRITICAL': 'CRITICA',
  'status.IN': 'ENTRADA',
  'status.OUT': 'SALIDA',
  'status.RETURN': 'DEVOLUCION',
  'status.LOSS': 'MERMA',
  'status.ADJUSTMENT': 'AJUSTE',
  'priority.LOW': 'BAJA',
  'priority.MEDIUM': 'MEDIA',
  'priority.HIGH': 'ALTA',
  'priority.CRITICAL': 'CRITICA',
  'movement.IN': 'ENTRADA',
  'movement.OUT': 'SALIDA',
  'movement.RETURN': 'DEVOLUCION',
  'movement.LOSS': 'MERMA',
  'movement.ADJUSTMENT': 'AJUSTE',
  'trade.MASTER_BUILDER': 'MAESTRO DE OBRA',
  'trade.MASON': 'ALBANIL',
  'trade.ELECTRICIAN': 'ELECTRICISTA',
  'trade.PLUMBER': 'GASFITERO',
  'trade.PAINTER': 'PINTOR',
  'trade.CARPENTER': 'CARPINTERO',
  'trade.WELDER': 'SOLDADOR',
  'trade.HELPER': 'AYUDANTE',
  'trade.SUPERVISOR': 'SUPERVISOR',
  'trade.OTHER': 'OTRO',
  'unit.UNIT': 'UND',
  'unit.KG': 'KG',
  'unit.M': 'M',
  'unit.M2': 'M2',
  'unit.M3': 'M3',
  'unit.BAG': 'BOLSA',
  'unit.BOX': 'CAJA',
  'unit.LITER': 'L',
  'unit.GALLON': 'GALON',
  'unit.TON': 'TN',
  'activity.DAILY_LOG': 'BITACORA',
  'activity.PROGRESS': 'AVANCE',
  'activity.INVENTORY': 'INVENTARIO',
  'activity.PURCHASE': 'COMPRA'
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly storageKey = 'gestobra.language';
  private readonly languageSubject = new BehaviorSubject<AppLanguage>(this.initialLanguage());
  readonly language$ = this.languageSubject.asObservable();

  get current(): AppLanguage {
    return this.languageSubject.value;
  }

  setLanguage(language: AppLanguage): void {
    this.languageSubject.next('en');
    localStorage.removeItem(this.storageKey);
  }

  t(key: string): string {
    return EN[key] ?? key;
  }

  status(value: string): string {
    return this.t(`status.${value}`);
  }

  role(value: string): string {
    return this.t(`role.${value}`);
  }

  priority(value: string): string {
    return this.t(`priority.${value}`);
  }

  movement(value: string): string {
    return this.t(`movement.${value}`);
  }

  trade(value: string): string {
    return this.t(`trade.${value}`);
  }

  unit(value: string): string {
    return this.t(`unit.${value}`);
  }

  activity(value: string): string {
    return this.t(`activity.${value}`);
  }

  private initialLanguage(): AppLanguage {
    localStorage.removeItem(this.storageKey);
    return 'en';
  }
}
