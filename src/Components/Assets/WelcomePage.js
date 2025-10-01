import './WelcomePage.css';
import mobileImage from './600x400.jpg';
import tabletImage from './900x500.jpg';
import desktopImage from './1200x600.jpg';

function WelcomePage() {
    return (
        <div className="welcome-container">
            <div className="welcome-content">
                <picture className="welcome-picture">
                    {/* Imagen para móviles (hasta 768px) */}
                    <source 
                        srcSet={mobileImage} 
                        media="(max-width: 768px)" 
                    />
                    {/* Imagen para tablets (769px a 1024px) */}
                    <source 
                        srcSet={tabletImage} 
                        media="(min-width: 769px) and (max-width: 1024px)" 
                    />
                    {/* Imagen para escritorio (más de 1025px) */}
                    <source 
                        srcSet={desktopImage} 
                        media="(min-width: 1025px)" 
                    />
                    {/* Imagen por defecto */}
                    <img 
                        src={desktopImage} 
                        alt="Sistema de gestión de egresados"
                        className="welcome-image"
                    />
                </picture>
            </div>
        </div>
    );
}

export default WelcomePage;