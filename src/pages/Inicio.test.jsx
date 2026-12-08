import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Inicio from './Inicio';
import PaginaNoEncontrada from './PaginaNoEncontrada';

describe('Páginas estáticas (Inicio y PaginaNoEncontrada)', () => {
  test('Inicio muestra los servicios destacados y enlaza al catálogo', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Inicio />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', {
        name: /Descubre tu próximo destino con vuelos y hoteles a medida/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText('Destinos y Experiencias')).toBeInTheDocument();
    expect(screen.getByText('Vuelos e Itinerarios')).toBeInTheDocument();
    expect(screen.getByText('Alojamientos Exclusivos')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Explorar Catálogo de Destinos' })
    ).toHaveAttribute('href', '/destinos');
  });

  test('Inicio conserva el parámetro ?debug=true en el enlace al catálogo', () => {
    render(
      <MemoryRouter initialEntries={['/?debug=true']}>
        <Inicio />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('link', { name: 'Explorar Catálogo de Destinos' })
    ).toHaveAttribute('href', '/destinos?debug=true');
  });

  test('PaginaNoEncontrada muestra el código 404 y accesos de retorno', () => {
    render(
      <MemoryRouter>
        <PaginaNoEncontrada />
      </MemoryRouter>
    );

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir al Inicio' })).toHaveAttribute('href', '/');
    expect(
      screen.getByRole('link', { name: 'Ver Catálogo de Destinos' })
    ).toHaveAttribute('href', '/destinos');
  });
});
