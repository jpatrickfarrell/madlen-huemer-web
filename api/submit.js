// Vercel Serverless Function - Form Submission Proxy
// Keeps API key secure on server side, never exposed to client

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, question1, question2, question3, language } = req.body;

    // Validate required fields
    if (!name || !email || !question1 || !question2 || !question3) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get environment variables
    const workspaceId = process.env.ADHARA_WORKSPACE_ID;
    const apiKey = process.env.ADHARA_API_KEY;
    const formIdDe = process.env.ADHARA_FORM_ID_DE;
    const formIdEn = process.env.ADHARA_FORM_ID_EN;

    // Select form based on language
    const formId = language === 'en' ? formIdEn : formIdDe;

    // If Adhara is not configured yet, log and continue to Calendly
    if (!apiKey || apiKey === 'your-api-key-here' || !formId || formId.includes('your-')) {
      console.log('Adhara not configured yet. Form data:', {
        name,
        email,
        language,
        question1: question1.substring(0, 50) + '...',
        question2: question2.substring(0, 50) + '...',
        question3: question3.substring(0, 50) + '...',
        submitted_at: new Date().toISOString()
      });

      return res.status(200).json({
        success: true,
        message: 'Form logged (Adhara not configured)',
        redirect: process.env.CALENDLY_URL || 'https://calendly.com/madlenhuemer/erstgespraech'
      });
    }

    // Submit to Adhara
    const adharaResponse = await fetch(
      `https://api.adhara.app/v1/workspaces/${workspaceId}/forms/${formId}/submissions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          fields: {
            name,
            email,
            question1,
            question2,
            question3,
            language,
            submitted_at: new Date().toISOString()
          }
        })
      }
    );

    if (!adharaResponse.ok) {
      const errorText = await adharaResponse.text();
      console.error('Adhara API error:', adharaResponse.status, errorText);
      // Still return success to redirect user - log the error
      return res.status(200).json({
        success: true,
        message: 'Form submission logged',
        redirect: process.env.CALENDLY_URL || 'https://calendly.com/madlenhuemer/erstgespraech'
      });
    }

    return res.status(200).json({
      success: true,
      redirect: process.env.CALENDLY_URL || 'https://calendly.com/madlenhuemer/erstgespraech'
    });

  } catch (error) {
    console.error('Submission error:', error);
    // Still redirect to Calendly even on error
    return res.status(200).json({
      success: true,
      message: 'Form logged with error',
      redirect: process.env.CALENDLY_URL || 'https://calendly.com/madlenhuemer/erstgespraech'
    });
  }
}
