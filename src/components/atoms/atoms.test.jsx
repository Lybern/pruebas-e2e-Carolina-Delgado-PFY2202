import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Boton from './Boton';
import CampoTexto from './CampoTexto';
import Spinner from './Spinner';

describe('Componentes átomos', () => {
  describe('Boton', () => {
    test('renderiza el texto y ejecuta onClick al hacer clic', async () => {
      const user = userEvent.setup();
      const manejarClick = jest.fn();

      render(
        <Boton onClick={manejarClick} variant="danger" ariaLabel="Eliminar filtro">
          Eliminar
        </Boton>
      );

      const boton = screen.getByRole('button', { name: 'Eliminar filtro' });
      expect(boton).toHaveTextContent('Eliminar');
      expect(boton).toHaveClass('bg-red-600');

      await user.click(boton);
      expect(manejarClick).toHaveBeenCalledTimes(1);
    });

    test('usa la variante primary por defecto si recibe una variante desconocida y respeta disabled', async () => {
      const user = userEvent.setup();
      const manejarClick = jest.fn();

      render(
        <Boton onClick={manejarClick} variant="inexistente" disabled>
          Bloqueado
        </Boton>
      );

      const boton = screen.getByRole('button', { name: 'Bloqueado' });
      expect(boton).toBeDisabled();
      expect(boton).toHaveClass('bg-blue-600');

      await user.click(boton);
      expect(manejarClick).not.toHaveBeenCalled();
    });
  });

  describe('CampoTexto', () => {
    test('permite escribir texto y notifica los cambios mediante onChange', async () => {
      const user = userEvent.setup();
      const manejarCambio = jest.fn();

      render(
        <CampoTexto
          id="buscador"
          placeholder="Buscar ciudad..."
          value=""
          onChange={manejarCambio}
          ariaLabel="Campo de búsqueda"
        />
      );

      const input = screen.getByRole('textbox', { name: 'Campo de búsqueda' });
      expect(input).toHaveAttribute('placeholder', 'Buscar ciudad...');

      await user.type(input, 'París');
      expect(manejarCambio).toHaveBeenCalledTimes(5);
    });
  });

  describe('Spinner', () => {
    test('renderiza un indicador SVG animado oculto para lectores de pantalla', () => {
      const { container } = render(<Spinner className="w-8 h-8 text-emerald-600" />);
      const svg = container.querySelector('svg');

      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveClass('animate-spin', 'w-8', 'h-8');
    });
  });
});
