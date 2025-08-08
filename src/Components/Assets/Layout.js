import React from 'react';
import SideMenu from '../SideMenu/index';
import PageContent from '../PageContent/index';
import AppRoutes from '../AppRoutes/index'; // Importa AppRoutes

function Layout() {
  return (
    <div className="app-container">
      <SideMenu />
      <PageContent>
        <AppRoutes /> {/* Coloca AppRoutes aquí */}
      </PageContent>
    </div>
  );
}

export default Layout;