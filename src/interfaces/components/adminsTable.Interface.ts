export interface Admin {
  id: number;
  nombre: string;
  initials: string;
  centroAsignado: string;
  correo: string;
  estado: boolean;
}

export interface PropsAdminsTable {
  admins: Admin[];
}