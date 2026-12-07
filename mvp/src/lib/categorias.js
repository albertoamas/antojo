// Nombres cortos para las categorías (los largos de la base no entran bajo un círculo)
const CORTOS = {
  hamburguesas: 'Hamburguesas',
  papas: 'Salchipapas',
  panchos: 'Panchos',
  pizza: 'Pizza',
  pollo: 'Pollo',
  tipica: 'Típica',
  saltenas: 'Salteñas',
  sandwiches: 'Sándwiches',
  dulces: 'Dulces y café',
  saludable: 'Saludable',
  oriental: 'Oriental',
  parrilla: 'Parrilla',
}

export const nombreCorto = (slug, nombre) => CORTOS[slug] ?? nombre
