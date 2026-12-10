// Content shown for each app page until the admin saves it from the dashboard
const s = (heading, body) => ({ heading, body });

module.exports = {
  about: {
    title: 'About O Positive Health',
    tagline: 'Discover the O Positive Health App',
    sections: [
      s('', 'O Positive Health is a healthcare support platform focused on making quality medical care more accessible, transparent and affordable.'),
      s('', 'We help patients navigate their healthcare journey, from finding the right doctors and hospitals to exploring treatment options, insurance assistance and medical financing.'),
      s('Our Vision', 'To make dependable healthcare guidance accessible to every individual and family.'),
    ],
  },
  contact: {
    title: "Let's Get In Touch",
    intro: 'We would love to hear from you. Let us know if you have any questions, business inquiries or just want to share feedback. We are always happy to engage!',
    phone: '',
    email: '',
    address: '',
  },
  faqs: {
    title: 'Frequently Asked Questions',
    sections: [
      s('What is the difference between Piles, Fissures and Fistula?', 'Piles are swollen veins in the anus, a fissure is a small tear in the anal lining, and a fistula is an abnormal tunnel between the anal canal and the skin. A doctor can confirm which one you have after an examination.'),
      s('What is a laparoscopic hysterectomy?', 'It is a surgery to remove the uterus through small cuts in the abdomen using a camera and thin instruments.'),
      s('What is the recovery time after a laparoscopic hysterectomy?', 'Most patients go home in 1 to 2 days and return to normal activity in 2 to 4 weeks. Your doctor will guide you based on your health.'),
    ],
  },
  help: {
    title: 'How can we help you?',
    sections: [
      s('How do I log in?', 'Enter your mobile number or email and tap Get OTP, then enter the 6 digit OTP. You can also tap Login with password instead.'),
      s('How do I add a family member?', 'Go to Account, then My Family, and tap Add New Member. Enter the name, relation, date of birth, mobile number and gender.'),
      s('Where can I see my appointments?', 'Go to Account, then My Appointments. Upcoming and past appointments are shown in separate tabs.'),
      s('How do I upload a health record?', 'Go to Account, then My Health Records, choose a family member and tap Upload. Pick a photo or a PDF, add a title and save.'),
      s('How do I find a doctor or hospital?', 'Tap the search button at the bottom and type a doctor, hospital or treatment name. Change your city from the top of the Home screen.'),
      s('I did not get my OTP. What should I do?', 'Wait for 30 seconds and tap Resend OTP. Also check that the mobile number or email is correct, and check your spam folder for email OTP.'),
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    intro: 'By using the O Positive Health app you agree to these terms.',
    sections: [
      s('1. About the App', 'O Positive Health is a healthcare app that helps you find hospitals and doctors, read health articles, watch health videos and keep your health information in one place.'),
      s('2. Your Account', 'You log in with your mobile number or email using an OTP or a password. You are responsible for keeping your phone, OTP and password safe. Please give correct information about yourself and your family members.'),
      s('3. Not Medical Advice', 'The articles, videos and chatbot replies in the app are only for general information. They are not a replacement for a doctor. In an emergency, please call your local emergency number or go to the nearest hospital.'),
      s('4. Doctors and Hospitals', 'Doctors and hospitals shown in the app are listed for your help. Timings, fees and availability can change, so please confirm with the hospital before you visit.'),
      s('5. Your Responsibilities', 'You agree not to misuse the app, not to upload anything harmful or illegal, and not to try to break into the app or its servers.'),
      s('6. Health Records', 'Records that you upload belong to you. You are responsible for what you upload and for the permission of the family member whose records you add.'),
      s('7. Changes', 'We may update the app and these terms at any time. The latest version will always be available inside the app.'),
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'We respect your privacy. This page explains what information we collect and how we use it.',
    sections: [
      s('What We Collect', 'Your name, mobile number and email when you sign up, and the family member details and health records you add.'),
      s('How We Use Your Information', 'To log you in, show your profile and family members, keep your health records in one place and improve the app. We do not sell your personal information.'),
      s('Your Health Records', 'Records that you upload are private to your account and are not shown to other users.'),
      s('Sharing of Information', 'We share your information only when it is needed to give you a service you asked for, or when the law requires us to do so.'),
      s('Keeping Your Data Safe', 'We take reasonable steps to protect your information. Please log out if you share your phone with someone.'),
      s('Changes to This Policy', 'We may update this policy from time to time. The latest version will always be available inside the app.'),
    ],
  },
  refer: {
    title: 'Share good health with the people you love',
    intro: 'Invite your family and friends to O Positive Health.',
    tagline: 'I am using the O Positive Health app to find doctors and hospitals and to keep my family health records in one place. You should try it too!',
    link: '',
    sections: [
      s('', 'Find trusted doctors and hospitals'),
      s('', 'Keep health records of the whole family in one place'),
      s('', 'Read health articles and watch health videos'),
    ],
  },
};
