import React from 'react';
import Hero from '../components/Hero.jsx';
import Carousel  from '../components/Carousel.jsx';



function HomePage(props) {
  return(
    <div>
      <Hero title={props.title} subTitle={props.subTitle} text={props.text} />
      <Carousel />
    </div>
  );
}

export default HomePage;
