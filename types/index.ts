export interface Course {
  name: string;
  duration: string;
  fees: number;
}

export interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  userId: string;
  collegeId: string;
  createdAt: string;
  user?: {
    id: string;
    name: string | null;
  };
}

export interface College {
  id: string;
  name: string;
  location: string;
  state: string;
  description: string;
  image: string;
  gallery: string[];
  rating: number;
  fees: number;
  courses: Course[]; // Cast Json to Course[]
  highestPackage: number;
  averagePackage: number;
  placementRate: number;
  reviews?: Review[];
}
