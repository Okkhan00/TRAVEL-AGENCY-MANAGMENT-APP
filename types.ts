
export enum Role {
  AGENT = 'AGENT',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  username: string;
  role: Role;
}

export enum PaymentStatus {
  PAID = 'Paid',
  PENDING = 'Pending',
  PARTIAL = 'Partial',
}

export enum VisaType {
  VISIT = 'Visit',
  WORK = 'Work',
  UMRAH = 'Umrah',
  STUDENT = 'Student',
  BUSINESS = 'Business',
  OTHER = 'Other',
}

export interface Passenger {
  id: string;
  agentId: string;
  agentName: string;
  passengerName: string;
  passportNumber: string;
  cnicNumber: string;
  contactNumber: string;
  destination: string;
  ticketNumberOrPNR: string;
  departureDate: string;
  returnDate: string;
  visaType: VisaType;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: string;
}
