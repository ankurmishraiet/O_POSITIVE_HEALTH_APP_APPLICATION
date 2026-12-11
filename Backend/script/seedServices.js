require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('../models/service/Service');

const WA = process.env.WHATSAPP_NUMBER || '919876543210';

const wa = (title, slug, iconKey, description, ctaLabel) => ({
  title, slug, iconKey, description, ctaLabel,
  actionType: 'whatsapp',
  phone: WA,
});

const services = [
  {
    title: 'Doctor Consultation',
    slug: 'doctor-consultation',
    iconKey: 'doctor',
    description: 'Consult a doctor of your choice',
    ctaLabel: 'Consult Now',
    actionType: 'native_screen',
    screen: '/consultant',
  },
  wa('Online Video Consultation', 'online-video-consultation', 'video', 'Talk to a doctor on video', 'Book Video Call'),
  wa('Hospital Appointment Booking', 'hospital-appointment-booking', 'hospital', 'Book appointments at top hospitals', 'Book Appointment'),
  wa('Elective Surgery Assistance', 'elective-surgery-assistance', 'surgery', 'Planned surgery support from start to finish', 'Get Assistance'),
  wa('Emergency Surgery Assistance', 'emergency-surgery-assistance', 'emergency', 'Urgent surgery help, available 24x7', 'Get Help Now'),
  wa('Medical Management', 'medical-management', 'records', 'End-to-end management of your treatment', 'Talk to Us'),
  wa('Second Medical Opinion', 'second-medical-opinion', 'opinion', 'Get an expert second opinion', 'Get Opinion'),
  wa('Hospital Admission Assistance', 'hospital-admission-assistance', 'admission', 'Hassle-free hospital admission', 'Get Assistance'),
  wa('Diagnostic & Lab Tests', 'diagnostic-lab-tests', 'lab', 'Book lab tests and diagnostics', 'Book Test'),
  wa('Full Body Health Checkup', 'full-body-health-checkup', 'checkup', 'Complete health checkup packages', 'Book Checkup'),
  wa('Dental Care', 'dental-care', 'dental', 'Dental consultation and treatment', 'Book Dentist'),
  wa('Physiotherapy at Home', 'physiotherapy-at-home', 'physio', 'Physiotherapists visit you at home', 'Book Physio'),
  wa('Nursing at Home', 'nursing-at-home', 'nurse', 'Trained nurses at your doorstep', 'Book Nurse'),
  wa('Home Healthcare', 'home-healthcare', 'home', 'Complete healthcare services at home', 'Get Care at Home'),
  wa('Online Medicine Booking', 'online-medicine-booking', 'pharmacy', 'Order medicines online', 'Order Medicine'),
  wa('Ambulance Booking', 'ambulance-booking', 'ambulance', 'Book an ambulance quickly', 'Book Ambulance'),
  wa('Medical Equipment on Rent', 'medical-equipment-on-rent', 'equipment', 'Rent beds, oxygen concentrators, wheelchairs and more', 'Rent Equipment'),
].map((s, i) => ({ ...s, order: i, isActive: true }));

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Service.bulkWrite(
    services.map((s) => ({
      updateOne: { filter: { slug: s.slug }, update: { $set: s }, upsert: true },
    }))
  );

  const slugs = services.map((s) => s.slug);
  await Service.updateMany({ slug: { $nin: slugs } }, { $set: { isActive: false } });

  console.log(`Seeded ${services.length} services`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });