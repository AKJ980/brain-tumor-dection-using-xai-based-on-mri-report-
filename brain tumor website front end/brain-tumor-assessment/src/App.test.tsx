import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders brain tumor assessment app', () => {
  render(<App />);
  const headingElement = screen.getByText(/Brain Tumor Risk Assessment/i);
  expect(headingElement).toBeInTheDocument();
});
