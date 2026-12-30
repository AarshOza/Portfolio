import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { Button, Form } from 'react-bootstrap';
import isEmail from 'validator/es/lib/isEmail';

import Content from '../components/Content.jsx';
import Hero from '../components/Hero.jsx';

const EMPTY = { name: '', email: '', message: '' };

function validate({ name, email, message }) {
  const errors = {};
  if (!name.trim() || /\d/.test(name)) errors.name = 'Please enter valid full name without numbers';
  if (!isEmail(email)) errors.email = 'Invalid email address';
  if (!message.trim()) errors.message = 'Message is required';
  return errors;
}

function ContactPage(props) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [emailSent, setEmailSent] = useState(null);

  const handleChange = ({ target: { name, value } }) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setEmailSent(null);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      // EmailJS ids and public key: meant to be visible in the page.
      await emailjs.send('service_vm0usri', 'template_p04jl94', {
        from_name: values.email,
        to_name: 'aarsh@aarshoza.me',
        message: values.message,
        name: values.name,
      }, { publicKey: 'user_2VZT14aZocQVYvGkIImPa' });
      setValues(EMPTY);
      setEmailSent(true);
    } catch {
      setEmailSent(false);
    }
    setSending(false);
  };

  const field = (name) => ({
    name,
    required: true,
    value: values[name],
    onChange: handleChange,
    isInvalid: Boolean(errors[name]),
    'aria-describedby': errors[name] && `${name}-error`,
  });
  const error = (name) => (
    <Form.Control.Feedback type="invalid" id={`${name}-error`}>{errors[name]}</Form.Control.Feedback>
  );

  return (
    <div>
      <Hero title={props.title} />

      <Content>
        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="full-name">
            <Form.Label className="control-label">Full Name</Form.Label>
            <Form.Control type="text" {...field('name')} />
            {error('name')}
          </Form.Group>

          <Form.Group className="mb-3" controlId="email">
            <Form.Label className="control-label">Email</Form.Label>
            <Form.Control type="email" {...field('email')} />
            {error('email')}
          </Form.Group>

          <Form.Group className="mb-3" controlId="message">
            <Form.Label className="control-label">Message</Form.Label>
            <Form.Control as="textarea" rows={3} {...field('message')} />
            {error('message')}
          </Form.Group>

          <Button type="submit" disabled={sending}>Send</Button>

          <span role="status">
            {emailSent === true && <span className="success-msg">Email Sent</span>}
            {emailSent === false && <span className="error-msg">Email Not Sent</span>}
          </span>
        </Form>
      </Content>
    </div>
  );
}

export default ContactPage;
