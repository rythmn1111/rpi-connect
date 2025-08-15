import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const piUrl = req.query.url as string || 'http://raspberrypi.local:3000/';

  try {
    // Add timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(piUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'RPi-Monitor/1.0',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('text/html')) {
      const html = await response.text();
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.status(200).send(html);
    } else {
      const data = await response.text();
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.status(200).send(data);
    }
  } catch (error) {
    console.error('Proxy error:', error);
    
    // Handle different types of errors
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        res.status(408).json({ 
          error: 'Request timeout',
          details: 'The request to Raspberry Pi timed out'
        });
      } else {
        res.status(500).json({ 
          error: 'Failed to fetch from Raspberry Pi',
          details: error.message
        });
      }
    } else {
      res.status(500).json({ 
        error: 'Failed to fetch from Raspberry Pi',
        details: 'Unknown error occurred'
      });
    }
  }
}
