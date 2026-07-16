import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// Curated pool of high-quality Unsplash image IDs mapped to common business categories.
// This allows us to serve relevant, premium background images dynamically based on the ad's description.
const IMAGE_CATEGORIES = [
  {
    name: 'tech',
    keywords: ['tech', 'software', 'app', 'code', 'computer', 'digital', 'saas', 'ai', 'data', 'cloud', 'cyber', 'gadget', 'device', 'developer', 'startup'],
    photos: [
      'photo-1518770660439-4636190af475', // Circuit board / engineering
      'photo-1498050108023-c5249f4df085', // Clean laptop developer workspace
      'photo-1526374965328-7f61d4dc18c5', // Futuristic binary digital overlay
      'photo-1550751827-4bd374c3f58b', // Highly secure hardware device
      'photo-1519389950473-47ba0277781c'  // Modern tech collaboration team
    ]
  },
  {
    name: 'fitness',
    keywords: ['gym', 'workout', 'fitness', 'health', 'run', 'athlete', 'exercise', 'training', 'yoga', 'sport', 'crossfit', 'bodybuilding', 'nutrition'],
    photos: [
      'photo-1517838277536-f5f99be501cd', // Heavy barbells on gym floor
      'photo-1476480862126-209bfaa8edc8', // Runner on a scenic trail
      'photo-1544367567-0f2fcb009e0b', // Person performing peaceful yoga pose
      'photo-1583454110551-21f2fa2afe61', // Dumbbells sitting on sports rack
      'photo-1571019613454-1cb2f99b2d8b'  // Fit core holding plank exercise
    ]
  },
  {
    name: 'food',
    keywords: ['food', 'restaurant', 'meal', 'cafe', 'coffee', 'bakery', 'delicious', 'dining', 'kitchen', 'recipe', 'cooking', 'burger', 'pizza', 'sushi', 'healthy eat'],
    photos: [
      'photo-1565299624946-b28f40a0ae38', // Delicious wood-fired pizza
      'photo-1509042239860-f550ce710b93', // Pouring latte art coffee
      'photo-1512621776951-a57141f2eefd', // Vibrant superfood healthy salad bowl
      'photo-1414235077428-338989a2e8c0', // Gourmet dinner plate
      'photo-1555396273-367ea4eb4db5'  // Chefs preparing gourmet cuisine
    ]
  },
  {
    name: 'fashion',
    keywords: ['fashion', 'apparel', 'clothing', 'clothes', 'shoes', 'style', 'wear', 'tshirt', 'boutique', 'jacket', 'jewelry', 'model', 'designer'],
    photos: [
      'photo-1483985988355-763728e1935b', // Shopping bags aesthetic stroll
      'photo-1542291026-7eec264c27ff', // Vibrant red sneakers
      'photo-1490481651871-ab68de25d43d', // Minimalist neutral clothing rack
      'photo-1485968579580-b6d095142e6e', // Stylized flatlay clothing set
      'photo-1445205170230-053b830c6038'  // Diverse premium fashion items
    ]
  },
  {
    name: 'beauty',
    keywords: ['beauty', 'cosmetics', 'skincare', 'makeup', 'cream', 'soap', 'spa', 'hair', 'salon', 'perfume', 'serum', 'lotion'],
    photos: [
      'photo-1522335789203-aabd1fc54bc9', // Cosmetic flatlay background
      'photo-1608248597279-f99d160bfcbc', // Luxury dropper serum bottles
      'photo-1556228720-195a672e8a03', // Wellness massage and organic spa items
      'photo-1512496015851-a90fb38ba796', // Lipstick and styling tools
      'photo-1596462502278-27bfdc403348'  // Clean water splash skincare
    ]
  },
  {
    name: 'finance',
    keywords: ['finance', 'money', 'investment', 'consulting', 'business', 'stocks', 'advisor', 'wealth', 'bank', 'crypto', 'savings', 'insurance', 'marketing', 'real estate'],
    photos: [
      'photo-1590283603385-17ffb3a7f29f', // Modern stock market data line chart
      'photo-1579621970563-ebec7560ff3e', // Seedling growing out of stacked coins
      'photo-1486406146926-c627a92ad1ab', // Premium corporate glass skyscrapers
      'photo-1454165804606-c3d57bc86b40', // Analytics chart review session
      'photo-1559526324-4b87b5e36e44'  // Piggy bank and budget planning
    ]
  },
  {
    name: 'travel',
    keywords: ['travel', 'hotel', 'resort', 'vacation', 'trip', 'flight', 'beach', 'adventure', 'explore', 'tourism', 'luggage', 'nature', 'outdoor'],
    photos: [
      'photo-1507525428034-b723cf961d3e', // Sunset on a beautiful sandy beach
      'photo-1436491865332-7a61a109cc05', // Passenger plane flying in high altitude
      'photo-1464822759023-fed622ff2c3b', // Majestic snow-capped mountain ranges
      'photo-1501785888041-af3ef285b470', // Calming scenic lake view
      'photo-1488646953014-85cb44e25828'  // Travel planner map with sunglasses
    ]
  }
];

