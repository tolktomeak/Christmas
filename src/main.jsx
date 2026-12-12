import React from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import WishExperience from './WishExperience';
createRoot(document.getElementById('root')).render(
  <>
    <WishExperience />
    <Analytics />
  </>
);
