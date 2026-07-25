/**
 * config.js
 * ------------------------------------------------------------------
 * Único archivo que necesitas editar para actualizar la información
 * del restaurante y del menú. No requiere tocar HTML, CSS ni el resto
 * del JavaScript.
 * ------------------------------------------------------------------
 */

// Datos generales del restaurante
const CONFIG = {
  restaurantName: "La Borda Barra Fría",
  tagline: "Mariscos frescos preparados al momento.",

  // Número en formato internacional SIN signos (52 + 10 dígitos)
  whatsappNumber: "529381103006",
  whatsappDefaultMessage: "¡Hola, La Borda! 🌊🦐\n\nQuisiera realizar un pedido",

  instagram: "https://www.instagram.com/la_bordamx?igsh=MWl0MDFzazN0bmQ3cw==",
  facebook: "",

  address: "Av. Vía Muerta 1105, Col. Obrera, Boca del Río, Veracruz",
  phone: "9381103006",
  mapsLink: "https://maps.google.com/?q=Av.+V%C3%ADa+Muerta+1105,+Col.+Obrera,+Boca+del+R%C3%ADo,+Veracruz",
  mapsEmbedSrc: "https://maps.google.com/maps?q=Boca%20del%20R%C3%ADo,%20Veracruz&t=&z=15&ie=UTF8&iwloc=&output=embed",

  // Horarios en formato 24h "HH:MM-HH:MM". Usa "closed" si ese día no abren.
  openingHours: {
    monday: "closed",
    tuesday: "13:00-19:30",
    wednesday: "13:00-19:30",
    thursday: "13:00-19:30",
    friday: "11:00-20:00",
    saturday: "11:00-20:00",
    sunday: "11:00-20:00",
  },

  currency: "$",

  hero: {
    image: "assets/images/aguachile-hero.jpg",
    imageAlt: "Aguachile de La Borda Barra Fría servido en vaso, listo para llevar",
  },

  // Fotografías reales del local (mostrador y letrero), usadas en la sección de Ubicación
  localPhotos: [
    { image: "assets/images/local-mostrador.jpg", alt: "Mostrador de La Borda Barra Fría" },
    { image: "assets/images/local-letrero.jpg", alt: "Letrero de entrada de La Borda Barra Fría" },
  ],

  whyChooseUs: [
    {
      icon: "fa-solid fa-water",
      title: "Frescura del día",
      text: "Seleccionamos camarón y pescado fresco cada mañana, directo de proveedores locales.",
    },
    {
      icon: "fa-solid fa-kitchen-set",
      title: "Preparado al momento",
      text: "Cada aguachile y ceviche se prepara justo cuando lo pides, nunca antes.",
    },
    {
      icon: "fa-solid fa-bolt",
      title: "Rapidez",
      text: "Tu pedido está listo en minutos, ideal para recoger o comer en el momento.",
    },
    {
      icon: "fa-solid fa-medal",
      title: "Calidad premium",
      text: "Ingredientes cuidadosamente seleccionados y recetas propias de barra fría.",
    },
  ],

  testimonials: [
    {
      name: "Marisol H.",
      text: "El aguachile grande de camarón está increíble, se nota que todo es fresco. Ya es mi pedido de cada viernes.",
      rating: 5,
    },
    {
      name: "Jorge R.",
      text: "Pedí por WhatsApp y en 20 minutos ya estaba listo. El tosticeviche es una locura de bueno.",
      rating: 5,
    },
    {
      name: "Ana L.",
      text: "Excelente atención y las porciones son generosas. El ceviche grande rinde perfecto para compartir.",
      rating: 4,
    },
  ],
};

// Catálogo de productos. category: "alimentos" | "bebidas"
const PRODUCTS = [
  {
    id: "aguachile",
    category: "alimentos",
    name: "Aguachile",
    description: "Camarón o atún fresco bañado en salsa a tu elección, con cebolla morada y pepino.",
    image: "assets/images/aguachile-chico.jpg",
    // Un producto con "sizes" siempre pide elegir tamaño antes de agregarse al pedido.
    sizes: [
      { name: "Chico", weight: "400 gramos", price: 180, image: "assets/images/aguachile-chico.jpg" },
      { name: "Grande", weight: "700 gramos", price: 215, image: "assets/images/aguachile-grande.jpg" },
    ],
    options: {
      proteina: ["Camarón", "Atún"],
      salsa: ["Verde", "Negra", "Roja", "Mixta"],
      extras: [
        { name: "Piña", price: 25 },
        { name: "Mango", price: 25 },
      ],
    },
  },
  {
    id: "ceviche",
    category: "alimentos",
    name: "Ceviche",
    description: "Ceviche clásico de la casa, fresco y sazonado en el momento.",
    image: "assets/images/ceviche.jpg",
    sizes: [
      { name: "Chico", weight: "", price: 160 },
      { name: "Grande", weight: "", price: 180 },
    ],
    options: null,
  },
  {
    id: "tosticeviche",
    category: "alimentos",
    name: "Tosticeviche",
    weight: "",
    description: "Tostada crujiente cubierta con nuestro ceviche de la casa y toque de salsas.",
    image: "assets/images/tosticeviche.jpg",
    price: 180,
    options: null,
  },
  {
    id: "orden-2-tostadas",
    category: "alimentos",
    name: "Orden de 2 Tostadas",
    weight: "",
    description: "Elige entre ceviche, atún o aguachile para tus dos tostadas.",
    image: "assets/images/tostada.jpg",
    price: 130,
    options: {
      proteina: ["Ceviche", "Atún", "Aguachile"],
    },
  },
  {
    id: "pepsi",
    category: "bebidas",
    name: "Pepsi",
    description: "Refresco de cola 355ml",
    icon: "fa-solid fa-bottle-water",
    price: 35,
    options: null,
  },
  {
    id: "manzanita-sol",
    category: "bebidas",
    name: "Manzanita Sol",
    description: "Refresco sabor manzana 355ml",
    icon: "fa-solid fa-bottle-water",
    price: 30,
    options: null,
  },
  {
    id: "7up",
    category: "bebidas",
    name: "7Up",
    description: "Refresco sabor limón 355ml",
    icon: "fa-solid fa-bottle-water",
    price: 30,
    options: null,
  },
  {
    id: "mirinda",
    category: "bebidas",
    name: "Mirinda",
    description: "Refresco sabor naranja 355ml",
    icon: "fa-solid fa-bottle-water",
    price: 30,
    options: null,
  },
  {
    id: "boing",
    category: "bebidas",
    name: "Boing",
    description: "Jugo de fruta natural 335ml",
    icon: "fa-solid fa-bottle-water",
    price: 25,
    options: null,
  },
];
