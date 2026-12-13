export type ProductCategory =
  | 'Celulares'
  | 'Fundas y Cargadores'
  | 'Auriculares'
  | 'Notebooks y Hubs';

export interface ProductVariantOption {
  label: string;
  price: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  stockCount: number;
  published: boolean;
  image: string;
  gallery?: string[];
  description?: string;
  colors?: string[];
  capacities?: ProductVariantOption[];
  specs?: ProductSpec[];
  inBox?: string[];
  featured?: boolean;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  variantLabel?: string;
}

export type ShippingMethod = 'moto' | 'andreani' | 'sucursal';
export type PaymentMethod = 'card' | 'transfer' | 'mercadopago';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'completed' | 'cancelled';
export type ServiceDeviceType = 'Celular' | 'Notebook' | 'Tablet';
export type ServiceStatus = 'new' | 'diagnosing' | 'ready' | 'completed';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  email: string;
  dni: string;
  phone: string;
  shippingMethod: ShippingMethod;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  couponCode: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  items: CartItem[];
  status: OrderStatus;
  createdAtIso: string;
}

export interface ServiceRequestRecord {
  id: string;
  ticketNumber: string;
  userId: string | null;
  deviceType: ServiceDeviceType;
  model: string;
  issue: string;
  contactPhone: string;
  status: ServiceStatus;
  createdAtIso: string;
}

export interface TikTokVideo {
  id: string;
  title: string;
  desc: string;
  views: string;
  duration: string;
  image: string;
}

export const RALO_CONTACT = {
  brand: 'RALO Digital',
  address: 'Blvd. Roca 2, Alejandro Roca, Córdoba',
  belgranoPickup: 'Retiro gratis en sucursal RALO Digital',
  hours: 'Lun a Vie 9 a 19 hs · Sáb 8 a 12 hs',
  email: 'hola@ralodigital.com.ar',
  whatsappDisplay: '+5493585729556',
  whatsappUrl: 'https://wa.me/5493585729556',
  transferAlias: 'RALO.DIGITAL.TECH',
  tiktokHandle: '@ralodigital.tech',
  logoSrc: '/assets/aistudio/screen_f566dc90.png',
  labGraphicSrc: '/assets/aistudio/screen_94b15e37.png',
};

export const HERO_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAKfs2wbjP1Ozee9FJgn0S_Ifhl11DnFyioyNABi8eVvIlBuhPRYoVxmx-EkZIhLVSrASDr67aGQ91kXSSTY0a6n3EWo3fY24G6YpmTr5d4LiblmybBX4u4U3YT9J0UDTeVfxp55cddbHaLZb_HGss1qNkxWdxsvUmpsj9AeL8XyK6vhkL974cXFUF_yRi8sohX277ErCbXCtTqtM8GX04SSaOV8MSomFBSpmWR_BtmU83ayDTUUil3JpuQmg';

export const SERVICE_BANNER_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA0dBY1_wmJBZMYjO66iX6C897lPTC-q2SM9PbfYJp1rQYtfth0x34bW8ZEBmPr7QlkkDyYrHben3QxanQoubuTBOIV5pMw6qNyDyaES7uibvT6KgYJ8gb2f7xkhcUa3k3BJhzt288ClBPfcpIgFz21qlwmv1dUqeocusHVefLHEKwfbMhYS6xxuVqCuzvZ_k-RYUgy3wggDRWG5DcF_i1McyhRDpmkBlJIkqVSSBYgtlWHkRf8yASuww';

const IMG_IPHONE =
  'https://lh3.googleusercontent.com/aida/ALJJyrCoTM3t25M4S08LTgEZLGwgzdvWT0O8AS_3V2ym2DFY0MFH1Jy_I59z1dvK7QJaxY8sg80tfzSU3teQHzhswuKN_5t8KPCP5pf-FBRYoTpZ62Xi333UQmuKbf_ZTYpp1Yr_H_FSbQpoq4oOVMDOp_jHSnzAB3DYWyDuhA2xBk3JhlN3_85I65F1BAxQQT50U_gHp9s-KRi7xF7ZXqKdzJA7hqlItqZD7JykSiq6SJ6T11wbH_t7XdICr7Gxhg';