// Fallback high-quality abstract/geometric backgrounds if no category matches
const ABSTRACT_PHOTOS = [
  'photo-1618005182384-a83a8bd57fbe', // Dark futuristic fluid wave
  'photo-1508739773434-c26b3d09e071', // Deep neon background light
  'photo-1618005198143-e528346d9ab9', // Smooth premium dark violet gradient
  'photo-1497366216548-37526070297c', // Modern architectural office space
  'photo-1557683316-973673baf926'  // Deep orange gradient
];

/**
 * Analyzes the product description and selects a relevant Unsplash image ID,
 * then formats it with custom width/height depending on the selected platform preset.
 */
function resolveAdBackground(description, platform) {
  let width = 1200;
  let height = 1200;
  
  const platformStr = platform.toLowerCase();
  
  // Resolve resolutions based on common social ad standards
  if (platformStr.includes('story') || platformStr.includes('1080x1920')) {
    width = 1080;
    height = 1920;
  } else if (platformStr.includes('banner') || platformStr.includes('1200x627')) {
    width = 1200;
    height = 627;
  } else if (platformStr.includes('post') || platformStr.includes('1200x675') || platformStr.includes('twitter')) {
    width = 1200;
    height = 675;
  }
  
  const cleanDesc = description.toLowerCase();
  let selectedPhotos = null;
  
  // Find a matching category based on keywords
  for (const category of IMAGE_CATEGORIES) {
    const hasMatch = category.keywords.some(keyword => cleanDesc.includes(keyword));
    if (hasMatch) {
      selectedPhotos = category.photos;
      break;
    }
  }
  
  // Fall back to abstract backgrounds
  if (!selectedPhotos) {
    selectedPhotos = ABSTRACT_PHOTOS;
  }
  
  // Choose random photo from selection to avoid repeats
  const photoId = selectedPhotos[Math.floor(Math.random() * selectedPhotos.length)];
  
  // Construct a crop and scale optimized URL directly using Unsplash's dynamic image API
  return `https://images.unsplash.com/${photoId}?w=${width}&h=${height}&fit=crop&q=80&auto=format`;
}

/**
 * Fallback AI Copywriter: Generates sophisticated and personalized copy
 * locally when the API keys are missing or invalid.
 */
function generateMockAdCopy(brandName, description, audience, tone) {
  const brand = brandName || 'Our Brand';
  const aud = audience || 'everyone looking for high quality';
  const desc = description ? description.trim().replace(/\.$/, '') : 'our premium solution';
  
  const copiesByTone = {
    professional: {
      headlines: [
        `Transforming How You Experience ${brand}`,
        `The Enterprise Standard for ${brand}`,
        `Modernizing ${brand} for Professionals`
      ],
      bodyTexts: [
        `Discover why industry leaders trust ${brand} to deliver results. Tailored specifically for ${aud}.`,
        `Streamlined efficiency, security, and elite performance. Elevate your approach with ${desc}.`,
        `Built to solve critical challenges. Empowering ${aud} to scale operations seamlessly.`
      ],
      ctas: ['Request Demo', 'Learn More', 'Get Started']
    },
    playful: {
      headlines: [
        `Meet Your Brand New Favorite: ${brand}!`,
        `Ready to Level Up Your ${brand} Game?`,
        `Say Hello to Easy ${brand}!`
      ],
      bodyTexts: [
        `No more boring solutions! ${brand} makes ${desc} feel like a absolute breeze. Join the club of happy ${aud}.`,
        `Because you deserve nice things. 🎉 Tap in to see how we're shaking up ${desc} for ${aud}!`,
        `We took ${desc}, removed all the stress, and made it fun. Perfect for ${aud} who like nice things.`
      ],
      ctas: ['Try It Now!', 'Get Started', 'Let\'s Go!']
    },
    bold: {
      headlines: [
        `The Future of ${brand} Has Arrived.`,
        `Demand More From Your ${brand}.`,
        `Rule the Competition With ${brand}.`
      ],
      bodyTexts: [
        `Stop settling for average. ${brand} is the high-performance option built to maximize ${desc} for ${aud}.`,
        `We don't follow rules, we make them. Discover how ${brand} changes the game forever.`,
        `Uncompromising power. Absolute control. Designed exclusively for modern ${aud}.`
      ],
      ctas: ['Join the Revolution', 'Unlock Access', 'Get Started']
    },
    urgent: {
      headlines: [
        `Limited Spot Offer: Access ${brand} Today!`,
        `Don't Miss Out on ${brand}.`,
        `Act Now: Upgrade Your ${brand} Experience`
      ],
      bodyTexts: [
        `Demand is sky-high. Grab the benefits of ${desc} before this offer expires. Ideal for ${aud}.`,
        `Time is ticking! Experience the breakthrough in ${desc} today. Exclusive access for ${aud}.`,
        `Opportunities like this don't wait. Upgrade to ${brand} now and stay ahead of the curve.`
      ],
      ctas: ['Claim Offer Now', 'Shop Limited Sale', 'Hurry, Get Access']
    }
  };

  const selectedToneConfig = copiesByTone[tone.toLowerCase()] || copiesByTone.professional;
  
  // Pick random copy elements
  const headline = selectedToneConfig.headlines[Math.floor(Math.random() * selectedToneConfig.headlines.length)];
  const bodyText = selectedToneConfig.bodyTexts[Math.floor(Math.random() * selectedToneConfig.bodyTexts.length)];
  const ctaText = selectedToneConfig.ctas[Math.floor(Math.random() * selectedToneConfig.ctas.length)];

  return { headline, bodyText, ctaText };
}

