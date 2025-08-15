import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const piUrl = req.query.url as string || 'http://raspberrypi.local:3000/';

  try {
    const response = await fetch(piUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'RPi-Monitor/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('text/html')) {
      const html = await response.text();
      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(html);
    } else {
      const data = await response.text();
      res.setHeader('Content-Type', 'text/plain');
      res.status(200).send(data);
    }
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch from Raspberry Pi',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