const IMG_SAMSUNG =
  'https://lh3.googleusercontent.com/aida/ALJJyrAjv_u_vMrATla4FsXUb-9mkLtmlQHNABLhipmqpl1n-UKiq9w7wMBoAaYXaR0DzX741ShC0hjfPSsTp0TZYU-SdlKywfYtqScwFVzSUK7u3xg18RhrSIBzEecpTT86XqZP10iDr9BuESWP_987YbVU1B8e2Ame9f4W8MIIt19pOHBqYh6y8KwLisAmIzCK504J389jOS2pNC6t-JpcTluTpdRtG7o8epzdmLVt2AloVNLUJkAuVM5HyA';
const IMG_XIAOMI =
  'https://lh3.googleusercontent.com/aida/ALJJyrAJzEeCP9keIsww6pLP2pphVM4B3dYg_Y-J3LUArjUEsCbaSWpxXHZYoe6DjX7Iwg4bSTndG41ITXKdIi7GOaAayFb0ap395-XIrAYkWyOpl85_SJMTC0zMAVvTSx_RHefrfDBIKEVXZfyP5_l4lm5wTpwFPUgwz7DYiEEwD2zTDG5HQLdLurpna_tYZkIt1HM4eX4RpfnBDC0E1EVIxKx6cejiKJ3-YQt5dKhmQ0wd_kBskmSCpg5j';
const IMG_FUNDA =
  'https://lh3.googleusercontent.com/aida/ALJJyrB9fKyblUGnGvV8izsbGYRJna3jbj8cJjaggKRP-P5iZW5pkoLaAceCeAkVNCrM0rBsHBIwFXC_mfGy8svHMjTpk31Sje5A6IM0Fe2VLWwrsqinb-8yPq2vtoHum6-qmZ-TrcNKJH1mqIurMwkQGU2yquqCckjMwkBHwRQwBKACr_2Q0DTGBMFfShW96NvSJnW0OVJuJifZxceW-fJ13-oIdhdMRQyftbFiLUCsuy6cTrodardV-SDdcCsc';
const IMG_CARGADOR =
  'https://lh3.googleusercontent.com/aida/ALJJyrBdAwXlok2PqMU35XeFz2sLUdUoFA_eU1klcOm5tTFg8sx6kXnmpi2s3C9sidCuFSf94Nmx46GlzJWUZhvYj48Coedm7_dqul98PbTTQXUJHRh-rfPTuDijhlYPL-x1nQARXcq0IbClfMephcsTWb7gzf0Y4GVuqpqz2BaSRBXOaoBDTtpfvdASdrLnR3tHGvVdYTMTHXyCEVBDx50niFUq81nOIalxvG4PeCreqlqfRx7VsZaJYo7YVg';
const IMG_AURICULARES =
  'https://lh3.googleusercontent.com/aida/ALJJyrDY2BewtA4MpJyfmcNutPEJu5AkPOoJ3I1yc7RNlIGRJqpK-b9ejDzh8nqaoYN9_8kMdUKgUOtUwisGtWxbrVv9L5dy6_FEZnCxqbiCXmko51yTau8Dgcd4D5e0lK6ftclXiF19W5V8-vn84tvpADhvqKz2_R4h2fewPsCuPi-uTMmDRxy6u_z5curIJM23oqsSo35vefma2EOaDvOSrHw7r6FP8XmdHazPXDt60FsU0dyyshyaOARbNQ';
const IMG_POWERBANK =
  'https://lh3.googleusercontent.com/aida/ALJJyrB5oh34YmqQD72n-sOLYwJtbXJD-9o9EHtiEqpqQfQnzS3NiVVnkkH2Vz9vLxfgGo7Kv9is9aHjvu9uFufYOBJ2lAuq-qPCZiZXxRZSJIpUhf-hkGLKie07zyzCMUb3u_s3FALrWXH03CBbGSx3RxMAgHSLuv3vcu5iyBr6PCqnwgTMjoQErP5-hflrJIPQvCQJe1Wuy-K0-pYEgABEsBFRCytpvGqQw3baCw4ESs0xz2mb9IXniL5b';
const IMG_HUB =
  'https://lh3.googleusercontent.com/aida/ALJJyrBZ_IPj17ecjf72HAqsPeh0Leh2Cfxe2E9vGdjx5VQ_RBRvJmW89hRyfvc4J_wwmhBLediuhuFXKl5QfGUUVzqn6vpUaJxHjATx46IzDaPK_KC45g6T5dDBU7HRRqYYbyf8duws_hosegkU33iXF91EIi0u2sWK66pIasIhM5uFwoWXcS1ExO8lPR35LyYOWaC2OCEOfGiK9G4-3mCkfwVwmHD3tyds_CgvGcku97rkP1Olw4rrEtaTO28';
