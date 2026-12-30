// Piezas de interfaz compartidas por el lobby y los marcadores
export const COLOR = { rodrigo: '#2fa84f', charles: '#5b8def', migue: '#ff7a1a', polonio: '#ffc21a', tono: '#12a5a0', vegano: '#4d6bff', carreno: '#a93be0', luis: '#ff5a4a', isa: '#ff6fa5', jano: '#9bd21c', peter: '#3cc8e8', sammy: '#e0202e' };
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const I = { son: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8q4 4 0 8M18.500 5q7 7 0 14" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>', mudo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.600"/></svg>', pausa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' };
