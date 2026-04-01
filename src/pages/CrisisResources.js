import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import '../styles/CrisisResources.css';

const RESOURCES = [
  {
    name: 'National Suicide Prevention Lifeline',
    desc: 'Free, confidential support for people in distress, 24/7.',
    contact: '988',
    link: 'tel:988'
  },
  {
    name: 'Crisis Text Line',
    desc: 'Text HOME to connect with a trained crisis counselor.',
    contact: 'Text HOME to 741741',
    link: 'sms:741741'
  },
  {
    name: 'SAMHSA National Helpline',
    desc: 'Free referrals and information for mental health and substance abuse, 24/7.',
    contact: '1-800-662-4357',
    link: 'tel:1-800-662-4357'
  },
  {
    name: 'International Association for Suicide Prevention',
    desc: 'Find a crisis center in your country.',
    contact: 'Visit IASP',
    link: 'https://www.iasp.info/resources/Crisis_Centres/'
  },
  {
    name: 'Vandrevala Foundation (India)',
    desc: '24/7 mental health support for India.',
    contact: '1860-2662-345',
    link: 'tel:1860-2662-345'
  }
];

function CrisisResources() {
  return (
    <div className="crisis-page">
      <Navbar />
      <main className="crisis-main">
        <div className="crisis-header">
          <Link to="/dashboard" className="back-link">← Back</Link>
          <h1>Crisis Resources</h1>
          <p>If you or someone you know is in crisis, please reach out. You are not alone.</p>
        </div>

        <div className="crisis-cards">
          {RESOURCES.map(r => (
            <div key={r.name} className="crisis-card">
              <h3>{r.name}</h3>
              <p className="crisis-desc">{r.desc}</p>
              <a href={r.link} className="crisis-contact" target="_blank" rel="noopener noreferrer">
                {r.contact}
              </a>
            </div>
          ))}
        </div>

        <div className="crisis-note">
          This app is not a substitute for professional help. If you are experiencing a mental health emergency,
          please contact one of the resources above or call your local emergency services immediately.
        </div>
      </main>
    </div>
  );
}

export default CrisisResources;
