describe('Agencia de Viajes Global - Pruebas E2E', () => {
  it('navega desde la portada hacia el catálogo de destinos cargados por REST', () => {
    cy.visit('/');

    cy.contains('h1', 'Agencia de Viajes Global').should('be.visible');
    cy.get('[data-cy="tarjeta-servicio"]').should('have.length', 3);

    cy.get('[data-cy="btn-explorar-catalogo"]').click();

    cy.location('pathname').should('eq', '/destinos');
    cy.get('[data-cy="destino-card"]').should('have.length', 5);
    cy.contains('[data-cy="destino-nombre"]', /^París$/).should('be.visible');
    cy.contains('[data-cy="destino-nombre"]', /^Tokio$/).should('be.visible');
  });

  it('filtra destinos por búsqueda de texto, por país y limpia filtros sin coincidencias', () => {
    cy.visit('/destinos');
    cy.get('[data-cy="destino-card"]').should('have.length', 5);

    // Búsqueda por actividad turística
    cy.get('[data-cy="input-busqueda"]').type('Machu Picchu');
    cy.get('[data-cy="destino-card"]').should('have.length', 1);
    cy.contains('[data-cy="destino-nombre"]', /^Cusco$/).should('be.visible');
    cy.get('[data-cy="contador-resultados"]').should('contain', 'Mostrando 1 destino');

    // Limpieza rápida del campo de búsqueda
    cy.get('[data-cy="btn-limpiar-busqueda"]').click();
    cy.get('[data-cy="destino-card"]').should('have.length', 5);

    // Filtro por chip de país
    cy.get('[data-cy="filtro-pais-Japón"]').click();
    cy.get('[data-cy="destino-card"]').should('have.length', 1);
    cy.contains('[data-cy="destino-nombre"]', /^Tokio$/).should('be.visible');

    // Escenario sin coincidencias y recuperación
    cy.get('[data-cy="input-busqueda"]').type('Antártida');
    cy.get('[data-cy="sin-resultados"]').should('be.visible');
    cy.get('[data-cy="btn-limpiar-filtros"]').click();
    cy.get('[data-cy="destino-card"]').should('have.length', 5);
  });

  it('consulta el detalle GraphQL de un destino con sus vuelos y hoteles y vuelve al catálogo', () => {
    cy.visit('/destinos');
    cy.get('[data-cy="destino-card"]').should('have.length', 5);

    cy.contains('[data-cy="destino-nombre"]', /^París$/)
      .closest('[data-cy="destino-card"]')
      .within(() => {
        cy.get('[data-cy="ver-detalle-destino"]').click();
      });

    cy.location('pathname').should('eq', '/destinos/Paris');
    cy.get('[data-cy="detalle-destino-nombre"]')
      .should('be.visible')
      .and('have.text', 'París');

    cy.get('[data-cy="vuelo-card"]').should('have.length', 2);
    cy.contains('[data-cy="vuelo-card"]', 'Air France').should('be.visible');
    cy.contains('[data-cy="vuelo-card"]', 'Iberia').should('be.visible');

    cy.get('[data-cy="hotel-card"]').should('have.length', 2);
    cy.contains('[data-cy="hotel-card"]', 'Hôtel Le Marais Opéra').should('be.visible');
    cy.contains('[data-cy="hotel-card"]', 'Eiffel View Luxury Suite').should('be.visible');

    cy.get('[data-cy="btn-volver-destinos"]').click();
    cy.location('pathname').should('eq', '/destinos');
  });

  it('maneja errores simulados en REST y GraphQL y permite recuperar los datos', () => {
    // Error 404 en REST y restablecimiento del catálogo
    cy.visit('/destinos');
    cy.get('[data-cy="destino-card"]').should('have.length', 5);

    cy.get('[data-cy="btn-simular-404"]').click();
    cy.get('[data-cy="alerta-error"]')
      .should('be.visible')
      .and('contain', 'Recurso no disponible (404)');
    cy.get('[data-cy="btn-restablecer"]').click();
    cy.get('[data-cy="destino-card"]').should('have.length', 5);

    // Error simulado en GraphQL y restauración de la consulta
    cy.visit('/destinos/Paris');
    cy.get('[data-cy="detalle-destino-nombre"]').should('have.text', 'París');

    cy.get('[data-cy="btn-simular-error-gql"]').click();
    cy.get('[data-cy="alerta-error"]')
      .should('be.visible')
      .and('contain', 'No fue posible obtener los vuelos y hoteles del destino seleccionado.');

    cy.get('[data-cy="btn-restaurar-gql"]').click();
    cy.get('[data-cy="vuelo-card"]').should('have.length', 2);
    cy.get('[data-cy="hotel-card"]').should('have.length', 2);
  });

  it('muestra avisos claros para un destino inexistente y para rutas no encontradas', () => {
    cy.visit('/destinos/Atlantida');
    cy.get('[data-cy="destino-no-encontrado"]')
      .should('be.visible')
      .and('contain', 'Destino "Atlantida" no registrado en el catálogo');

    cy.visit('/ruta-inexistente');
    cy.get('[data-cy="pagina-404"]')
      .should('be.visible')
      .and('contain', 'Página no encontrada');

    cy.contains('a', 'Ir al Inicio').click();
    cy.location('pathname').should('eq', '/');
  });

  it('permite seleccionar un vuelo y un hotel para construir y limpiar el resumen del viaje', () => {
    cy.visit('/destinos/Paris');
    cy.get('[data-cy="detalle-destino-nombre"]').should('have.text', 'París');

    // Seleccionar el vuelo de Air France
    cy.contains('[data-cy="vuelo-card"]', 'Air France').within(() => {
      cy.get('[data-cy="btn-seleccionar-vuelo"]').click();
      cy.get('[data-cy="btn-seleccionar-vuelo"]').should('have.text', 'Vuelo seleccionado');
    });

    cy.get('[data-cy="resumen-viaje"]').should('be.visible');
    cy.get('[data-cy="estado-resumen"]').should('have.text', 'Selección parcial');
    cy.get('[data-cy="resumen-vuelo"]').should('contain', 'Air France');

    // Seleccionar el hotel Hôtel Le Marais Opéra
    cy.contains('[data-cy="hotel-card"]', 'Hôtel Le Marais Opéra').within(() => {
      cy.get('[data-cy="btn-seleccionar-hotel"]').click();
      cy.get('[data-cy="btn-seleccionar-hotel"]').should('have.text', 'Hotel seleccionado');
    });

    cy.get('[data-cy="estado-resumen"]').should('have.text', 'Itinerario completo');
    cy.get('[data-cy="resumen-hotel"]').should('contain', 'Hôtel Le Marais Opéra');

    // Limpiar la selección del resumen
    cy.get('[data-cy="btn-limpiar-resumen"]').click();
    cy.get('[data-cy="resumen-viaje"]').should('not.exist');
  });
});
