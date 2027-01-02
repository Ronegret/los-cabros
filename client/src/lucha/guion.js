// El guion del modo historia. Lo que dice cada cabro: por qué no paga, cómo reta, cómo cae, su pique personal y su final.
// Idea: La Dolorosa trae una cuenta de 8.888 €. Cada cabro tumbado quita 1.111 €. Al amanecer llega la deuda en persona.
export const DICE = {
  rodrigo: { quiere: '¿8.888? Yo solo pedí tres.', reta: 'Esta ronda la dirijo yo.', cae: 'Vale, vale. Apúntamela.', pique: '¡La última la pediste tú!', fin: ['Cuenta cerrada. Como mi puño.', 'Rodrigo sale con la cabeza alta. Y brillante.'] },
  charles: { quiere: 'Yo solo bebí energéticas.', reta: 'Tres latas y sin dormir. ¡Ven!', cae: 'Se me ha ido el gas…', pique: 'La pedí, pero brindaste tú.', fin: ['¿Y ahora qué hago despierto?', 'Charles no durmió en cuatro días. De alegría.'] },
  migue: { quiere: '¡Si yo canté gratis!', reta: '¡Y dice así!', cae: 'Me has desafinado…', pique: 'Tu salsa sin mi güiro no suena.', fin: ['¡Ajúa! ¡Otra, maestro!', 'Migue compuso un corrido: «La cuenta que no pagué».'] },
  polonio: { quiere: 'Yo bailo, no pago.', reta: '¿Bailas o cobras?', cae: 'Me has pisado el pie…', pique: 'Menos selfis y más cintura.', fin: ['Un, dos, tres… ¡y gratis!', 'Polonio borró la deuda del servidor. Por si acaso.'] },
  tono: { quiere: 'Tranqui, será un error.', reta: 'Sin prisa, ¿eh? Cuando quieras.', cae: 'Yo controlaba…', pique: 'Despierta, que vas perdiendo.', fin: ['¿Ya está? Pues qué rápido.', 'Toño recuperó su patito. Era lo importante.'] },
  vegano: { quiere: '¡Yo pedí una ensalada!', reta: '¡Vamos la U!', cae: 'Me falta proteína…', pique: 'Tu escudo destiñe en la lavadora.', fin: ['Cero euros, cero huella.', 'El Vegano celebró con tofu. Fue solo.'] },
  carreno: { quiere: 'Invito yo… si sale en la foto.', reta: '¡SE VIENE!', cae: '¡Borra esa foto!', pique: 'Sujétame el móvil, que bailas mal.', fin: ['¡OTRA, OTRA!', 'El Carreño subió la factura en blanco. Mil me gusta.'] },
  luis: { quiere: 'Yo no miro los precios.', reta: 'Cuidado con las zapatillas.', cae: '¡Me has manchado el blanco!', pique: 'Yo tengo el diez. Tú, la raqueta.', fin: ['¿Otra? Otra.', 'Luis invitó a todos. Mañana.'] },
  isa: { quiere: 'Michi dice que no paga.', reta: '¿Ronroneas o arañas?', cae: 'Esto se lo cuento a Michi.', pique: 'Hoy hay clásico, lechuguita.', fin: ['Siete gatos, cero deudas.', 'Isa volvió a casa. Michi ni la miró.'] },
  jano: { quiere: 'Esa cuenta ha botado fuera.', reta: 'Saco yo. Quince, nada.', cae: '¡Ojo de halcón! ¡Lo pido!', pique: 'Mucha camiseta y poco revés.', fin: ['Juego, set y partido.', 'Jano enmarcó la cuenta junto a sus trofeos.'] },
  peter: { quiere: 'Son 8.888 por un empaste.', reta: 'Notarás una pequeña presión.', cae: 'Creo que me duermo…', pique: 'Te veo mala cara. Y una caries.', fin: ['Sonrisa de cero euros.', 'Peter se durmió en la barra. Con la bata puesta.'] },
  sammy: { quiere: '¡Yo solo vine a bailar!', reta: '¡Con sabor!', cae: 'He perdido el paso…', pique: 'Ese güiro va fuera de ritmo.', fin: ['¡Y ni una gota derramada!', 'Sammy bailó hasta el cierre. Y abrió otra vez.'] },
  marcial: { quiere: 'Mira mi cartera: telarañas.', reta: '¡Segundos fuera!', cae: '¡No estoy llorando!', pique: 'Tu podcast lo escucha tu madre.', fin: ['Lloro, pero de alegría.', 'Marcial ganó el cinturón. Lo empeñó el lunes.'] },
  luchin: { quiere: 'Esto da para un episodio.', reta: '¡Estamos en directo!', cae: 'Corta, corta. Eso lo edito.', pique: 'Sonríe: lloras en portada.', fin: ['Y hasta aquí el programa.', 'Luchín batió su récord: catorce oyentes.'] },
};
// Lo que cuenta la noche en cada parada
export const PARADA = { bar: 'El bar, 00:30.', feria: 'La feria, 01:15.', club: 'Un club, 02:00.', playanoche: 'La playa, 02:45.', santiago: 'Santiago, no preguntes cómo.', terraza: 'Con la cordillera al fondo.', neones: 'Tokio. El taxista no entendió bien.', isla: 'Amanece en la isla.' };
export const DUENA = { media: ['La Dolorosa empieza a hacer números.', 'Vas bien. Demasiado bien.'], jefe: ['Falta una ronda.', 'Nadie gana a lo que debe.'] };
