/** Site haritası: ana menü ve alt bilgi aynı listeden beslenir. */
export interface NavItem {
  label: string;
  href: string;
}

export const mainNav: NavItem[] = [
  { label: 'Ürünler', href: '/urunler' },
  { label: 'Güvence', href: '/guvence' },
  { label: 'Kurumsal', href: '/kurumsal' },
  { label: 'Haberler', href: '/haberler' },
  { label: 'İletişim', href: '/iletisim' },
];

export const secondaryNav: NavItem[] = [
  { label: 'Sorumluluk', href: '/kurumsal/sorumluluk' },
  { label: 'Aksüt Group', href: '/kurumsal/aksut-group' },
  { label: 'İndirme Merkezi', href: '/indirme-merkezi' },
];

export const contact = {
  company: 'Aksüt Kaynak Su A.Ş.',
  address: 'Dallıca Mah. Batı Denizli Blv. No:203, 09800 Nazilli / Aydın',
  phone: '0850 460 09 09',
  phoneHref: 'tel:+908504600909',
  email: 'info@akdoruk.com.tr',
} as const;

/** Bağlantı, bulunulan sayfayı ya da onun bir alt sayfasını mı gösteriyor? */
export function isCurrent(href: string, pathname: string): boolean {
  const path = pathname.replace(/\/$/, '') || '/';
  return path === href || (href !== '/' && path.startsWith(`${href}/`));
}
