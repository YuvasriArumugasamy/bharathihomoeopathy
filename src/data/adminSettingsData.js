export const CLINIC_GOOGLE_MAPS_URL = "https://www.google.com/maps/place/Bharathi+Homeopathy+Clinic/@8.7031588,77.7135323,17z/data=!3m1!4b1!4m6!3m5!1s0x3b0413b49ff4d085:0x36f1c149b4918222!8m2!3d8.7031588!4d77.7135323!16s%2Fg%2F11mcxk98mj?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D";
export const CLINIC_GOOGLE_MAPS_EMBED_URL = "https://maps.google.com/maps?q=Bharathi+Homeopathy+Clinic,+Municipality+complex,+143,+Nethaji+Rd,+Melapalayam,+Tirunelveli,+Tamil+Nadu+627005&ll=8.7031588,77.7135323&z=17&output=embed";

export const initialAdminSettings = {
  general: {
    siteTitle: "Dr. Bharathi’s Homeo Care",
    tagline: "Natural Healing. Healthy Living.",
    logoUrl: "",
    faviconUrl: "",
    timezone: "Asia/Kolkata (GMT+05:30)",
    dateFormat: "DD/MM/YYYY",
    currency: "INR (₹)"
  },
  clinic: {
    clinicName: "Dr. Bharathi’s Homeo Care & Wellness Clinic",
    registrationNumber: "HOM-TN-2016-8941",
    leadDoctor: "Dr. Bharathi",
    qualifications: "B.H.M.S, M.D. (Homoeopathy)",
    experienceYears: "10+ Years",
    primarySpecialty: "Classical Homeopathy & Constitutional Care"
  },
  contact: {
    phone: "+91 90258 54711",
    secondaryPhone: "090258 54711",
    whatsapp: "+91 90258 54711",
    email: "bharathihomoeopathy246@gmail.com",
    addressLine1: "Municipality complex, 143, Nethaji Rd",
    addressLine2: "Melapalayam",
    city: "Tirunelveli",
    state: "Tamil Nadu",
    pincode: "627005",
    country: "India",
    googleMapsEmbedUrl: CLINIC_GOOGLE_MAPS_EMBED_URL
  },
  workingHours: {
    mondayFriday: "09:30 AM - 01:30 PM, 05:30 PM - 09:30 PM",
    saturday: "09:30 AM - 01:30 PM, 05:30 PM - 09:30 PM",
    sunday: "Closed"
  },
  store: {
    enableECommerce: true,
    catalogModeOnly: false,
    lowStockAlertThreshold: 5,
    outOfStockVisibility: "Show with badge",
    priceDisplayIncludesTax: true
  },
  orders: {
    orderPrefix: "",
    minOrderAmount: 0,
    allowGuestCheckout: false,
    autoConfirmPaidOrders: true,
    cancellationWindowHours: 24
  },
  appointments: {
    slotDurationMinutes: 30,
    allowOnlineBooking: true,
    allowVideoConsultation: true,
    maxAdvanceBookingDays: 30,
    autoConfirmation: false
  },
  payments: {
    enableCOD: true,
    enableRazorpay: true,
    razorpayKeyId: "rzp_live_Tw8hB0htwnbX8p",
    razorpayKeySecret: "",
    testMode: false
  },
  shipping: {
    standardShippingFee: 22,
    localStateFee: 22,
    otherStatesFee: 50,
    internationalFee: 250,
    freeShippingThreshold: 1000,
    expressShippingFee: 120,
    enableLocalPickup: true
  },
  tax: {
    enableTax: false,
    taxRatePercentage: 0,
    gstinNumber: ""
  },
  notifications: {
    emailOrderConfirmation: true,
    emailAppointmentAlerts: true,
    adminOrderAlertEmail: "admin@drbharathihomeocare.com",
    smsCustomerUpdates: true,
    whatsappAlerts: true
  },
  smtp: {
    smtpHost: "smtp.mailgun.org",
    smtpPort: 587,
    smtpUser: "notifications@drbharathihomeocare.com",
    smtpPassword: "••••••••••••",
    fromName: "Dr. Bharathi’s Homeo Care",
    fromEmail: "noreply@drbharathihomeocare.com"
  },
  social: {
    facebook: "https://facebook.com",
    instagram: "https://www.instagram.com/_drbharathi",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
    whatsappChannel: "https://whatsapp.com"
  },
  appearance: {
    primaryThemeColor: "#0f2438",
    accentColor: "#ea6108",
    fontFamily: "Outfit, Inter",
    headerStyle: "Modern Clean with Topbar"
  },
  security: {
    enableTwoFactorForAdmin: false,
    adminSessionTimeoutMinutes: 60,
    maxFailedLoginAttempts: 5
  },
  maintenance: {
    maintenanceMode: false,
    maintenanceMessage: "We are briefly updating our clinic platform. We will be back online shortly."
  }
};
