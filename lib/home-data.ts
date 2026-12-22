import {
  Baby,
  Bone,
  Brain,
  Droplet,
  HeartPulse,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

// Temporary data in the shape the API will return. Doctors and department
// counts move to MongoDB when the doctors module is built (step 3).

export type FeaturedDoctor = {
  id: string;
  initials: string;
  tint: string;
  name: string;
  specialty: string;
  degree: string;
  location: string;
  rating: number;
  reviews: number;
  years: number;
  nextSlot: string;
  mode: string;
  fee: number;
};

export const featuredDoctors: FeaturedDoctor[] = [
  {
    id: "nusrat-jahan",
    initials: "NJ",
    tint: "#FDE7D8",
    name: "Dr. Nusrat Jahan",
    specialty: "Cardiologist",
    degree: "MBBS, MD (Cardiology)",
    location: "Panthapath, Dhaka",
    rating: 4.9,
    reviews: 312,
    years: 12,
    nextSlot: "Today, 6:30 PM",
    mode: "Online · In-person",
    fee: 1200,
  },
  {
    id: "tanvir-ahmed",
    initials: "TA",
    tint: "#E4E9FB",
    name: "Dr. Tanvir Ahmed",
    specialty: "Neurologist",
    degree: "MBBS, FCPS (Neurology)",
    location: "Bashundhara, Dhaka",
    rating: 4.8,
    reviews: 276,
    years: 15,
    nextSlot: "Tomorrow, 10:00 AM",
    mode: "In-person",
    fee: 1500,
  },
  {
    id: "farhana-rahman",
    initials: "FR",
    tint: "#DDF1EE",
    name: "Dr. Farhana Rahman",
    specialty: "Pediatrician",
    degree: "MBBS, DCH, FCPS (Paediatrics)",
    location: "Dhanmondi, Dhaka",
    rating: 4.9,
    reviews: 198,
    years: 9,
    nextSlot: "Today, 8:00 PM",
    mode: "Online · In-person",
    fee: 1000,
  },
  {
    id: "imran-hossain",
    initials: "IH",
    tint: "#FBF0D4",
    name: "Dr. Imran Hossain",
    specialty: "Orthopedic Surgeon",
    degree: "MBBS, MS (Orthopaedics)",
    location: "GEC Circle, Chattogram",
    rating: 4.7,
    reviews: 241,
    years: 14,
    nextSlot: "Sat, 11:30 AM",
    mode: "In-person",
    fee: 1400,
  },
];

export const departments: {
  name: string;
  blurb: string;
  count: number;
  tint: string;
  icon: LucideIcon;
}[] = [
  { name: "Cardiology", blurb: "Heart rhythm, blood pressure and chest pain", count: 48, tint: "#FDE7D8", icon: HeartPulse },
  { name: "Neurology", blurb: "Migraine, seizures and stroke follow-up", count: 32, tint: "#E4E9FB", icon: Brain },
  { name: "Pediatrics", blurb: "Newborn to teen care and vaccinations", count: 56, tint: "#DDF1EE", icon: Baby },
  { name: "Dermatology", blurb: "Acne, eczema, hair loss and skin allergies", count: 41, tint: "#F7E3EE", icon: Droplet },
  { name: "Orthopedics", blurb: "Joint pain, fractures and spine care", count: 37, tint: "#FBF0D4", icon: Bone },
  { name: "General Medicine", blurb: "Fever, diabetes and routine check-ups", count: 120, tint: "#E5EEF2", icon: Stethoscope },
];

export const metrics = [
  { value: "10,000+", label: "Consultations completed" },
  { value: "98.4%", label: "Patient satisfaction" },
  { value: "350+", label: "Verified specialists" },
  { value: "42", label: "Partner clinics & diagnostic centers" },
];

export const testimonials = [
  {
    initials: "RH",
    name: "Rakib Hasan",
    meta: "Uttara, Dhaka · Cardiology consultation",
    quote:
      "My father’s chest pain started late at night. The AI assistant pointed us to cardiology and we had a video consult by 9 AM. The slot was confirmed the moment we paid.",
  },
  {
    initials: "SA",
    name: "Sharmin Akter",
    meta: "Agrabad, Chattogram · Pediatrics consultation",
    quote:
      "Finding a pediatrician for my daughter on a Friday used to take hours of phone calls. Here I saw the open slots, paid with bKash and got a reminder before the visit.",
  },
  {
    initials: "MK",
    name: "Mahmudul Karim",
    meta: "Zindabazar, Sylhet · Neurology follow-up",
    quote:
      "I’ve had migraines for years. My digital prescription and the doctor’s notes were in my dashboard right after the visit, so booking the follow-up took two minutes.",
  },
];
