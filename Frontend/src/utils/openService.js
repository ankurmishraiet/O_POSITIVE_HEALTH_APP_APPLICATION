import { Linking } from 'react-native';

export const openWhatsApp = (phone, title) => {
  const text = encodeURIComponent(`Hello, I need help with: ${title}`);
  return Linking.openURL(`https://wa.me/${phone}?text=${text}`);
};

export const openService = (service, router) => {
  switch (service.actionType) {
    case 'native_screen':
      if (service.screen) router.push(service.screen);
      break;
    case 'external_link':
      if (service.url) Linking.openURL(service.url);
      break;
    case 'dynamic_page':
      router.push(`/services/${service.slug}`);
      break;
    case 'whatsapp':
    default:
      if (service.phone) openWhatsApp(service.phone, service.title);
      break;
  }
};