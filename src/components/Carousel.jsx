import React from 'react';

import Card from './Card.jsx';
import AnimeBlog from '../assets/images/AnimeBlog.png';
import Connect4U from '../assets/images/Connect4U.png';
import RNNews from '../assets/images/RNNews.jpg';
import adminpanel from '../assets/images/adminpanel.png';
import Covid19 from '../assets/images/Covid19.png';
import InstagramClone from '../assets/images/InstagramClone.png';
import MessengerClone from '../assets/images/MessengerClone.png';
import iMessageClone from '../assets/images/iMessageClone.png';
import NetflixClone from '../assets/images/NetflixClone.png';
import AmazonClone from '../assets/images/AmazonClone.png';
import { Button, Col, Container, Modal, Row } from 'react-bootstrap';

class Carousel extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      photoIndex: 0,
      isOpen: false,
      items: [
        {
          id: 0,
          title: 'Amazon Clone',
          subTitle: 'Amazon Clone with react JS',
          imgSrc: AmazonClone,
          link: 'https://amazon.aarshoza.me/',
          type: 'website'
        }, {
          id: 1,
          title: 'Netflix Clone',
          subTitle: 'Netflix Clone with react JS',
          imgSrc: NetflixClone,
          link: 'https://netflix.aarshoza.me/',
          type: 'website'
        },
        {
          id: 2,
          title: 'iMessage Clone',
          subTitle: 'iMessage Clone with react JS and Firebase',
          imgSrc: iMessageClone,
          link: 'https://imessage.aarshoza.me/',
          type: 'website'
        },
        {
          id: 3,
          title: 'Instagram Clone',
          subTitle: 'Instagram Clone with react JS and Firebase',
          imgSrc: InstagramClone,
          link: 'https://instagram.aarshoza.me/',
          type: 'website'
        },
        {
          id: 4,
          title: 'Facebook Messenger Clone',
          subTitle: 'Facebook Messenger Clone with react JS and Firebase',
          imgSrc: MessengerClone,
          link: 'https://messenger.aarshoza.me/',
          type: 'website'
        },
        {
          id: 5,
          title: 'Anime Blog',
          subTitle: 'A blog for Anime and Manga Lovers',
          imgSrc: AnimeBlog,
          link: 'http://anime-blog.aarshoza.me/',
          type: 'website'
        },
        {
          id: 6,
          title: 'Connect4U',
          subTitle: 'Connect with like minded people',
          imgSrc: Connect4U,
          link: 'http://connect4-u.aarshoza.me/',
          type: 'website'
        },
        {
          id: 7,
          title: 'Admin Panel',
          subTitle: "Administrator's Workplace",
          imgSrc: adminpanel,
          link: 'https://adminpanel-sandbox.aarshoza.me/',
          type: 'website'
        },
        {
          id: 8,
          title: 'COVID-19',
          subTitle: "The pandemic situation all over the world",
          imgSrc: Covid19,
          link: 'http://covid-19-sandbox.aarshoza.me/',
          type: 'website'
        },
        {
          id: 9,
          title: 'RN News',
          subTitle: "Stay updated with latest news for all countries in local languages",
          imgSrc: RNNews,
          // link: 'https://aarshoza.github.io/AdminPanel/index.html',
          type: 'app'
        },
      ]
    }
  }

  handleCardClick = (id, card) => {
    this.setState({ isOpen: true, photoIndex: id })
    const { link } = this.state.items[id]
    if (link) window.open(link, "_blank")
  }

  makeItems = (item) => {
    return <Card item={item} click={(e => this.handleCardClick(item.id, e))} key={item.id} />
  }

  render() {
    const { items, photoIndex, isOpen } = this.state;
    const photo = items[photoIndex];
    const step = (by) => this.setState({ photoIndex: (photoIndex + by + items.length) % items.length });
    return (
      <Container fluid={true}>
        <h2>
          Websites:
        </h2>
        <div>

          <Row className="justify-content-around">
            {items.filter((item) => item.type === 'website').map((item) => (
              <Col key={item.id}>
                {this.makeItems(item)}
              </Col>
            ))}
          </Row>
        </div>
        <h2>
          Applications:
        </h2>
        <div>

          <Row className="justify-content-around">
            {items.filter((item) => item.type === 'app').map((item) => (
              <Col key={item.id}>
                {this.makeItems(item)}
              </Col>
            ))}
          </Row>
        </div>

        <Modal show={isOpen} onHide={() => this.setState({ isOpen: false })} size="xl" centered aria-labelledby="photo-title">
          <Modal.Header closeButton>
            <Modal.Title id="photo-title">{photo.title}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="text-center">
            <img className="lightbox-image" src={photo.imgSrc} alt={photo.title} />
            <p className="mt-3 mb-0">{photo.subTitle}</p>
          </Modal.Body>
          <Modal.Footer className="justify-content-between">
            <Button variant="outline-secondary" onClick={() => step(-1)}>Previous</Button>
            <Button variant="outline-secondary" onClick={() => step(1)}>Next</Button>
          </Modal.Footer>
        </Modal>

      </Container>
    );
  }
}

export default Carousel;