const IMG_TEMPLADO =
  'https://lh3.googleusercontent.com/aida/ALJJyrBYz4iIhLlcImwgTK6S14kYnPg2iZlREKXbLk51lY-jvoJuxEO_IzsEjVGywc8tGUAkw-StOVrB-l2b5PUybr-JOe-WYmlTM4TcheBYt8yUOYyfp2IXzCwo3blmYDYakVQR6bNRI1kkbQh3EXwu6VCfMYrt0azxwlfwzjq0HYP3jQJwDOtAntqSWg1GyChKjOxgPawKRP_9hJXxnK6YzPcVTajfmXFozneL4Gzygw3muMN0V--FqDuGm-WaatY';

export const IMAGE_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'iPhone 15 Pro (Titanio)', url: IMG_IPHONE },
  { label: 'Samsung Galaxy S24 Ultra', url: IMG_SAMSUNG },
  { label: 'Xiaomi 14 5G', url: IMG_XIAOMI },
  { label: 'Funda MagSafe Kevlar', url: IMG_FUNDA },
  { label: 'Cargador GaN 65W + USB-C', url: IMG_CARGADOR },
  { label: 'Auriculares Pro ANC', url: IMG_AURICULARES },
  { label: 'Power Bank MagSafe', url: IMG_POWERBANK },
  { label: 'Hub USB-C 7 en 1', url: IMG_HUB },
  { label: 'Vidrio Templado Privacy', url: IMG_TEMPLADO },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'iphone-15-pro',
    sku: 'RALO-IP15P',
    name: 'iPhone 15 Pro 256GB',
    subtitle: 'Titanio Natural · Sellado con garantía',
    category: 'Celulares',
    price: 1499900,
    stockCount: 14,
    published: true,
    featured: true,
    image: IMG_IPHONE,
    gallery: [IMG_IPHONE, IMG_FUNDA, IMG_CARGADOR, IMG_TEMPLADO],
    description:
      'Equipo 100% original en caja sellada de fábrica, liberado para todas las operadoras y con 12 meses de garantía oficial en laboratorio RALO Digital.',
    colors: ['Titanio Natural', 'Titanio Negro', 'Titanio Azul'],
    capacities: [
      { label: '256GB', price: 1499900 },
      { label: '512GB', price: 1749900 },
    ],
    specs: [
      { label: 'Pantalla', value: '6.1" Super Retina XDR OLED · 120Hz ProMotion' },
      { label: 'Procesador', value: 'Chip A17 Pro (3 nm) con GPU de 6 núcleos' },
      { label: 'Cámaras', value: 'Principal 48MP + Ultra gran angular + Teleobjetivo 3x' },
      { label: 'Conectividad', value: 'USB-C 3 (10Gb/s), 5G, Wi-Fi 6E, MagSafe' },
      { label: 'Estado', value: 'Nuevo sellado en caja · Liberado de fábrica' },
    ],
    inBox: [
      'iPhone 15 Pro liberado de fábrica',
      'Cable de carga USB-C a USB-C trenzado (1 m)',
      'Factura electrónica y certificado de garantía RALO',
    ],
  },
  {
    id: 'samsung-s24-ultra',
    sku: 'RALO-S24U',
    name: 'Samsung Galaxy S24 Ultra',
    subtitle: '512GB · S-Pen integrado · Liberado',
    category: 'Celulares',
    price: 1389000,
    stockCount: 8,
    published: true,
    featured: true,
    image: IMG_SAMSUNG,
    gallery: [IMG_SAMSUNG, IMG_CARGADOR, IMG_POWERBANK, IMG_TEMPLADO],
    description:
      'Chasis de titanio, S-Pen integrado y cámara cuádruple de 200MP. Equipo oficial liberado con garantía escrita RALO Digital.',
    colors: ['Titanio Gris', 'Titanio Negro'],
    capacities: [
      { label: '256GB', price: 1269000 },
      { label: '512GB', price: 1389000 },
    ],
    specs: [
      { label: 'Pantalla', value: '6.8" Dynamic AMOLED 2X QHD+ · 120Hz' },
      { label: 'Procesador', value: 'Snapdragon 8 Gen 3 for Galaxy' },
      { label: 'Cámaras', value: '200MP Principal + Teleobjetivo 5x + 3x' },
      { label: 'Batería', value: '5.000 mAh · Carga rápida 45W' },
      { label: 'Estado', value: 'Nuevo sellado · Dual SIM + eSIM' },
    ],
    inBox: [
      'Galaxy S24 Ultra + S-Pen integrado',
      'Cable USB-C original + Herramienta SIM',
      'Garantía escrita de 12 meses RALO Digital',
    ],
  },
  {
    id: 'xiaomi-14-pro',
    sku: 'RALO-XM14',
    name: 'Xiaomi 14 5G 256GB',
    subtitle: 'Óptica Leica · Carga HyperCharge 90W',
    category: 'Celulares',
    price: 899000,
    stockCount: 5,
    published: true,
    featured: false,
    image: IMG_XIAOMI,
    gallery: [IMG_XIAOMI, IMG_CARGADOR, IMG_AURICULARES, IMG_POWERBANK],
    description:
      'Flagship compacto con lentes Leica Summilux, carga ultrarrápida HyperCharge de 90W incluida en caja y pantalla LTPO 120Hz.',
    colors: ['Negro Mate', 'Verde Jade'],
    capacities: [
      { label: '256GB', price: 899000 },
      { label: '512GB', price: 989000 },
    ],
    specs: [
      { label: 'Pantalla', value: '6.36" CrystalRes AMOLED LTPO 120Hz' },
      { label: 'Procesador', value: 'Snapdragon 8 Gen 3 · 12GB RAM LPDDR5X' },
      { label: 'Óptica', value: 'Sistema triple Leica 50MP' },
      { label: 'Carga', value: '90W HyperCharge cableado + 50W inalámbrico' },
    ],
    inBox: [
      'Xiaomi 14 5G liberado',
      'Cargador original 90W + Cable USB-C',
      'Funda protectora incluida + Garantía RALO',
    ],
  },
  {
    id: 'funda-magsafe-kevlar',
    sku: 'RALO-FMK15',
    name: 'Funda MagSafe Kevlar Armor',
    subtitle: 'Protección anti-impacto + anillo magnético',
    category: 'Fundas y Cargadores',
    price: 34900,
    stockCount: 38,
    published: true,
    featured: true,
    image: IMG_FUNDA,
    gallery: [IMG_FUNDA, IMG_IPHONE, IMG_POWERBANK, IMG_TEMPLADO],
    description:
      'Construcción híbrida en fibra de aramida y bordes TPU absorbe-impactos con imanes N52 de alta retención MagSafe.',
    colors: ['Carbono Mate', 'Azul Profundo'],
    specs: [
      { label: 'Compatibilidad', value: 'iPhone 14 / 15 / 16 Pro & Pro Max' },
      { label: 'Magnetismo', value: 'Anillo MagSafe N52 reforzado' },
      { label: 'Protección', value: 'Bisel elevado para módulos de cámara' },
    ],
    inBox: ['Funda MagSafe Kevlar Armor', 'Paño de limpieza microfibra'],
  },
  {
    id: 'cargador-gan-65w',
    sku: 'RALO-GAN65',
    name: 'Cargador GaN 65W + Cable USB-C',
    subtitle: 'Carga rápida dual · Cable mallado 2m',
    category: 'Fundas y Cargadores',
    price: 48500,
    stockCount: 42,
    published: true,
    featured: true,
    image: IMG_CARGADOR,
    gallery: [IMG_CARGADOR, IMG_HUB, IMG_POWERBANK, IMG_FUNDA],
    description:
      'Tecnología de nitruro de galio (GaN) de alta eficiencia térmica. Carga MacBook Air, iPad y celulares en simultáneo sin recalentamiento.',
    specs: [
      { label: 'Potencia Total', value: '65W Power Delivery 3.0 + PPS' },
      { label: 'Puertos', value: '2x USB-C + 1x USB-A QuickCharge' },
      { label: 'Cable', value: 'USB-C a USB-C 100W mallado de 2 metros' },
    ],
    inBox: ['Cargador GaN 65W homologado', 'Cable mallado 100W de 2m'],
  },
  {
    id: 'auriculares-anc-pro',
    sku: 'RALO-ANC01',
    name: 'Auriculares Pro ANC Wireless',
    subtitle: 'Cancelación activa · 32h de autonomía',
    category: 'Auriculares',
    price: 79900,
    stockCount: 3,
    published: true,
    featured: true,
    image: IMG_AURICULARES,
    gallery: [IMG_AURICULARES, IMG_CARGADOR, IMG_POWERBANK, IMG_IPHONE],
    description:
      'Cancelación activa de ruido híbrida hasta -42dB, modo transparencia y estuche de carga rápida USB-C e inalámbrica.',
    colors: ['Negro Grafito', 'Blanco Glaciar'],
    specs: [
      { label: 'Cancelación', value: 'ANC Híbrido -42dB + 4 micrófonos ENC' },
      { label: 'Autonomía', value: '8h continuas + 24h con estuche' },
      { label: 'Conectividad', value: 'Bluetooth 5.3 multipunto baja latencia' },
    ],
    inBox: ['Auriculares Pro ANC + Estuche USB-C', '3 pares de almohadillas de silicona', 'Cable USB-C'],
  },
  {
    id: 'powerbank-magsafe-10k',
    sku: 'RALO-PB10K',
    name: 'Power Bank MagSafe 10.000mAh',
    subtitle: 'Carga inalámbrica 15W + USB-C PD',
    category: 'Fundas y Cargadores',
    price: 64500,
    stockCount: 19,
    published: true,
    featured: true,
    image: IMG_POWERBANK,
    gallery: [IMG_POWERBANK, IMG_FUNDA, IMG_CARGADOR, IMG_IPHONE],
    description:
      'Batería portátil magnética ultradelgada de 10.000mAh con soporte plegable integrado y puerto bidireccional USB-C de 20W.',
    colors: ['Gris Espacial', 'Azul Cobalto'],
    specs: [
      { label: 'Capacidad', value: '10.000 mAh Polímero de Litio' },
      { label: 'Carga Inalámbrica', value: 'Hasta 15W Qi / MagSafe magnético' },
      { label: 'Puerto Cableado', value: 'USB-C PD 20W entrada/salida' },
    ],
    inBox: ['Power Bank MagSafe 10.000mAh', 'Cable corto USB-C a USB-C'],
  },
  {
    id: 'hub-usbc-7en1',
    sku: 'RALO-HUB7',
    name: 'Hub USB-C Aluminio 7 en 1',
    subtitle: 'HDMI 4K + 3x USB 3.0 + PD 100W',
    category: 'Notebooks y Hubs',
    price: 54900,
    stockCount: 16,
    published: true,
    featured: false,
    image: IMG_HUB,
    gallery: [IMG_HUB, IMG_CARGADOR, IMG_POWERBANK, IMG_FUNDA],
    description:
      'Estación portátil en aluminio anodizado para MacBook, notebooks Windows y iPad Pro con salida HDMI 4K@60Hz y lector SD/TF.',
    specs: [
      { label: 'Video', value: 'HDMI 4K @ 60Hz HDR' },
      { label: 'Datos', value: '3x USB-A 3.0 (5Gbps) + Lector SD & MicroSD' },
      { label: 'Energía', value: 'USB-C Pass-Through Power Delivery 100W' },
    ],
    inBox: ['Hub USB-C Aluminio 7 en 1', 'Funda textil de transporte'],
  },
  {
    id: 'templado-privacy-9h',
    sku: 'RALO-TP9H',
    name: 'Vidrio Templado 9H Privacy',
    subtitle: 'Anti-espía + kit de colocación rápida',
    category: 'Fundas y Cargadores',
    price: 16900,
    stockCount: 64,
    published: true,
    featured: false,
    image: IMG_TEMPLADO,
    gallery: [IMG_TEMPLADO, IMG_FUNDA, IMG_IPHONE, IMG_CARGADOR],
    description:
      'Cristal japonés 9H con filtro polarizado de privacidad lateral a 28° y marco alineador anti-burbujas.',
    specs: [
      { label: 'Dureza', value: '9H Anti-rayaduras + revestimiento oleofóbico' },
      { label: 'Privacidad', value: 'Filtro lateral a 28 grados' },
      { label: 'Instalación', value: 'Aplicador plástico de alineación incluido' },
    ],
    inBox: ['Vidrio Templado 9H Privacy', 'Aplicador rápido + toallitas alcohol/microfibra'],
  },
];

