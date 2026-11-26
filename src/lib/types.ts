export type Role = 'ADMIN' | 'TECNICO' | 'USUARIO';

export type TicketPriority = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';

export type TicketStatus =
  | 'ABIERTO'
  | 'ASIGNADO'
  | 'EN_PROCESO'
  | 'EN_ESPERA'
  | 'RESUELTO'
  | 'CERRADO';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string | null;
  avatar?: string | null;
}

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  defaultAssigneeId?: string | null;
  defaultAssignee?: User | null;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  userId: string;
  user: User;
  message: string;
  isInternal: boolean;
  createdAt: string;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  categoryId: string;
  category: Category;
  authorId: string;
  author: User;
  assignedToId?: string | null;
  assignedTo?: User | null;
  solutionNotes?: string | null;
  comments?: TicketComment[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
}
