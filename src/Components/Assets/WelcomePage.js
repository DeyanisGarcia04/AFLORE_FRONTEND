import welcome from './uni.jpg';
import './WelcomePage.css';

function WelcomePage() {
    return (
        <div className="welcome-container">
            <img 
                src={welcome}
                alt='welcome'
                className='welcome-image'
            />
        </div>
    )
}

export default WelcomePage;