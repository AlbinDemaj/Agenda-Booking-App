
export type BusinessType = 
  | 'Barber' 
  | 'Restaurant' 
  | 'Dentist' 
  | 'Salon' 
  | 'Gym' 
  | 'Spa' 
  | 'Mechanic' 
  | 'Tutor' 
  | 'Venue'
  | 'Other';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  type: BusinessType;
  description: string;
  address: string;
  location?: {
    lat: number;
    lng: number;
  };
  imageUrl: string;
  availableHours: {
    start: string;
    end: string;
  };
  rating: number;
}

export interface Booking {
  id: string;
  businessId: string;
  businessName?: string;
  customerName: string;
  customerEmail: string;
  date: string;
  time: string;
  status: BookingStatus;
  note?: string;
}

export interface GroundingLink {
  title: string;
  uri: string;
}

export type ViewState = 'landing' | 'customer-browse' | 'customer-bookings' | 'business-dashboard' | 'business-setup';

export interface User {
  id: string;
  role: 'customer' | 'owner';
  name: string;
}
