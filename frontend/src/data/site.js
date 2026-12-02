export const SITE = {
  name: 'WorkersCompDoctorNearMe.com',
  shortName: 'Workers Comp Doctor Near Me',
  domain: 'https://workerscompdoctorsnearme.com',
  phoneDisplay: '+1 (516) 548-1955',
  phoneHref: 'tel:+15165481955',
  appointmentPhoneDisplay: '+1 (347) 588-4144',
  appointmentPhoneHref: 'tel:+13475884144',
  email: 'info@workerscompdoctorsnearme.com',
  emailHref: 'mailto:info@workerscompdoctorsnearme.com',
  address: '244 Fifth Avenue, Suite M115, New York, N.Y. 10001',
  hours: 'Mon–Fri: 8:30 AM – 6:00 PM',
  social: {
    instagram: 'https://www.instagram.com/workerscompdoctorsnearme/',
    facebook: 'https://www.facebook.com/profile.php?id=61596960846664',
  },
  disclaimer:
    'WorkersCompDoctorNearMe.com is a provider connection service, not a medical clinic, hospital, or healthcare provider. We do not diagnose injuries, provide medical advice, or make treatment or insurance decisions. All medical evaluations and treatments are provided independently by licensed healthcare professionals.',
};

export const NAV_LOCATIONS = [
  {
    label: 'Workers Comp Doctor Near Me in Queens',
    shortLabel: 'Queens',
    path: '/workers-comp-doctor-near-me-in-queens/',
  },
  {
    label: 'Workers Comp Doctor near me in Brooklyn',
    shortLabel: 'Brooklyn',
    path: '/workers-comp-doctor-near-me-in-brooklyn/',
  },
  {
    label: 'Workers Comp Doctor Near Me in Bronx',
    shortLabel: 'Bronx',
    path: '/workers-comp-doctor-near-me-in-bronx/',
  },
  {
    label: 'Workers Comp Doctor Near Me in Manhattan',
    shortLabel: 'Manhattan',
    path: '/workers-comp-doctor-near-me-in-manhattan/',
  },
  {
    label: 'Workers Comp Doctor Near Me in Staten Island',
    shortLabel: 'Staten Island',
    path: '/workers-comp-doctor-near-me-in-staten-island/',
  },
  {
    label: 'Workers Comp Doctor Near Me in Westchester',
    shortLabel: 'Westchester',
    path: '/workers-comp-doctor-near-me-in-westchester/',
  },
];

export const MAIN_NAV = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about-us/' },
  { label: 'Provider Network', path: '/provider-network/' },
  { label: 'Our Locations', path: '#locations', children: NAV_LOCATIONS },
  { label: 'Blogs', path: '/blogs/' },
  { label: 'Contact Us', path: '/contact-us/' },
];

export const FOOTER_QUICK_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about-us/' },
  { label: 'Providers', path: '/provider-network/' },
  { label: 'Specialty', path: '/specialty/' },
  { label: 'Blogs', path: '/blogs/' },
  { label: 'Request Appointment', path: '/request-an-appointment/' },
  { label: 'For Doctors & Clinics', path: '/for-doctors/' },
  { label: 'Contact Us', path: '/contact-us/' },
];
