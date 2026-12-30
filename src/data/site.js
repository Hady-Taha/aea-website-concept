// Contact details and links, as published on the academy's Facebook page.

export const contact = {
  phones: ['01117571533', '01068519285'],
  // International format of the page's main mobile number, used for the WhatsApp booking link.
  whatsapp: '201068519285',
  email: 'contact@aea.education',
  address: 'شارع عباس العقاد، عمارة البنك الأهلي، مدينة نصر، القاهرة',
  messenger: 'https://m.me/AmericanEgyptianAcademy',
}

export const socials = [
  { name: 'فيسبوك', icon: 'facebook', url: 'https://www.facebook.com/AmericanEgyptianAcademy' },
  { name: 'إنستجرام', icon: 'instagram', url: 'https://www.instagram.com/americanegyptianacademy/' },
  { name: 'تيك توك', icon: 'tiktok', url: 'https://www.tiktok.com/@aea.co' },
]

export const nav = [
  { label: 'طريقتنا', href: '#method' },
  { label: 'البرامج', href: '#programs' },
  { label: 'التخرج', href: '#graduates' },
  { label: 'آراء الطلاب', href: '#feedback' },
  { label: 'الفروع', href: '#branches' },
]

export const telHref = (phone) => `tel:+2${phone}`
