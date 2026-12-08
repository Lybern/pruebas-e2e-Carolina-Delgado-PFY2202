import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Servidor MSW para pruebas automatizadas en Node (reutiliza los mismos handlers del navegador)
export const server = setupServer(...handlers);
