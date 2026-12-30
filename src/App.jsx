import React from 'react';
import { BrowserRouter as Router, Link, Route, Routes } from 'react-router';
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import { Nav } from 'react-bootstrap';


import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';

class App extends React.Component {
  
  constructor(props) {
    super (props);
    this.state = {
      title: 'Aarsh Oza',
      headerLinks: [
        {title: 'Home', path: '/'},
        { title: 'About', path: '/about' },
        { title: 'Contact', path: '/contact' }
      ],
      home: {
        title: 'Be Smart Not Just A WorkHorse',
        subTitle: 'Projects that make a difference',
        text: 'Checkout my personal projects below'
      },
      about: {
        title: 'About Me'
      },
      contact: {
        title: 'Let\'s Talk'
      }
    }
  }

  render() {
    return (
    <Router>
      <Container className='p-0' fluid={true}>

        <Navbar className='border-bottom px-3' bg='transparent' expand='lg'>
          <Navbar.Brand>Aarsh Oza</Navbar.Brand>
          <Navbar.Toggle className='border-0' aria-controls='navbar-toggle'/>
          <Navbar.Collapse id='navbar-toggle'>
            <Nav className='ms-auto'>
              <Link className='nav-link' to='/'>Home</Link>
                <Link className='nav-link' to='/about'>About</Link>
                <Link className='nav-link' to='/contact'>Contact</Link>

            </Nav>
          </Navbar.Collapse>
        </Navbar>

          <Routes>
            <Route path='/' element={<HomePage title={this.state.home.title} subTitle={this.state.home.subTitle} text={this.state.home.text} />} />
            <Route path='/about' element={<AboutPage title={this.state.about.title} />} />
            <Route path='/contact' element={<ContactPage title={this.state.contact.title} />} />
          </Routes>

        <Footer />
      </Container>
    </Router>
  );
  }
}

export default App;