export const TIKTOK_VIDEOS: TikTokVideo[] = [
  {
    id: 'tt-1',
    title: 'Cambio de módulo OLED iPhone 14 Pro',
    desc: 'Desarmado completo, traspaso de sensores True Tone y sellado original.',
    views: '28.5K vistas',
    duration: '0:42',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCwEfFH1NKXi6OXDru4LX3oziyifiovzzjP3B4uST56w_a8LdZ3N0ucFf0Wygr8wvdwN2nh5LLE_l4PfMvcrtKWhdQI_qLUBjhHA6L2ZuvSksnYRBfwAl5FwOnps5lbJfrI_ygWZq_P8adL9sCAiyo6-2EQiyu3mebQxwOWlTda3mHP2nUIfrnPVSB28URXCazfuZklj10H40QQNnPc74QTiT_ljImLCgArO15_TA858DPqOH4-8nocSo2MD0Y6',
  },
  {
    id: 'tt-2',
    title: 'Reemplazo batería certificada S23 Ultra',
    desc: 'Limpieza de adhesivo térmico e instalación con calibración de ciclos.',
    views: '14.2K vistas',
    duration: '0:58',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBG88bk81ndtl1eF4yeerWgT1kBlXUFwfoTo_H_mU6zpt6ZApgiJ82W2doqHMbbUGg2CDsrAw1FdV-DUFdMO6lfDxA2TiEpOYX1MC-nRE8Ltx1qkcK7tPeCs12Akq3gxEXWHiAM2htje1HZM5Vtg4Id6f0uCNhMLs7oS-Pro7CZsVQJYWLDjcbS92_4sfdkKwypTiWlWzk7Z6LJWnf9tm-I7JwhemyUEYRyRXzM859nU0dutymbKFawdpf2CQ',
  },
  {
    id: 'tt-3',
    title: 'Microsoldadura IC de carga en placa',
    desc: 'Diagnóstico térmico y reemplazo de integrado bajo microscopio estéreo.',
    views: '33.4K vistas',
    duration: '1:12',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDXKhxWPE6RPZ6kONanpb92a_JBde2qzz1A_dEUACyarkzxldtE7nZMO8RbCvda-BSVPqYdWpftqnTGykAa2bJ1v3q9TRWafSobPg7h5qMJSUfdafS4MC-72IR5f33LarHNUJ3cvcWDHCxfd09wrxOeVvaE3XzAYNg6Yr7flGq8OAVyGOiNTaOGBGNHKn_Sm2fvXPsEnivFSxUUIk7-tXwA1mUAO5oG5w6nbeM08hzSyuL6zbw4hqPG7uy_88kR',
  },
  {
    id: 'tt-4',
    title: 'Mantenimiento térmico MacBook Pro',
    desc: 'Limpieza de turbinas y renovación de pasta térmica de alto rendimiento.',
    views: '19.1K vistas',
    duration: '0:36',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCBf9FtSLyynjdSm1tCcd3jQavttk0M41z9OfIFF2n4w4CVdMGLpgqeTEWZkNIDFS1ujP5cocWGTKy76OY1HwaC-K19tZs123HISllh7BeI0ZxZSCBU4Y1pUbz9Bxxotv49ObcPMqzHRa6RXN8CaubdCpSl93zQHAplioOvH8VzpUoYQCaBi1TmRCYA6cmQYWcq1Pyat9PE15upDrHGZCYTejYugifYcV2iAeoAhzn4pEOvHdaFVpC8WcfcnLmKPw',
  },
  {
    id: 'tt-5',
    title: 'Cambio de tapa trasera con láser',
    desc: 'Remoción láser de precisión sin abrir el equipo ni dañar bobinas MagSafe.',
    views: '41.8K vistas',
    duration: '0:49',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrB4sgczQFA-jFZgXm3jTHVWdsE_a0N8Lpog7ZjySrRyFoT70G64b4B-k5yXubVgJ3TxMbu8fnRwomUrVV4kx_IsgmlVMXHBU3mEIEf-8Ju3GZk5od1zDIisa7cX3kC-Yr1LrM0ViPzaFvXykWJbveWOS6b0tAZQgn2Ar1mi51-qY9WHHleU2pPhCRCpewRRJCmHo3lbaSQlAWtLFqUDJ_-gMe5O8Z0Fwv_93ST2r_VQ1ZAa5TO9C2EryJ7POOwBtWk',
  },
];

export const INITIAL_CART: CartItem[] = [
  {
    cartKey: 'cargador-gan-65w',
    productId: 'cargador-gan-65w',
    name: 'Cargador GaN 65W + Cable USB-C',
    price: 48500,
    image: IMG_CARGADOR,
    qty: 1,
  },
  {
    cartKey: 'funda-magsafe-kevlar',
    productId: 'funda-magsafe-kevlar',
    name: 'Funda MagSafe Kevlar Armor',
    price: 34900,
    image: IMG_FUNDA,
    qty: 1,
  },
];