/**
 * POST /api/generate-ad
 * Expects: { brandName, description, audience, platform, tone }
 */
router.post('/generate-ad', async (req, res, next) => {
  try {
    const { brandName, description, audience, platform, tone } = req.body;
    
    // 1. Inbound Request Payload Validation
    if (!brandName || !description || !audience || !platform || !tone) {
      console.warn('[WARNING] Missing required parameters in POST /api/generate-ad');
      return res.status(400).json({
        error: {
          message: 'Validation Failed. All fields (brandName, description, audience, platform, tone) are strictly required.',
          status: 400
        }
      });
    }

    console.log(`[PROCESS] Ad generation started for Brand: "${brandName}", Tone: "${tone}", Platform: "${platform}"`);

    // 2. Background Graphic Resolution
    // Resolve beautiful Unsplash background image based on product description & platform aspect ratio
    const imageUrl = resolveAdBackground(description, platform);

    // 3. AI Text Generation Layer
    let adCopy = null;
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey.trim() !== '') {
      console.log('[API] Communicating with Google Gemini API...');
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        // Using standard gemini-1.5-flash which supports quick generation and structured JSON mime responses
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          systemInstruction: 'You are an elite, high-converting ad copywriter and marketing director. You generate ultra-compelling copy. Always return your response as raw, valid, parseable JSON only.'
        });

        const prompt = `
Generate high-converting ad copy with the following attributes:
- Brand Name: ${brandName}
- Product/Service Description: ${description}
- Target Audience: ${audience}
- Advertising Channel/Platform: ${platform}
- Tone of Voice: ${tone}

Your response must be a single JSON object. You MUST output EXACTLY this JSON structure:
{
  "headline": "A short, punchy, attention-grabbing headline (maximum 8-10 words)",
  "bodyText": "An engaging, benefit-driven primary ad body text (1-3 sentences maximum)",
  "ctaText": "An action-focused call-to-action button label (2-4 words maximum, e.g. 'Get Started', 'Unlock 50% Off')"
}

Ensure the output contains ONLY the JSON. No markdown backticks, no wrap text, and no prefix. Do not add comments or trailing commas.
`;

        const apiResult = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.8,
            maxOutputTokens: 250
          }
        });

        const textResponse = apiResult.response.text();
        console.log('[API] Gemini API Response received successfully.');
        
        // Parse the generated text into JSON
        adCopy = JSON.parse(textResponse.trim());
        
        // Quick check to confirm structural integrity
        if (!adCopy.headline || !adCopy.bodyText || !adCopy.ctaText) {
          throw new Error('Incomplete structure in Gemini JSON output');
        }
      } catch (geminiError) {
        console.error('[ERROR] Gemini API execution failed or JSON parsing error. Falling back to Mock copy:', geminiError.message);
        adCopy = generateMockAdCopy(brandName, description, audience, tone);
      }
    } else {
      console.log('[SANDBOX] Gemini API Key is missing. Using local dynamic copy generator.');
      // Wait briefly to simulate API network call for smoother UX experience
      await new Promise(resolve => setTimeout(resolve, 800));
      adCopy = generateMockAdCopy(brandName, description, audience, tone);
    }

    // 4. Merge and Send Payload Response
    const responsePayload = {
      id: `ad_${Math.random().toString(36).substr(2, 9)}`,
      brandName,
      description,
      audience,
      platform,
      tone,
      headline: adCopy.headline,
      bodyText: adCopy.bodyText,
      ctaText: adCopy.ctaText,
      imageUrl,
      createdAt: new Date().toISOString(),
      generationMode: apiKey ? 'gemini-api' : 'simulated'
    };

    console.log(`[SUCCESS] Ad generation complete. ID: ${responsePayload.id}`);
    return res.status(200).json(responsePayload);

  } catch (error) {
    console.error('[FATAL ERROR] In adController:', error);
    next(error);
  }
});

export default router;
